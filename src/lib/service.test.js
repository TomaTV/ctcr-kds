import { describe, expect, it } from "vitest";
import { etatLigne, planifier } from "./service";

describe("etatLigne", () => {
  const ligne = { statut: "en_attente", depart: 10 };

  it("passe d'en attente à à lancer puis en retard", () => {
    expect(etatLigne(ligne, 9)).toBe("en_attente");
    expect(etatLigne(ligne, 10)).toBe("a_lancer");
    expect(etatLigne(ligne, 12)).toBe("retard");
  });

  it("garde le statut d'un plat déjà lancé", () => {
    expect(etatLigne({ ...ligne, statut: "pret" }, 30)).toBe("pret");
  });
});

describe("planifier", () => {
  it("fait finir tous les plats à la même minute", () => {
    const { service, lignes } = planifier([{ prep: 22 }, { prep: 5 }], 3);
    expect(service).toBe(25);
    expect(lignes.map((l) => l.depart)).toEqual([3, 20]);
  });
});
