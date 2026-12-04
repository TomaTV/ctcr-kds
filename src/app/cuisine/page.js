"use client";

import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRole } from "@/components/useRole";

const ROLES = ["cuisine", "admin"];
const POSTES = ["tous", "chaud", "froid", "dessert"];
const RETARD_MINUTES = 2;

function statut(ligne, maintenant) {
  if (ligne.statut === "pret")
    return { texte: "✓ Prêt", classe: "text-statut-ok" };
  if (ligne.statut === "en_cours")
    return { texte: "› En cours", classe: "text-creme" };
  const minutes = Math.round((new Date(ligne.start_at) - maintenant) / 60_000);
  if (minutes > 0)
    return {
      texte: `En attente · lancer dans ${minutes} min`,
      classe: "text-creme",
    };
  if (-minutes >= RETARD_MINUTES)
    return {
      texte: `! En retard · ${-minutes} min`,
      classe: "text-statut-retard font-semibold",
    };
  return { texte: "› À lancer", classe: "text-statut-bientot font-semibold" };
}

export default function Cuisine() {
  const role = useRole(ROLES);
  const [lignes, setLignes] = useState([]);
  const [poste, setPoste] = useState("tous");
  const [maintenant, setMaintenant] = useState(null);
  const [erreur, setErreur] = useState(null);

  const charger = useCallback(
    () =>
      supabase
        .from("lignes")
        .select(
          "id, quantite, statut, start_at, plat:plats(nom, poste), commande:commandes(serve_at, table:tables_salle(numero))",
        )
        .in("statut", ["en_attente", "en_cours", "pret"])
        .order("start_at")
        .then(({ data, error }) => {
          if (error) setErreur(error.message);
          else {
            setErreur(null);
            setLignes(data);
            setMaintenant(new Date());
          }
        }),
    [],
  );

  useEffect(() => {
    if (!role) return;
    charger();
    const canal = supabase
      .channel("cuisine-lignes")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "lignes" },
        charger,
      )
      .subscribe();
    const minuteur = setInterval(() => setMaintenant(new Date()), 15_000);
    return () => {
      supabase.removeChannel(canal);
      clearInterval(minuteur);
    };
  }, [role, charger]);

  async function passer(ligne, suivant) {
    const { error } = await supabase
      .from("lignes")
      .update({
        statut: suivant,
        ready_at: suivant === "pret" ? new Date().toISOString() : null,
      })
      .eq("id", ligne.id);
    if (error) setErreur(error.message);
    else charger();
  }

  if (!role) return null;

  const visibles = lignes.filter(
    (l) => poste === "tous" || l.plat.poste === poste,
  );
  const parTable = Object.values(
    visibles.reduce((acc, l) => {
      const n = l.commande.table.numero;
      acc[n] ??= { numero: n, serveAt: l.commande.serve_at, lignes: [] };
      acc[n].lignes.push(l);
      return acc;
    }, {}),
  ).sort((a, b) => new Date(a.serveAt) - new Date(b.serveAt));

  return (
    <main className="flex flex-1 flex-col gap-4 bg-noir p-4 text-creme">
      <div className="flex flex-wrap items-center gap-2">
        <h1 className="mr-4 text-2xl font-semibold">Cuisine</h1>
        {POSTES.map((p) => (
          <button
            key={p}
            onClick={() => setPoste(p)}
            aria-pressed={poste === p}
            className={`h-11 rounded border px-4 capitalize ${poste === p ? "border-safran bg-safran text-noir" : "border-creme"}`}
          >
            {p}
          </button>
        ))}
      </div>

      {erreur && <p role="alert">✕ {erreur}</p>}
      {parTable.length === 0 && !erreur && <p>Aucune commande en cours.</p>}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {parTable.map((t) => (
          <section
            key={t.numero}
            className="flex flex-col gap-3 rounded border border-creme p-4"
          >
            <h2 className="flex justify-between text-xl font-semibold">
              <span>Table {t.numero}</span>
              <span className="font-normal">
                service{" "}
                {new Date(t.serveAt).toLocaleTimeString("fr-FR", {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
            </h2>
            {t.lignes.map((l) => {
              const s = statut(l, maintenant ?? new Date(0));
              return (
                <div
                  key={l.id}
                  className="flex items-center gap-3 border-t border-creme/40 pt-3"
                >
                  <div className="flex-1">
                    <p className="text-lg">
                      {l.quantite} × {l.plat.nom}
                    </p>
                    <p className={s.classe}>{s.texte}</p>
                  </div>
                  {l.statut === "en_attente" && (
                    <button
                      onClick={() => passer(l, "en_cours")}
                      className="h-11 rounded bg-creme px-4 text-noir"
                    >
                      Lancer
                    </button>
                  )}
                  {l.statut === "en_cours" && (
                    <button
                      onClick={() => passer(l, "pret")}
                      className="h-11 rounded bg-statut-ok px-4 text-noir"
                    >
                      Prêt
                    </button>
                  )}
                  {l.statut === "pret" && (
                    <button
                      onClick={() => passer(l, "servi")}
                      className="h-11 rounded border border-creme px-4"
                    >
                      Servi
                    </button>
                  )}
                </div>
              );
            })}
          </section>
        ))}
      </div>
    </main>
  );
}
