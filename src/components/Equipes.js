"use client";

import { useState } from "react";
import { PlatDessin } from "@/components/PlatDessin";
import {
  IconBan,
  IconCheck,
  IconFlame,
  IconSalle,
  IconSend,
  IconSliders,
} from "@/components/icons";
import { PLAN } from "@/lib/plan";

const PLATS = [
  ["risotto", "Risotto", 3],
  ["margherita", "Margherita", 8],
  ["cesar", "César", 6],
  ["burrata", "Burrata", 1],
];
const NOMS = Object.fromEntries(PLATS.map(([id, nom]) => [id, nom]));
const STOCK = Object.fromEntries(PLATS.map(([id, , n]) => [id, n]));
const BONS = [
  { cle: "b", table: 12, plats: { margherita: 2, cesar: 1 } },
  { cle: "a", table: 2, plats: { risotto: 1, burrata: 1 } },
];
const somme = (plats) => Object.values(plats).reduce((a, b) => a + b, 0);

function Panneau({
  titre,
  code,
  compte,
  Icone,
  sombre = false,
  className,
  children,
}) {
  return (
    <section
      aria-label={titre}
      className={`flex flex-col rounded-[1.75rem] p-5 sm:p-7 ${sombre ? "sur-sombre bg-encre text-white" : "bg-white"} ${className}`}
    >
      <header className="flex items-center gap-3">
        <Icone className="size-6" />
        <h3 className="text-2xl font-semibold tracking-tight">{titre}</h3>
        {compte > 0 && (
          <span className="rounded-full bg-orange px-2.5 text-sm leading-6 font-semibold text-encre">
            {compte}
          </span>
        )}
        <p
          className={`ml-auto text-sm ${sombre ? "text-white/70" : "text-ardoise"}`}
        >
          Code {code}
        </p>
      </header>
      {children}
    </section>
  );
}

function Plan({ table, bons, panier, onChoisir }) {
  return (
    <div className="plan relative mt-5 rounded-md bg-faience">
      <span className="plan-cuisine absolute flex items-center justify-center rounded-full bg-brume text-xs font-semibold text-ardoise">
        Cuisine
      </span>
      {PLAN.map((t) => {
        const choisie = t.numero === table.numero;
        const partie = bons.some((b) => b.table === t.numero);
        const pris = partie ? t.sieges.length : choisie ? somme(panier) : 0;
        return (
          <div key={t.numero}>
            {t.sieges.map((s, i) => (
              <span
                key={i}
                style={{ "--x": s.x, "--y": s.y }}
                className={`siege absolute rounded-full transition-colors duration-300 ${
                  i < pris ? "bg-encre" : "bg-ardoise/20"
                }`}
              />
            ))}
            <button
              type="button"
              aria-label={`Table ${t.numero}${partie ? ", en cuisine" : ""}`}
              aria-pressed={choisie}
              onClick={() => onChoisir(t.numero)}
              style={{ "--x": t.x, "--y": t.y, "--w": t.w, "--h": t.h }}
              className={`table-plan absolute rounded-[0.55rem] text-sm font-semibold transition-colors sm:rounded-[0.8rem] sm:text-lg ${
                partie
                  ? `bg-encre text-white ${choisie ? "outline-3 outline-offset-2 outline-orange" : ""}`
                  : choisie
                    ? "bg-orange"
                    : "bg-white hover:bg-orange-pale"
              }`}
            >
              {t.numero}
            </button>
          </div>
        );
      })}
    </div>
  );
}

