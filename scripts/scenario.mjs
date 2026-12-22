// Joue un scénario de démo sur la base : npm run scenario -- <nom> [--cuisine]
// `npm run scenario -- nettoyer` retire ce que les scénarios ont créé.
import { existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";

const JOURNAL = ".scenario.json";
const RESTAURANT = "00000000-0000-0000-0000-000000000001";
const PLATS = {
  bruschetta: "Bruschetta tomate basilic",
  burrata: "Burrata et tomates anciennes",
  cesar: "Salade César",
  carpaccio: "Carpaccio de bœuf",
  margherita: "Pizza Margherita",
  regina: "Pizza Regina",
  calzone: "Pizza Calzone",
  carbonara: "Tagliatelles carbonara",
  lasagnes: "Lasagnes à la bolognaise",
  risotto: "Risotto aux champignons",
  milanaise: "Escalope milanaise",
  tiramisu: "Tiramisu",
  panna: "Panna cotta fruits rouges",
};

// [secondes après le début, table, plats, minutes déjà écoulées]
const SCENARIOS = {
  service: [[0, 8, ["risotto", "margherita", "cesar"]]],
  rush: [
    [0, 4, ["lasagnes", "regina"]],
    [6, 12, ["risotto", "milanaise", "milanaise", "cesar"]],
    [14, 7, ["calzone", "margherita", "margherita", "carpaccio"]],
    [20, 2, ["carbonara", "carbonara", "bruschetta"]],
    [28, 9, ["lasagnes", "lasagnes", "regina", "cesar"]],
    [34, 5, ["tiramisu", "panna"]],
  ],
  retard: [
    [0, 3, ["risotto", "bruschetta"], 27],
    [2, 11, ["margherita", "cesar"], 9],
    [4, 6, ["milanaise", "carpaccio"], 1],
  ],
  rupture: [
    [0, 10, ["burrata", "margherita"]],
    [8, 13, ["burrata"]],
  ],
};

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const cle = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const secrete = process.env.SUPABASE_SECRET_KEY;
if (!url || !cle || !secrete) {
  console.error("Il manque des clés Supabase dans .env.local");
  process.exit(1);
}
const sansSession = { auth: { persistSession: false } };
const base = createClient(url, secrete, sansSession);

const lire = async (requete) => {
  const { data, error } = await requete;
  if (error) throw new Error(error.message);
  return data;
};
const attendre = (s) => new Promise((r) => setTimeout(r, s * 1000));

async function poste(pin) {
  const client = createClient(url, cle, sansSession);
  const { error } = await client.auth.signInAnonymously();
  if (error) throw new Error(error.message);
  await lire(client.rpc("deverrouiller", { p_pin: pin }));
  return client;
}

const journal = existsSync(JOURNAL)
  ? JSON.parse(readFileSync(JOURNAL, "utf8"))
  : { commandes: [], stocks: {} };
const noter = () => writeFileSync(JOURNAL, JSON.stringify(journal, null, 2));

// Remet dans le stock ce que les commandes du journal ont retiré.
async function nettoyer() {
  const lignes = journal.commandes.length
    ? await lire(
        base
          .from("lignes")
          .select("plat_id, quantite")
          .in("commande_id", journal.commandes),
      )
    : [];
  const rendu = {};
  for (const l of lignes)
    rendu[l.plat_id] = (rendu[l.plat_id] ?? 0) + l.quantite;
  const plats = await lire(
    base.from("plats").select("id, stock").eq("restaurant_id", RESTAURANT),
  );
  for (const { id, stock } of plats) {
    // Un stock forcé par un scénario revient à sa valeur d'avant.
    const vise =
      id in journal.stocks
        ? journal.stocks[id]
        : rendu[id] && stock !== null
          ? stock + rendu[id]
          : null;
    if (vise !== null)
      await lire(base.from("plats").update({ stock: vise }).eq("id", id));
  }
  if (journal.commandes.length)
    await lire(base.from("commandes").delete().in("id", journal.commandes));
  rmSync(JOURNAL, { force: true });
  console.log(`${journal.commandes.length} commande(s) retirée(s).`);
}

// La cuisine suit le bon, une minute de service par seconde.
async function cuisiner(cuisine, commande) {
  const lignes = await lire(
    cuisine
      .from("lignes")
      .select("id, start_at, plat:plats(prep_minutes)")
      .eq("commande_id", commande),
  );
  const debut = Math.min(...lignes.map((l) => Date.parse(l.start_at)));
  const passer = (ids, de, vers) =>
    lire(
      cuisine
        .from("lignes")
        .update({
          statut: vers,
          ...(vers === "pret" && { ready_at: new Date().toISOString() }),
        })
        .in("id", ids)
        .eq("statut", de),
    );
  await Promise.all(
    lignes.map(async (l) => {
      await attendre(3 + (Date.parse(l.start_at) - debut) / 60_000);
      await passer([l.id], "en_attente", "en_cours");
      await attendre(l.plat.prep_minutes);
      await passer([l.id], "en_cours", "pret");
    }),
  );
  await attendre(8);
  await passer(
    lignes.map((l) => l.id),
    "pret",
    "servi",
  );
}

async function jouer(nom, avecCuisine) {
  const salle = await poste("1111");
  const cuisine = avecCuisine ? await poste("2222") : null;
  const tables = await lire(salle.from("tables_salle").select("id, numero"));
  const carte = await lire(salle.from("plats").select("id, nom, stock"));
  const plat = (court) => carte.find((p) => p.nom === PLATS[court]);

  if (nom === "rupture") {
    const burrata = plat("burrata");
    journal.stocks[burrata.id] ??= burrata.stock;
    noter();
    await lire(base.from("plats").update({ stock: 1 }).eq("id", burrata.id));
    console.log("Il reste une seule burrata.");
  }

  const suivis = [];
  const depart = Date.now();
  for (const [quand, numero, plats, ecoule] of SCENARIOS[nom]) {
    await attendre(Math.max(0, quand - (Date.now() - depart) / 1000));
    const items = {};
    for (const court of plats) {
      const { id } = plat(court);
      items[id] = (items[id] ?? 0) + 1;
    }
    const { data: id, error } = await salle.rpc("envoyer_commande", {
      p_table_id: tables.find((t) => t.numero === numero).id,
      p_items: Object.entries(items).map(([plat_id, quantite]) => ({
        plat_id,
        quantite,
      })),
    });
    if (error) {
      console.log(`Table ${numero} refusée : ${error.message}`);
      continue;
    }
    journal.commandes.push(id);
    noter();
    console.log(`Table ${numero} : ${plats.join(", ")}`);
    // Vieillit le bon, pour montrer un retard sans l'attendre.
    if (ecoule) {
      const reculer = (date) =>
        new Date(Date.parse(date) - ecoule * 60_000).toISOString();
      const bon = await lire(
        base
          .from("commandes")
          .select("created_at, serve_at, lignes(id, start_at)")
          .eq("id", id)
          .single(),
      );
      await lire(
        base
          .from("commandes")
          .update({
            created_at: reculer(bon.created_at),
            serve_at: reculer(bon.serve_at),
          })
          .eq("id", id),
      );
      for (const l of bon.lignes)
        await lire(
          base
            .from("lignes")
            .update({ start_at: reculer(l.start_at) })
            .eq("id", l.id),
        );
    }
    if (cuisine) suivis.push(cuisiner(cuisine, id));
  }
  await Promise.all(suivis);
  console.log("Terminé. Pour tout retirer : npm run scenario -- nettoyer");
}

const [nom, ...options] = process.argv.slice(2);
if (nom === "nettoyer") await nettoyer();
else if (nom in SCENARIOS) await jouer(nom, options.includes("--cuisine"));
else
  console.log(
    `npm run scenario -- <${Object.keys(SCENARIOS).join(" | ")}> [--cuisine]\nnpm run scenario -- nettoyer`,
  );
