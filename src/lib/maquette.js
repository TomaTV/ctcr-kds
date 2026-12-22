// Données inventées pour les maquettes. La carte reprend supabase/seed.sql.
const plat = (id, nom, poste, prep, prix, stock) => ({
  id,
  nom,
  poste,
  prep,
  prix,
  stock,
});

export const CARTE = [
  plat("bruschetta", "Bruschetta tomate basilic", "froid", 6, 750, 20),
  plat("burrata", "Burrata et tomates anciennes", "froid", 5, 1250, 0),
  plat("cesar", "Salade César", "froid", 8, 1450, 15),
  plat("carpaccio", "Carpaccio de bœuf", "froid", 7, 1550, 10),
  plat("margherita", "Pizza Margherita", "chaud", 12, 1150, 30),
  plat("regina", "Pizza Regina", "chaud", 12, 1350, 25),
  plat("fromages", "Pizza 4 fromages", "chaud", 12, 1450, 20),
  plat("calzone", "Pizza Calzone", "chaud", 14, 1450, 15),
  plat("carbonara", "Tagliatelles carbonara", "chaud", 14, 1450, 20),
  plat("lasagnes", "Lasagnes à la bolognaise", "chaud", 25, 1550, 12),
  plat("risotto", "Risotto aux champignons", "chaud", 22, 1650, 3),
  plat("milanaise", "Escalope milanaise", "chaud", 18, 1850, 10),
  plat("tiramisu", "Tiramisu", "dessert", 3, 750, 15),
  plat("panna", "Panna cotta fruits rouges", "dessert", 3, 700, 12),
  plat("cafe", "Café gourmand", "dessert", 5, 850, null),
];

export const POSTES = [
  ["froid", "Froid"],
  ["chaud", "Chaud"],
  ["dessert", "Desserts"],
];

export const trouver = (id) => CARTE.find((p) => p.id === id);

const commande = (table, couverts, envoi, lignes) => ({
  table,
  couverts,
  envoi,
  lignes: lignes.map(([id, quantite, statut = "en_attente"], i) => ({
    id: `${table}-${i}`,
    nom: trouver(id).nom,
    poste: trouver(id).poste,
    prep: trouver(id).prep,
    quantite,
    statut,
  })),
});

// `envoi` : minutes écoulées depuis l'ouverture de la page (négatif = passé).
export const COMMANDES = [
  commande(4, 2, -24, [
    ["lasagnes", 1, "pret"],
    ["regina", 1, "pret"],
  ]),
  commande(12, 4, -17, [
    ["risotto", 1, "en_cours"],
    ["milanaise", 2, "en_cours"],
    ["cesar", 1],
  ]),
  commande(7, 3, -11, [
    ["calzone", 1, "en_cours"],
    ["margherita", 2],
    ["carpaccio", 1],
  ]),
  commande(2, 2, -3, [
    ["carbonara", 2, "en_cours"],
    ["bruschetta", 1],
  ]),
  commande(9, 6, -1, [
    ["lasagnes", 2, "en_cours"],
    ["fromages", 3],
    ["cesar", 1],
  ]),
];

export const ETATS_DEPART = {
  2: "cuisine",
  3: "servie",
  4: "pret",
  5: "servie",
  7: "cuisine",
  9: "cuisine",
  11: "servie",
  12: "cuisine",
};
