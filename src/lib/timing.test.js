import { describe, expect, it } from "vitest";
import { planTable } from "./timing";

const now = new Date("2026-12-04T12:00:00Z");

describe("planTable", () => {
  it("lance le plat le plus long tout de suite et décale les autres", () => {
    const { serveAt, items } = planTable(
      [
        { id: "entrecote", prepMinutes: 20 },
        { id: "boeuf-bourguignon", prepMinutes: 40 },
        { id: "salade", prepMinutes: 5 },
      ],
      now,
    );
    expect(serveAt.toISOString()).toBe("2026-12-04T12:40:00.000Z");
    expect(items.map((i) => i.startAt.toISOString())).toEqual([
      "2026-12-04T12:20:00.000Z",
      "2026-12-04T12:00:00.000Z",
      "2026-12-04T12:35:00.000Z",
    ]);
  });

  it("table vide : rien à lancer", () => {
    expect(planTable([], now).items).toEqual([]);
  });
});
