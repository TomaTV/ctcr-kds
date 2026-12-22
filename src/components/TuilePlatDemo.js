"use client";

import { useState } from "react";
import { TuilePlat } from "@/components/Plat";
import { trouver } from "@/lib/maquette";

export function TuilePlatDemo() {
  const [panier, setPanier] = useState({ risotto: 1 });
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {["risotto", "margherita", "burrata", "tiramisu"].map((id) => (
        <TuilePlat
          key={id}
          plat={trouver(id)}
          quantite={panier[id] ?? 0}
          onAjouter={() => setPanier((p) => ({ ...p, [id]: (p[id] ?? 0) + 1 }))}
          onRetirer={() => setPanier((p) => ({ ...p, [id]: p[id] - 1 }))}
        />
      ))}
    </div>
  );
}
