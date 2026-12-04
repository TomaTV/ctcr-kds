"use client";

import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRole } from "@/components/useRole";

const ROLES = ["salle", "admin"];
const POSTES = ["chaud", "froid", "dessert"];

export default function Salle() {
  const role = useRole(ROLES);
  const [tables, setTables] = useState([]);
  const [plats, setPlats] = useState([]);
  const [tableId, setTableId] = useState("");
  const [panier, setPanier] = useState({});
  const [message, setMessage] = useState(null);

  const chargerPlats = useCallback(
    () =>
      supabase
        .from("plats")
        .select("*")
        .eq("actif", true)
        .order("nom")
        .then(({ data, error }) => {
          if (error) setMessage("✕ Carte non chargée : " + error.message);
          else setPlats(data);
        }),
    [],
  );

  useEffect(() => {
    if (!role) return;
    supabase
      .from("tables_salle")
      .select("*")
      .order("numero")
      .then(({ data, error }) => {
        if (error) setMessage("✕ Tables non chargées : " + error.message);
        else setTables(data);
      });
    chargerPlats();
    const canal = supabase
      .channel("salle-plats")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "plats" },
        chargerPlats,
      )
      .subscribe();
    return () => supabase.removeChannel(canal);
  }, [role, chargerPlats]);

  function changer(platId, delta) {
    setPanier((p) => {
      const q = Math.max(0, (p[platId] ?? 0) + delta);
      const suivant = { ...p, [platId]: q };
      if (q === 0) delete suivant[platId];
      return suivant;
    });
  }

  async function envoyer() {
    const items = Object.entries(panier).map(([plat_id, quantite]) => ({
      plat_id,
      quantite,
    }));
    const { error } = await supabase.rpc("envoyer_commande", {
      p_table_id: tableId,
      p_items: items,
    });
    if (error) {
      setMessage("✕ " + error.message);
      return;
    }
    const numero = tables.find((t) => t.id === tableId)?.numero;
    setMessage(`✓ Commande de la table ${numero} envoyée en cuisine`);
    setPanier({});
    setTableId("");
  }

  if (!role) return null;

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 p-4">
      <h1 className="text-2xl font-semibold">Salle</h1>

      <label className="flex flex-col gap-2">
        <span>Table</span>
        <select
          value={tableId}
          onChange={(e) => setTableId(e.target.value)}
          className="h-12 rounded border border-noir bg-white px-3 text-lg"
        >
          <option value="">Choisir une table</option>
          {tables.map((t) => (
            <option key={t.id} value={t.id}>
              Table {t.numero}
            </option>
          ))}
        </select>
      </label>

      {POSTES.map((poste) => (
        <section key={poste} className="flex flex-col gap-2">
          <h2 className="text-lg font-semibold capitalize">{poste}</h2>
          {plats
            .filter((p) => p.poste === poste)
            .map((p) => {
              const rupture = p.stock === 0;
              const q = panier[p.id] ?? 0;
              return (
                <div
                  key={p.id}
                  className="flex items-center gap-3 border-b border-noir/30 py-2"
                >
                  <div className="flex-1">
                    <p className={rupture ? "line-through" : ""}>{p.nom}</p>
                    <p className="text-sm">
                      {rupture
                        ? "✕ Rupture"
                        : p.stock === null
                          ? "Stock non suivi"
                          : `${p.stock} restants`}
                    </p>
                  </div>
                  <button
                    onClick={() => changer(p.id, -1)}
                    disabled={q === 0}
                    aria-label={`Retirer ${p.nom}`}
                    className="size-11 rounded border border-noir text-xl disabled:opacity-40"
                  >
                    −
                  </button>
                  <span className="w-6 text-center text-lg">{q}</span>
                  <button
                    onClick={() => changer(p.id, 1)}
                    disabled={rupture || (p.stock !== null && q >= p.stock)}
                    aria-label={`Ajouter ${p.nom}`}
                    className="size-11 rounded border border-noir text-xl disabled:opacity-40"
                  >
                    +
                  </button>
                </div>
              );
            })}
        </section>
      ))}

      {message && <p role="status">{message}</p>}

      <button
        onClick={envoyer}
        disabled={!tableId || Object.keys(panier).length === 0}
        className="h-14 rounded bg-noir text-lg font-semibold text-creme disabled:opacity-40"
      >
        Envoyer en cuisine
      </button>
    </main>
  );
}
