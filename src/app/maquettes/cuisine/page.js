"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Ticket } from "@/components/Ticket";
import { Wordmark } from "@/components/Wordmark";
import { COMMANDES, POSTES } from "@/lib/maquette";
import { etatLigne, heure, planifier } from "@/lib/service";

const SUIVANT = { en_attente: "en_cours", en_cours: "pret", pret: "servi" };
const DEPART = COMMANDES.map((c) => ({
  ...c,
  ...planifier(c.lignes, c.envoi),
}));

export default function MaquetteCuisine() {
  const [commandes, setCommandes] = useState(DEPART);
  const [precedent, setPrecedent] = useState(null);
  const [poste, setPoste] = useState("tous");
  const [base, setBase] = useState(null);
  const [maintenant, setMaintenant] = useState(0);

  useEffect(() => {
    const debut = Date.now();
    const tic = () => {
      setBase(new Date(debut));
      setMaintenant((Date.now() - debut) / 60_000);
    };
    const premier = setTimeout(tic);
    const minuteur = setInterval(tic, 5_000);
    return () => {
      clearTimeout(premier);
      clearInterval(minuteur);
    };
  }, []);

  function modifier(table, transformer) {
    setPrecedent(commandes);
    setCommandes(
      commandes
        .map((c) =>
          c.table === table ? { ...c, lignes: transformer(c.lignes) } : c,
        )
        .filter((c) => c.lignes.length > 0),
    );
  }

  const avancer = (table) => (id) =>
    modifier(table, (lignes) =>
      lignes
        .map((l) => (l.id === id ? { ...l, statut: SUIVANT[l.statut] } : l))
        .filter((l) => l.statut !== "servi"),
    );

  const duPoste = (l) => poste === "tous" || l.poste === poste;
  const visibles = commandes
    .map((c) => ({ ...c, lignes: c.lignes.filter(duPoste) }))
    .filter((c) => c.lignes.length > 0)
    .sort((a, b) => a.service - b.service);

  const toutes = commandes.flatMap((c) => c.lignes);
  const compter = (p) =>
    toutes
      .filter((l) => p === "tous" || l.poste === p)
      .reduce((n, l) => n + l.quantite, 0);

  const aPreparer = Object.entries(
    toutes
      .filter((l) => duPoste(l) && l.statut !== "pret")
      .reduce((acc, l) => {
        acc[l.nom] = (acc[l.nom] ?? 0) + l.quantite;
        return acc;
      }, {}),
  ).sort((a, b) => b[1] - a[1]);

  const lancements = commandes
    .flatMap((c) => c.lignes.map((l) => ({ ...l, table: c.table })))
    .filter((l) => duPoste(l) && etatLigne(l, maintenant) === "en_attente")
    .sort((a, b) => a.depart - b.depart)
    .slice(0, 4);

  return (
    <div className="sur-sombre flex flex-1 flex-col bg-encre text-white">
      <header className="flex flex-wrap items-center gap-x-8 gap-y-3 border-b border-white/15 px-5 py-3">
        <Link href="/" aria-label="Retour à l'accueil">
          <Wordmark dark className="h-10 w-auto" />
        </Link>
        <h1 className="sr-only">Écran de cuisine</h1>
        <div role="group" aria-label="Poste" className="flex flex-wrap gap-2">
          {[["tous", "Tous"], ...POSTES].map(([id, nom]) => (
            <button
              key={id}
              type="button"
              onClick={() => setPoste(id)}
              aria-pressed={poste === id}
              className={`min-h-14 rounded-md px-4 text-lg font-bold ${
                poste === id ? "bg-white text-encre" : "bg-nuit text-white"
              }`}
            >
              {nom} <span className="tabular-nums">{compter(id)}</span>
            </button>
          ))}
        </div>
        <div className="ml-auto flex items-center gap-4">
          <button
            type="button"
            disabled={!precedent}
            onClick={() => {
              setCommandes(precedent);
              setPrecedent(null);
            }}
            className="min-h-14 rounded-md border-2 border-white px-4 font-bold disabled:invisible"
          >
            Annuler
          </button>
          <p className="font-titre text-3xl font-extrabold tabular-nums">
            {heure(base, maintenant)}
          </p>
        </div>
      </header>

      <div className="flex flex-1 flex-col lg:flex-row">
        <main className="flex-1 p-5">
          {visibles.length === 0 ? (
            <p className="py-24 text-center text-2xl">
              Rien à préparer sur ce poste.
            </p>
          ) : (
            <div className="grid items-start gap-5 [grid-template-columns:repeat(auto-fill,minmax(19rem,1fr))]">
              {visibles.map((c) => (
                <Ticket
                  key={c.table}
                  commande={c}
                  maintenant={maintenant}
                  base={base}
                  onAvancer={avancer(c.table)}
                  onServir={() => modifier(c.table, () => [])}
                />
              ))}
            </div>
          )}
        </main>

        <aside className="space-y-8 border-t border-white/15 p-5 lg:w-80 lg:border-t-0 lg:border-l">
          <section>
            <h2 className="text-xl font-bold">Reste à sortir</h2>
            <ul className="mt-3 divide-y divide-white/15">
              {aPreparer.map(([nom, n]) => (
                <li key={nom} className="flex items-baseline gap-3 py-2">
                  <span className="w-8 text-2xl font-bold tabular-nums">
                    {n}
                  </span>
                  <span>{nom}</span>
                </li>
              ))}
            </ul>
          </section>
          <section>
            <h2 className="text-xl font-bold">Prochains lancements</h2>
            <ul className="mt-3 space-y-2">
              {lancements.map((l) => (
                <li key={l.id} className="rounded-md bg-nuit p-3">
                  <p className="text-lg font-bold tabular-nums">
                    {heure(base, l.depart)}
                  </p>
                  <p>
                    {l.quantite} × {l.nom}, table {l.table}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        </aside>
      </div>
    </div>
  );
}