export function Equipes() {
  const [numero, setNumero] = useState(8);
  const [panier, setPanier] = useState({ risotto: 1 });
  const [bons, setBons] = useState(BONS);
  const [stock, setStock] = useState(STOCK);
  const table = PLAN.find((t) => t.numero === numero);
  const enCuisine = bons.some((b) => b.table === numero);
  const total = somme(panier);

  const choisir = (n) => {
    setNumero(n);
    setPanier({});
  };
  const ajouter = (id) => setPanier((p) => ({ ...p, [id]: (p[id] ?? 0) + 1 }));
  const envoyer = () => {
    setBons((b) => [
      { cle: `${numero}-${Date.now()}`, table: numero, plats: panier },
      ...b,
    ]);
    setStock((s) =>
      Object.fromEntries(
        Object.entries(s).map(([id, n]) => [id, n - (panier[id] ?? 0)]),
      ),
    );
    setPanier({});
  };

  return (
    <div className="grid gap-3 lg:grid-cols-[1.45fr_1fr]">
      <Panneau
        titre="Salle"
        code="1111"
        Icone={IconSalle}
        className="lg:row-span-2"
      >
        <Plan table={table} bons={bons} panier={panier} onChoisir={choisir} />
        <div className="mt-6 flex items-baseline justify-between gap-4">
          <p className="text-2xl font-semibold tracking-tight">
            Table {numero}
          </p>
          <p className="text-ardoise" aria-live="polite">
            {enCuisine
              ? "Commande en cuisine"
              : `${total} ${total > 1 ? "plats" : "plat"} pour ${table.sieges.length} places`}
          </p>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {PLATS.map(([id, nom]) => {
            const quantite = panier[id] ?? 0;
            const rupture = stock[id] === 0;
            return (
              <button
                key={id}
                type="button"
                disabled={
                  enCuisine ||
                  quantite >= stock[id] ||
                  total >= table.sieges.length
                }
                onClick={() => ajouter(id)}
                className={`relative flex items-center gap-2.5 rounded-md p-2.5 text-left sm:gap-3 sm:p-3 transition-colors sm:flex-col sm:items-start ${
                  quantite
                    ? "bg-orange-pale"
                    : "bg-faience enabled:hover:bg-brume"
                }`}
              >
                <PlatDessin
                  id={id}
                  className={`size-10 shrink-0 sm:size-12 transition duration-300 ${rupture || enCuisine ? "opacity-45 grayscale" : ""}`}
                />
                <span className="leading-tight">
                  <span
                    className={`block font-semibold ${rupture ? "line-through" : ""}`}
                  >
                    {nom}
                  </span>
                  <span
                    className={`text-sm ${rupture ? "font-semibold text-retard" : "text-ardoise"}`}
                  >
                    {rupture ? "En rupture" : "Ajouter"}
                  </span>
                </span>
                {quantite > 0 && (
                  <span className="absolute -top-1 -right-1 flex size-6 items-center justify-center rounded-full bg-encre text-xs sm:top-3 sm:right-3 sm:size-7 sm:text-sm font-semibold text-white">
                    {quantite}
                  </span>
                )}
              </button>
            );
          })}
        </div>
        <div className="mt-auto flex gap-2 pt-5">
          <button
            type="button"
            disabled={!total}
            onClick={envoyer}
            className="btn btn-orange flex-1"
          >
            <IconSend />
            Envoyer
          </button>
          <button
            type="button"
            disabled={!total}
            onClick={() => setPanier({})}
            className="btn px-5 enabled:bg-faience enabled:hover:bg-brume"
          >
            Effacer
          </button>
        </div>
      </Panneau>

      <Panneau
        titre="Cuisine"
        code="2222"
        compte={bons.length}
        Icone={IconFlame}
        sombre
      >
        <div
          className="mt-5 grid min-h-[15.5rem] flex-1 grid-cols-2 gap-2"
          aria-live="polite"
        >
          {bons.length === 0 && (
            <p className="col-span-2 self-center text-center text-white/70">
              Tout est servi. Envoyez une commande depuis la salle.
            </p>
          )}
          {bons.slice(0, 2).map((b) => (
            <article
              key={b.cle}
              className="arrive flex flex-col rounded-md bg-white p-4 text-encre"
            >
              <h4 className="text-xl font-semibold tracking-tight">
                Table {b.table}
              </h4>
              <ul className="mt-2 border-t border-brume pt-2">
                {Object.entries(b.plats).map(([id, n]) => (
                  <li key={id} className="flex gap-2 py-0.5">
                    <span className="w-4 font-semibold">{n}</span>
                    {NOMS[id]}
                  </li>
                ))}
              </ul>
              <button
                type="button"
                onClick={() => setBons((l) => l.filter((x) => x.cle !== b.cle))}
                className="btn mt-auto min-h-11 w-full gap-1.5 bg-pret px-3 text-base hover:brightness-95"
              >
                <IconCheck className="size-5" />
                Servir
              </button>
            </article>
          ))}
        </div>
      </Panneau>

      <Panneau titre="Stock" code="3333" Icone={IconSliders}>
        <ul className="mt-3">
          {PLATS.map(([id, nom, depart]) => {
            const rupture = stock[id] === 0;
            return (
              <li
                key={id}
                className="flex items-center gap-4 border-t border-brume py-3 first:border-t-0"
              >
                <span className="w-24 font-semibold">{nom}</span>
                <span aria-hidden="true" className="flex flex-1 gap-1">
                  {Array.from({ length: depart }, (_, i) => (
                    <span
                      key={i}
                      className={`h-2.5 max-w-8 flex-1 rounded-full transition-colors duration-500 ${i < stock[id] ? "bg-orange" : "bg-brume"}`}
                    />
                  ))}
                </span>
                {rupture ? (
                  <span className="flex items-center gap-1.5 text-sm font-semibold text-retard">
                    <IconBan className="size-4" />
                    Rupture
                  </span>
                ) : (
                  <span className="w-6 text-right text-lg font-semibold">
                    {stock[id]}
                  </span>
                )}
              </li>
            );
          })}
        </ul>
        <button
          type="button"
          onClick={() => setStock(STOCK)}
          className="mt-2 min-h-11 self-start text-sm font-semibold underline-offset-4 hover:underline"
        >
          Remettre le stock à niveau
        </button>
      </Panneau>
    </div>
  );
}
