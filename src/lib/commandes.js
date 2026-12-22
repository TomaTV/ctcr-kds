import { heure } from "./service";

export const POSTES = [
  ["froid", "Froid"],
  ["chaud", "Chaud"],
  ["dessert", "Desserts"],
];

export const pluriel = (n, mot) => `${n} ${mot}${n > 1 ? "s" : ""}`;

// Toutes les heures sont en minutes depuis l'époque Unix.
const minutes = (iso) => new Date(iso).getTime() / 60_000;
const EPOQUE = new Date(0);
export const heureDe = (m) => heure(EPOQUE, m);

// Lignes de la base (avec plat et commande joints) vers une commande par envoi.
export function grouper(lignes) {
  const commandes = new Map();
  for (const l of lignes) {
    const c = l.commande;
    if (!commandes.has(c.id))
      commandes.set(c.id, {
        id: c.id,
        table: c.table.numero,
        envoi: minutes(c.created_at),
        service: minutes(c.serve_at),
        lignes: [],
      });
    commandes.get(c.id).lignes.push({
      id: l.id,
      nom: l.plat.nom,
      poste: l.plat.poste,
      quantite: l.quantite,
      statut: l.statut,
      ready_at: l.ready_at,
      depart: minutes(l.start_at),
    });
  }
  return [...commandes.values()].sort((a, b) => a.service - b.service);
}

export function etatCommande({ lignes, service }, maintenant) {
  if (lignes.every((l) => l.statut === "pret")) return "pret";
  return maintenant - service >= 1 ? "retard" : "cuisine";
}

const PRIORITE = ["pret", "retard", "cuisine"];

// Une table peut avoir plusieurs commandes en cours : on montre la plus pressante.
export function etatTables(commandes, maintenant) {
  const tables = {};
  for (const c of commandes) {
    const etat = etatCommande(c, maintenant);
    const actuel = tables[c.table];
    if (
      !actuel ||
      PRIORITE.indexOf(etat) < PRIORITE.indexOf(actuel.etat) ||
      (etat === actuel.etat && c.service < actuel.service)
    )
      tables[c.table] = { etat, service: c.service };
  }
  return tables;
}

// Ce que le stock ne permet plus d'envoyer : [{ plat, reste }].
export function depassements(panier, plats) {
  return Object.entries(panier).flatMap(([id, quantite]) => {
    const plat = plats.find((p) => p.id === id);
    if (!plat) return [];
    const reste = plat.actif ? plat.stock : 0;
    return reste !== null && quantite > reste ? [{ plat, reste }] : [];
  });
}
