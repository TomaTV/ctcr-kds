// Schéma de la salle d'Al Dente (Nanterre). Repère 720 x 960, trois colonnes.
const table = (numero, zone, x, y, w, h, places) => {
  const sieges = [];
  const cote = (n, i, debut, longueur) => debut + (longueur * (i + 0.5)) / n;
  for (const [bord, n] of Object.entries(places))
    for (let i = 0; i < n; i++)
      sieges.push(
        {
          h: { x: cote(n, i, x, w), y: y - 26 },
          b: { x: cote(n, i, x, w), y: y + h + 26 },
          g: { x: x - 26, y: cote(n, i, y, h) },
          d: { x: x + w + 26, y: cote(n, i, y, h) },
        }[bord],
      );
  return { numero, zone, x, y, w, h, sieges };
};

const murale = (numero, y) =>
  table(numero, "Banquette du mur", 100, y, 88, 80, { g: 1, d: 1 });

export const PLAN = [
  murale(1, 170),
  murale(2, 310),
  murale(3, 450),
  murale(4, 590),
  murale(5, 730),
  table(6, "Au pilier", 316, 340, 88, 88, { h: 1, b: 1 }),
  table(7, "Centre", 290, 540, 140, 96, { h: 2, b: 2 }),
  table(8, "Mur végétal", 290, 160, 140, 96, { h: 2, b: 2 }),
  table(9, "Table haute", 546, 160, 92, 180, { g: 3, d: 3 }),
  table(10, "Box sous la télé", 522, 430, 140, 76, { h: 2, b: 2 }),
  table(11, "Box sous la télé", 522, 610, 140, 76, { h: 2, b: 2 }),
  table(12, "Près de l'entrée", 522, 790, 140, 76, { h: 2, b: 2 }),
  table(13, "Mur du fond", 250, 760, 88, 80, { h: 1, b: 1 }),
  table(14, "Mur du fond", 382, 760, 88, 80, { h: 1, b: 1 }),
];
