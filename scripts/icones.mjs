/*
 * Génère les icônes de l'app à partir des SVG de brand/logos.
 *   node scripts/icones.mjs
 *Produit : src/app/icon.svg, src/app/apple-icon.png, src/app/favicon.ico
 * (sharp est installé avec Next.js).
 */
import fs from "node:fs";
import path from "node:path";

let sharp;
try {
  sharp = (await import("sharp")).default;
} catch {
  console.error("sharp est introuvable : lance `npm install` puis réessaie.");
  process.exit(1);
}

const racine = path.resolve(import.meta.dirname, "..");
const lire = (p) => fs.readFileSync(path.join(racine, p));

async function png(svg, taille) {
  return sharp(svg, { density: 384 })
    .resize(taille, taille, { kernel: "lanczos3" })
    .png()
    .toBuffer();
}

function ico(images) {
  const entete = Buffer.alloc(6);
  entete.writeUInt16LE(0, 0);
  entete.writeUInt16LE(1, 2);
  entete.writeUInt16LE(images.length, 4);
  const entrees = Buffer.alloc(16 * images.length);
  let offset = entete.length + entrees.length;
  images.forEach(({ taille, donnees }, i) => {
    const e = i * 16;
    entrees.writeUInt8(taille, e);
    entrees.writeUInt8(taille, e + 1);
    entrees.writeUInt16LE(1, e + 4);
    entrees.writeUInt16LE(32, e + 6);
    entrees.writeUInt32LE(donnees.length, e + 8);
    entrees.writeUInt32LE(offset, e + 12);
    offset += donnees.length;
  });
  return Buffer.concat([entete, entrees, ...images.map((i) => i.donnees)]);
}

const favicon = lire("brand/logos/favicon.svg");
const iconeApp = lire("brand/logos/icon-app.svg");

fs.writeFileSync(path.join(racine, "src/app/icon.svg"), favicon);
fs.writeFileSync(
  path.join(racine, "src/app/apple-icon.png"),
  await png(iconeApp, 180),
);

const tailles = [16, 32, 48];
const images = [];
for (const taille of tailles) {
  images.push({ taille, donnees: await png(favicon, taille) });
}
fs.writeFileSync(path.join(racine, "src/app/favicon.ico"), ico(images));

console.log(
  "Icones générées :",
  "icon.svg,",
  "apple-icon.png (180),",
  `favicon.ico (${tailles.join(", ")})`,
);
