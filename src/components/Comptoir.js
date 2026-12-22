"use client";

import { useEffect, useRef, useState } from "react";
import { PlatDessin } from "@/components/PlatDessin";
import { IconCheck } from "@/components/icons";

// Les bons défilent comme sur la passe : une minute de service par seconde.
const MINUTE = 1100;
const TABLES = [4, 8, 2, 11, 7, 12];
const PLATS = {
  risotto: ["Risotto", 22],
  margherita: ["Margherita", 12],
  cesar: ["Salade César", 8],
  burrata: ["Burrata", 5],
};
const COMMANDES = [
  ["margherita", "cesar", "burrata"],
  ["risotto", "margherita", "cesar"],
  ["risotto", "burrata", "cesar"],
  ["risotto", "margherita", "burrata"],
];
const PREMIER = 5;
const ECART = 8;
const bon = (i) => ({
  i,
  table: TABLES[i % TABLES.length],
  service: PREMIER + i * ECART,
  plats: COMMANDES[i % COMMANDES.length],
});

function Etat({ reste, prep }) {
  if (reste <= 0)
    return (
      <span className="flex items-center gap-1.5 font-semibold">
        <IconCheck className="size-4" />
        Prêt
      </span>
    );
  if (reste <= prep)
    return (
      <span className="flex items-center gap-2 font-semibold">
        <span className="size-2 rounded-full bg-orange" />
        En cuisson
      </span>
    );
  return <span className="text-ardoise">dans {reste - prep} min</span>;
}

export function Comptoir() {
  const cadre = useRef(null);
  const [minute, setMinute] = useState(0);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let horloge;
    const vue = new IntersectionObserver(([e]) => {
      clearInterval(horloge);
      if (e.isIntersecting)
        horloge = setInterval(() => setMinute((m) => m + 1), MINUTE);
    });
    vue.observe(cadre.current);
    return () => {
      clearInterval(horloge);
      vue.disconnect();
    };
  }, []);

  // Un bon reste deux minutes à l'état prêt, puis quitte la passe.
  const premier = Math.max(0, Math.ceil((minute - PREMIER - 1) / ECART));
  const visibles = [-1, 0, 1, 2, 3]
    .map((d) => premier + d)
    .filter((i) => i >= 0)
    .map(bon);

  return (
    <div
      ref={cadre}
      aria-hidden="true"
      className="comptoir relative mx-auto h-[20.5rem] w-full max-w-[70rem] text-left"
    >
      {visibles.map(({ i, table, service, plats }) => {
        const reste = service - minute;
        const pret = reste <= 0;
        const rang = i - premier;
        return (
          <article
            key={i}
            style={{ "--rang": rang }}
            className={`bon absolute top-0 left-0 flex h-full flex-col overflow-hidden rounded-lg p-6 transition-[translate,opacity,background-color] duration-700 ease-[cubic-bezier(0.65,0,0.2,1)] ${
              rang < 0 || rang > 2 ? "opacity-0" : ""
            } ${pret ? "bg-pret" : "bg-white"}`}
          >
            <header className="flex items-baseline justify-between">
              <h3 className="text-3xl font-semibold tracking-tight">
                Table {table}
              </h3>
              <p className="text-lg font-semibold">
                {pret ? "Service" : `${reste} min`}
              </p>
            </header>
            <div
              className={`mt-4 h-1.5 overflow-hidden rounded-full ${pret ? "bg-encre/15" : "bg-brume"}`}
            >
              <div
                className={`h-full origin-left rounded-full transition-transform ease-linear ${pret ? "bg-encre" : "bg-orange"}`}
                style={{
                  transitionDuration: `${MINUTE}ms`,
                  transform: `scaleX(${Math.min(1, Math.max(0, 1 - reste / 22))})`,
                }}
              />
            </div>
            <ul className="mt-auto">
              {plats.map((id) => (
                <li
                  key={id}
                  className={`flex h-[4.1rem] items-center gap-3.5 border-t text-base ${pret ? "border-encre/15" : "border-brume first:border-transparent"}`}
                >
                  <PlatDessin
                    id={id}
                    className="size-11 rounded-full shadow-[0_0_0_1px_rgb(20_20_20/0.08)]"
                  />
                  <span className="flex-1 text-lg font-semibold">
                    {PLATS[id][0]}
                  </span>
                  <Etat reste={reste} prep={PLATS[id][1]} />
                </li>
              ))}
            </ul>
          </article>
        );
      })}
    </div>
  );
}
