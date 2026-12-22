"use client";

import Link from "next/link";
import { useState } from "react";
import { Frise } from "@/components/Frise";
import { Places } from "@/components/Places";
import { PlanSalle } from "@/components/PlanSalle";
import { TuilePlat, prix } from "@/components/Plat";
import { Wordmark } from "@/components/Wordmark";
import { IconArrowLeft, IconSalle, IconSend } from "@/components/icons";
import { CARTE, ETATS_DEPART, POSTES, trouver } from "@/lib/maquette";
import { PLAN } from "@/lib/plan";

export default function MaquetteSalle() {
  const [etats, setEtats] = useState(ETATS_DEPART);
  const [stocks, setStocks] = useState({});
  const [numero, setNumero] = useState(null);
  const [place, setPlace] = useState(0);
  const [poste, setPoste] = useState("froid");
  // Une entrée par place : { [index de la place]: { [plat]: quantité } }
  const [panier, setPanier] = useState({});
  const [message, setMessage] = useState(null);

  const table = PLAN.find((t) => t.numero === numero);
  const parPlat = {};
  for (const choix of Object.values(panier))
    for (const [id, q] of Object.entries(choix))
      parPlat[id] = (parPlat[id] ?? 0) + q;
  const lignes = Object.entries(parPlat).map(([id, quantite]) => ({
    ...trouver(id),
    quantite,
  }));
  const compte = Object.fromEntries(
    Object.entries(panier).map(([i, choix]) => [
      i,
      Object.values(choix).reduce((a, b) => a + b, 0),
    ]),
  );
  const total = lignes.reduce((n, l) => n + l.prix * l.quantite, 0);
  const duree = Math.max(0, ...lignes.map((l) => l.prep));
  const stockDe = (p) => stocks[p.id] ?? p.stock;

  function choisir(n) {
    setNumero(n);
    setPlace(0);
    setPanier({});
    setMessage(null);
  }

  function changer(id, delta) {
    setPanier((p) => {
      const choix = { ...p[place] };
      choix[id] = (choix[id] ?? 0) + delta;
      if (choix[id] <= 0) delete choix[id];
      return { ...p, [place]: choix };
    });
  }

  function envoyer() {
    setStocks((s) => {
      const suivant = { ...s };
      for (const l of lignes) {
        const actuel = stockDe(l);
        if (actuel !== null) suivant[l.id] = actuel - l.quantite;
      }
      return suivant;
    });
    setEtats((e) => ({ ...e, [numero]: "cuisine" }));
    setMessage(`Table ${numero} envoyée. Tout sera prêt dans ${duree} min.`);
    setNumero(null);
    setPanier({});
  }

  const aServir = Object.values(etats).filter((e) => e === "pret").length;

  return (
    <div className="flex flex-1 flex-col">
      <header className="flex items-center justify-between gap-4 border-b border-brume bg-white px-4 py-3">
        <Link href="/" aria-label="Retour à l'accueil">
          <Wordmark className="h-8 w-auto" />
        </Link>
        <p className="flex items-center gap-2 rounded-full bg-orange px-4 py-2 font-bold whitespace-nowrap">
          <IconSalle className="size-5" />
          Salle<span className="hidden sm:inline">· Al Dente</span>
        </p>
      </header>

      <div className="flex flex-1 flex-col lg:flex-row">
        <section
          className={`p-4 lg:block lg:w-[34rem] lg:shrink-0 lg:border-r lg:border-brume ${table ? "hidden" : ""}`}
        >
          <h1 className="text-2xl font-extrabold">La salle</h1>
          <p className="mt-1 text-ardoise">
            {aServir > 0
              ? `${aServir} table à servir`
              : "Aucun plat en attente à la passe"}
          </p>
          {message && (
            <p
              role="status"
              className="mt-3 rounded-lg bg-pret px-4 py-3 font-bold"
            >
              {message}
            </p>
          )}
          <div className="mt-3">
            <PlanSalle etats={etats} choisie={numero} onChoisir={choisir} />
          </div>
        </section>

        {!table ? (
          <p className="hidden flex-1 items-center justify-center p-8 text-xl text-ardoise lg:flex">
            Touchez une table pour prendre sa commande.
          </p>
        ) : (
          <section className="flex flex-1 flex-col xl:flex-row">
            <div className="flex-1 p-4">
              <button
                type="button"
                onClick={() => choisir(null)}
                className="flex min-h-12 items-center gap-2 font-bold lg:hidden"
              >
                <IconArrowLeft />
                La salle
              </button>
              <h2 className="text-2xl font-extrabold">Table {numero}</h2>
              <p className="text-ardoise">
                {table.zone}, {table.sieges.length} places
              </p>

              {etats[numero] === "pret" && (
                <button
                  type="button"
                  onClick={() => {
                    setEtats((e) => ({ ...e, [numero]: "servie" }));
                    choisir(null);
                  }}
                  className="btn mt-3 w-full bg-pret"
                >
                  Marquer les plats comme servis
                </button>
              )}

              <div className="mt-3 rounded-xl bg-white p-3">
                <Places
                  table={table}
                  place={place}
                  compte={compte}
                  onPlace={setPlace}
                />
                <p className="text-center font-bold">
                  Commande de la place {place + 1}
                </p>
              </div>

              <div
                role="group"
                aria-label="Catégorie"
                className="mt-4 grid grid-cols-3 gap-1 rounded-full bg-brume p-1"
              >
                {POSTES.map(([id, nom]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setPoste(id)}
                    aria-pressed={poste === id}
                    className={`min-h-12 rounded-full text-lg font-bold ${poste === id ? "bg-white" : ""}`}
                  >
                    {nom}
                  </button>
                ))}
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {CARTE.filter((p) => p.poste === poste).map((p) => {
                  const ici = panier[place]?.[p.id] ?? 0;
                  const stock = stockDe(p);
                  return (
                    <TuilePlat
                      key={p.id}
                      plat={{
                        ...p,
                        // ce que les autres places ont déjà pris n'est plus disponible
                        stock:
                          stock === null
                            ? null
                            : stock - ((parPlat[p.id] ?? 0) - ici),
                      }}
                      quantite={ici}
                      onAjouter={() => changer(p.id, 1)}
                      onRetirer={() => changer(p.id, -1)}
                    />
                  );
                })}
              </div>
            </div>

            <aside className="sticky bottom-0 flex max-h-[45vh] flex-col border-t border-brume bg-white p-4 xl:top-0 xl:h-screen xl:max-h-screen xl:w-96 xl:self-start xl:border-t-0 xl:border-l">
              <div className="min-h-0 overflow-y-auto">
                <h3 className="text-xl font-bold">
                  {lignes.length === 0
                    ? "Commande vide"
                    : `Tout arrive dans ${duree} min`}
                </h3>
                {lignes.length === 0 ? (
                  <p className="mt-1 text-ardoise">
                    Choisissez une place, puis ses plats.
                  </p>
                ) : (
                  <div className="mt-3">
                    <Frise lignes={lignes} />
                  </div>
                )}
              </div>
              <button
                type="button"
                onClick={envoyer}
                disabled={lignes.length === 0}
                className="btn btn-orange mt-4 min-h-16 w-full shrink-0"
              >
                <IconSend className="size-6" />
                Envoyer en cuisine
                {lignes.length > 0 && (
                  <span className="tabular-nums">· {prix(total)}</span>
                )}
              </button>
            </aside>
          </section>
        )}
      </div>
    </div>
  );
}
