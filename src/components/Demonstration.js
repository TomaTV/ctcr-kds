"use client";

import { useState } from "react";
import { Frise } from "@/components/Frise";
import { trouver } from "@/lib/maquette";

const TABLE = [
  ["risotto", 1],
  ["margherita", 2],
  ["cesar", 1],
].map(([id, quantite]) => ({ ...trouver(id), quantite }));

export function Demonstration() {
  const [tour, setTour] = useState(0);
  return (
    <figure className="rounded-xl bg-white p-6 text-encre">
      <figcaption className="mb-5 flex items-baseline justify-between gap-4 border-b-2 border-dashed border-brume pb-3">
        <span className="font-titre text-3xl font-extrabold">Table 12</span>
        <span className="text-sm">prête dans 22 min</span>
      </figcaption>
      <Frise key={tour} lignes={TABLE} anime />
      <div className="mt-5 flex items-center justify-between gap-4">
        <p className="text-sm text-ardoise">Le trait noir, c’est la passe.</p>
        <button
          type="button"
          onClick={() => setTour((t) => t + 1)}
          className="min-h-11 rounded-md border-2 border-encre px-4 text-sm font-bold"
        >
          Rejouer
        </button>
      </div>
    </figure>
  );
}
