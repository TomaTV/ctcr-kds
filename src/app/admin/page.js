"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRole } from "@/components/useRole";

const ROLES = ["admin"];

export default function Admin() {
  const role = useRole(ROLES);
  const [plats, setPlats] = useState([]);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    if (!role) return;
    supabase
      .from("plats")
      .select("*")
      .order("poste")
      .order("nom")
      .then(({ data, error }) => {
        if (error) setMessage("✕ Carte non chargée : " + error.message);
        else setPlats(data);
      });
  }, [role]);

  async function enregistrer(plat, champs) {
    const { error } = await supabase
      .from("plats")
      .update(champs)
      .eq("id", plat.id);
    if (error) {
      setMessage(`✕ ${plat.nom} : ${error.message}`);
      return;
    }
    setPlats((ps) =>
      ps.map((p) => (p.id === plat.id ? { ...p, ...champs } : p)),
    );
    setMessage(`✓ ${plat.nom} enregistré`);
  }

  if (!role) return null;

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 p-4">
      <div className="flex flex-wrap items-center gap-4">
        <h1 className="text-2xl font-semibold">Admin</h1>
        <Link href="/salle" className="underline">
          Salle
        </Link>
        <Link href="/cuisine" className="underline">
          Cuisine
        </Link>
      </div>

      {message && <p role="status">{message}</p>}

      <table className="w-full text-left">
        <thead>
          <tr className="border-b border-noir">
            <th className="py-2">Plat</th>
            <th>Poste</th>
            <th>Prép. (min)</th>
            <th>Stock</th>
          </tr>
        </thead>
        <tbody>
          {plats.map((p) => (
            <tr key={p.id} className="border-b border-noir/30">
              <td className="py-2">{p.nom}</td>
              <td className="capitalize">{p.poste}</td>
              <td>
                <input
                  type="number"
                  min="1"
                  defaultValue={p.prep_minutes}
                  aria-label={`Temps de préparation de ${p.nom}`}
                  onBlur={(e) => {
                    const v = Number(e.target.value);
                    if (v > 0 && v !== p.prep_minutes)
                      enregistrer(p, { prep_minutes: v });
                  }}
                  className="h-11 w-20 rounded border border-noir bg-white px-2"
                />
              </td>
              <td>
                <input
                  type="number"
                  min="0"
                  defaultValue={p.stock ?? ""}
                  placeholder="non suivi"
                  aria-label={`Stock de ${p.nom}`}
                  onBlur={(e) => {
                    const v =
                      e.target.value === "" ? null : Number(e.target.value);
                    if (v !== p.stock && (v === null || v >= 0))
                      enregistrer(p, { stock: v });
                  }}
                  className="h-11 w-24 rounded border border-noir bg-white px-2"
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </main>
  );
}
