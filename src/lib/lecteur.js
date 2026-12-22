// Lit une séquence vidéo image par image, dans les deux sens, au rythme du
// défilement. La vidéo est découpée en groupes de `groupe` images, chacun
// décodable seul : on garde décodés le groupe affiché et son voisin.
const GARDES = 3;

export async function creerLecteur({ film, chemin, surImage }) {
  const codec = await choisirCodec(film);
  return codec
    ? lecteurVideo({ film, codec, chemin, surImage })
    : lecteurImages({ film, chemin, surImage });
}

async function choisirCodec({ largeur, hauteur, codecs }) {
  if (!("VideoDecoder" in globalThis)) return null;
  for (const c of codecs) {
    const { supported } = await VideoDecoder.isConfigSupported({
      codec: c.codec,
      codedWidth: largeur,
      codedHeight: hauteur,
    }).catch(() => ({}));
    if (supported) return c;
  }
  return null;
}

function lecteurVideo({ film, codec, chemin, surImage }) {
  const { groupe, temps, largeur, hauteur } = film;
  const debuts = [0];
  for (const t of codec.tailles) debuts.push(debuts.at(-1) + t);
  const octets = new Uint8Array(debuts.at(-1));
  const coupure = new AbortController();
  const groupes = new Map();
  let recu = 0;
  let voulue = 0;
  let sens = 1;
  let vitesse = 0;
  let occupe = false;
  let fini = false;
  let reveil = null;

  const decodeur = new VideoDecoder({
    output: async (trame) => {
      const n = trame.timestamp;
      const image = await createImageBitmap(trame).catch(() => null);
      trame.close();
      const g = groupes.get(Math.floor(n / groupe));
      if (!image || fini || !g) return image?.close();
      g.images[n % groupe]?.close();
      g.images[n % groupe] = image;
      surImage();
    },
    error: () => {},
  });
  decodeur.configure({
    codec: codec.codec,
    codedWidth: largeur,
    codedHeight: hauteur,
    hardwareAcceleration: "prefer-hardware",
    optimizeForLatency: true,
  });

  const taille = (g) => Math.min(groupe, temps.length - g * groupe);
  const charge = (g, n) =>
    g >= 0 &&
    g * groupe < temps.length &&
    debuts[Math.min(temps.length, g * groupe + n)] <= recu;

  async function decoder(g, n) {
    const entree = groupes.get(g) ?? { images: [], decodees: 0 };
    entree.decodees = n;
    groupes.set(g, entree);
    for (let i = g * groupe; i < g * groupe + n; i++)
      decodeur.decode(
        new EncodedVideoChunk({
          type: i % groupe ? "delta" : "key",
          timestamp: i,
          data: octets.subarray(debuts[i], debuts[i + 1]),
        }),
      );
    await decodeur.flush();
  }

  async function travailler() {
    if (occupe) return;
    occupe = true;
    while (!fini) {
      const g = Math.floor(voulue / groupe);
      // Défilement très rapide : la première image du groupe suffit.
      const presse = vitesse > groupe * 4;
      const manque = (k, n) =>
        charge(k, n) && (groupes.get(k)?.decodees ?? 0) < n;
      let cible = null;
      if (presse && manque(g, 1)) cible = [g, 1];
      else if (!presse && manque(g, taille(g))) cible = [g, taille(g)];
      else if (!presse) {
        // Deux groupes d'avance dans le sens du défilement.
        const k = [g + sens, g + 2 * sens].find((k) => manque(k, taille(k)));
        if (k !== undefined) cible = [k, taille(k)];
      }
      if (!cible) break;
      for (const [k, { images }] of groupes)
        if (Math.abs(k - g) >= GARDES && k !== cible[0]) {
          images.forEach((i) => i?.close());
          groupes.delete(k);
        }
      try {
        await decoder(...cible);
      } catch {
        break;
      }
    }
    occupe = false;
  }

  (async () => {
    const reponse = await fetch(`${chemin}/${codec.fichier}`, {
      signal: coupure.signal,
    });
    const flux = reponse.body.getReader();
    for (;;) {
      const { done, value } = await flux.read();
      if (done || fini) break;
      octets.set(value, recu);
      recu += value.length;
      travailler();
    }
  })().catch(() => {});

  return {
    demander(n) {
      if (n !== voulue) sens = n > voulue ? 1 : -1;
      vitesse = Math.abs(n - voulue);
      voulue = n;
      clearTimeout(reveil);
      // À l'arrêt, on complète le groupe en cours.
      reveil = setTimeout(() => {
        vitesse = 0;
        travailler();
      }, 60);
      travailler();
    },
    image() {
      let meilleure = null;
      let ecart = Infinity;
      for (const [g, { images }] of groupes)
        images.forEach((image, i) => {
          const e = Math.abs(g * groupe + i - voulue);
          if (image && e < ecart) [meilleure, ecart] = [image, e];
        });
      return meilleure && { image: meilleure, ecart };
    },
    detruire() {
      fini = true;
      coupure.abort();
      clearTimeout(reveil);
      if (decodeur.state !== "closed") decodeur.close();
      groupes.forEach(({ images }) => images.forEach((i) => i?.close()));
      groupes.clear();
    },
  };
}

function lecteurImages({ film, chemin, surImage }) {
  const { repli, temps } = film;
  const pas = (temps.length - 1) / (repli - 1);
  const images = Array.from({ length: repli }, (_, i) => {
    const image = new Image();
    image.onload = surImage;
    image.src = `${chemin}/repli/${String(i).padStart(2, "0")}.webp`;
    return image;
  });
  let voulue = 0;
  return {
    demander(n) {
      voulue = n / pas;
      surImage();
    },
    image() {
      const [meilleure] = images
        .map((image, i) => ({ image, ecart: Math.abs(i - voulue) }))
        .filter(({ image }) => image.naturalWidth)
        .sort((a, b) => a.ecart - b.ecart);
      return meilleure;
    },
    detruire() {
      images.forEach((i) => (i.src = ""));
    },
  };
}
