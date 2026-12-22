import { describe, expect, it } from "vitest";
import { depassements, etatCommande, etatTables, grouper } from "./commandes";

const ligne = (id, commande, table, statut, start, serve) => ({
  id,
  quantite: 1,
  statut,
  start_at: start,
  ready_at: null,
  plat: { nom: id, poste: "chaud" },
  commande: {
    id: commande,
    created_at: "2026-12-04T12:00:00Z",
    serve_at: serve,
    table: { numero: table },
  },
});
const T0 = new Date("2026-12-04T12:00:00Z").getTime() / 60_000;

describe("grouper", () => {
  it("fait un bon par envoi, le service le plus proche d'abord", () => {
    const bons = grouper([
      ligne(
        "a",
        "c1",
        4,
        "en_attente",
        "2026-12-04T12:05:00Z",
        "2026-12-04T12:25:00Z",
      ),
      ligne(
        "b",
        "c2",
        4,
        "en_attente",
        "2026-12-04T12:00:00Z",
        "2026-12-04T12:12:00Z",
      ),
      ligne(
        "c",
        "c1",
        4,
        "en_attente",
        "2026-12-04T12:00:00Z",
        "2026-12-04T12:25:00Z",
      ),
    ]);
    expect(bons.map((c) => [c.id, c.lignes.length])).toEqual([
      ["c2", 1],
      ["c1", 2],
    ]);
    expect(bons[0].service - T0).toBe(12);
  });
});

describe("état d'une table", () => {
  const bon = (table, service, ...statuts) => ({
    table,
    service,
    lignes: statuts.map((statut) => ({ statut })),
  });

  it("n'est prête que si tous ses plats le sont", () => {
    expect(etatCommande(bon(1, 10, "pret", "en_cours"), 5)).toBe("cuisine");
    expect(etatCommande(bon(1, 10, "pret", "pret"), 5)).toBe("pret");
  });

  it("est en retard une minute après l'heure de service", () => {
    expect(etatCommande(bon(1, 10, "en_cours"), 10.9)).toBe("cuisine");
    expect(etatCommande(bon(1, 10, "en_cours"), 11)).toBe("retard");
  });

  it("montre la commande la plus pressante", () => {
    const tables = etatTables(
      [
        bon(1, 5, "en_cours"),
        bon(1, 20, "pret"),
        bon(2, 30, "en_cours"),
        bon(2, 25, "en_attente"),
      ],
      0,
    );
    expect(tables).toEqual({
      1: { etat: "pret", service: 20 },
      2: { etat: "cuisine", service: 25 },
    });
  });
});

describe("depassements", () => {
  const plats = [
    { id: "a", stock: 2, actif: true },
    { id: "b", stock: null, actif: true },
    { id: "c", stock: 9, actif: false },
  ];

  it("repère le stock insuffisant et les plats retirés de la carte", () => {
    expect(
      depassements({ a: 3, b: 50, c: 1 }, plats).map((d) => d.reste),
    ).toEqual([2, 0]);
    expect(depassements({ a: 2 }, plats)).toEqual([]);
  });
});
