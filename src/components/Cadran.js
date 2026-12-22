"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { PlatDessin } from "@/components/PlatDessin";
import { IconCheck } from "@/components/icons";
import { trouver } from "@/lib/maquette";
import { planifier } from "@/lib/service";

gsap.registerPlugin(useGSAP);

const CHOIX = [
  ["risotto", "Risotto"],
  ["margherita", "Margherita"],
  ["cesar", "César"],
  ["burrata", "Burrata"],
].map(([id, court]) => ({ ...trouver(id), court }));

const RAYONS = [246, 202, 158, 114];
const MOYEU = 74;
const PART = MOYEU * 0.767;
const REPOS = 7.5; // un quart de tour : le cadran au repos est le logo
const ENVOI = 10; // la table 8 commande à 19:10
const TOUR = 30; // un tour de cadran = 30 minutes
const heure = (min) => `19:${String(Math.floor(min)).padStart(2, "0")}`;
const point = (rayon, reste) => {
  const a = (-reste / TOUR) * Math.PI * 2;
  return [
    (300 + Math.sin(a) * rayon).toFixed(2),
    (300 - Math.cos(a) * rayon).toFixed(2),
  ];
};
const arc = (rayon, de, a) => {
  if (de - a < 0.02) return "";
  const [x1, y1] = point(rayon, de);
  const [x2, y2] = point(rayon, a);
  return `M${x1} ${y1}A${rayon} ${rayon} 0 ${(de - a) / TOUR > 0.5 ? 1 : 0} 1 ${x2} ${y2}`;
};
const part = (reste) => {
  const [x, y] = point(PART, reste);
  return `M300 300V${300 - PART}A${PART} ${PART} 0 ${reste / TOUR > 0.5 ? 1 : 0} 0 ${x} ${y}Z`;
};

const DEPART = ["risotto", "margherita", "cesar"];
const complet = (l) => ({
  ...l,
  anneau: CHOIX.findIndex((p) => p.id === l.id),
});
const nouveau = (ids) => {
  const { service, lignes } = planifier(
    CHOIX.filter((p) => ids.includes(p.id)),
    ENVOI,
  );
  return { service, lignes: lignes.map(complet), neuf: true };
};

// Replanifie à la minute `m` : ce qui est lancé reste lancé, le reste se recale
// sur l'arrivée, repoussée seulement si le nouveau plat l'exige.
function inserer(lignes, id, m) {
  const lances = lignes.filter((l) => l.depart <= m);
  const attente = lignes.filter((l) => l.depart > m);
  if (id) attente.push(CHOIX.find((p) => p.id === id));
  const service = Math.max(
    m,
    ...lances.map((l) => l.depart + l.prep),
    ...attente.map((l) => m + l.prep),
  );
  if (service >= 60) return null;
  const recales = attente.map((l) =>
    complet({ ...l, depart: service - l.prep }),
  );
  return {
    service,
    lignes: [...lances, ...recales].sort((a, b) => a.anneau - b.anneau),
  };
}

export function Cadran({ actif, className = "", ref }) {
  const section = ref;
  const [{ service, lignes, neuf }, setPlan] = useState(() => nouveau(DEPART));
  // Le temps vit hors de React : changer la commande ne le remet pas à zéro.
  const temps = useRef({ m: service - REPOS, service, pause: 0 });
  const [phase, setPhase] = useState("");
  const plan = useRef(null);
  const placer = useRef(null);

  const basculer = (id) => {
    const { m } = temps.current;
    const present = lignes.some((l) => l.id === id);
    if (present && lignes.length === 1) return;
    const garde = lignes.filter((l) => l.id !== id);
    const ids = present
      ? garde.map((l) => l.id)
      : [...garde, { id }].map((l) => l.id);
    setPlan(
      inserer(present ? garde : lignes, present ? null : id, m) ?? nouveau(ids),
    );
  };

  useGSAP(
    () => {
      const q = gsap.utils.selector(section);
      const [horloge] = q(".horloge");
      const [quartier] = q(".quartier");
      const [aiguille] = q(".aiguille");

      placer.current = () => {
        const { m, service: fin } = temps.current;
        const reste = Math.max(0, fin - m);
        horloge.textContent = heure(m + 0.001);
        quartier.setAttribute("d", part(reste));
        aiguille.setAttribute(
          "transform",
          `rotate(${(-reste / TOUR) * 360} 300 300)`,
        );
        setPhase(
          reste < 0.01
            ? "pret"
            : plan.current.lignes
                .filter((l) => m >= l.depart - 0.01)
                .map((l) => l.id)
                .join(),
        );
        for (const l of plan.current.lignes) {
          const rayon = RAYONS[l.anneau];
          const total = Math.min(fin - l.depart, TOUR - 0.8);
          const avance = Math.min(total, reste);
          const [x, y] = point(rayon, avance);
          const [assiette] = q(`.assiette[data-id=${l.id}]`);
          assiette.style.left = `${x / 6}%`;
          assiette.style.top = `${y / 6}%`;
          q(`.prevu[data-id=${l.id}]`)[0].setAttribute(
            "d",
            arc(rayon, total, 0),
          );
          q(`.parcouru[data-id=${l.id}]`)[0].setAttribute(
            "d",
            arc(rayon, total, avance),
          );
        }
      };
    },
    { scope: section },
  );

  useEffect(() => {
    plan.current = { service, lignes };
    const t = temps.current;
    const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (calme) t.m = service;
    else if (!t.marche) {
      placer.current();
      return;
    } else if (neuf) {
      t.pause = 0;
      const retour = gsap.to(t, {
        m: ENVOI,
        service,
        duration: 0.9,
        ease: "power3.inOut",
        onStart: () => (t.gel = true),
        onUpdate: placer.current,
        onComplete: () => (t.gel = false),
      });
      placer.current();
      return () => {
        retour.kill();
        t.gel = false;
      };
    } else if (service > t.m + 0.01) t.pause = 0;
    const glisse = gsap.to(t, {
      service,
      duration: calme ? 0 : 0.6,
      ease: "power2.inOut",
      onUpdate: placer.current,
    });
    placer.current();
    return () => glisse.kill();
  }, [service, lignes, neuf]);

  // En service : on rembobine depuis le logo, puis le temps tourne en boucle.
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = temps.current;
    t.marche = actif;
    if (!actif) {
      t.pause = 0;
      t.m = t.service - REPOS;
      placer.current();
      return;
    }
    const avancer = (_, delta) => {
      if (t.gel) return;
      if (t.pause > 0) {
        t.pause -= delta;
        if (t.pause <= 0) setPlan((p) => nouveau(p.lignes.map((l) => l.id)));
        return;
      }
      t.m = Math.min(t.m + Math.min(delta, 60) / 300, t.service);
      placer.current();
      if (t.m >= t.service - 0.001) t.pause = 2600;
    };
    const rembobine = gsap.to(t, {
      m: ENVOI,
      duration: 1.1,
      ease: "power3.inOut",
      onUpdate: placer.current,
      onComplete: () => gsap.ticker.add(avancer),
    });
    return () => {
      rembobine.kill();
      gsap.ticker.remove(avancer);
    };
  }, [actif]);

  const etat = (l) => {
    if (phase === "pret") return "Prêt";
    return phase.split(",").includes(l.id) ? "En cuisson" : "En attente";
  };

  return (
    <div
      ref={section}
      className={`sur-sombre bg-encre text-white ${className}`}
    >
      <div className="mx-auto flex h-full max-w-[80rem] flex-col items-center gap-5 px-5 pt-22 pb-6 lg:grid lg:grid-cols-[1fr_auto] lg:gap-14 lg:px-10 lg:pt-20 lg:pb-8">
        <div className="contents lg:block">
          <h2 className="entre w-full text-[2rem] leading-[1.02] font-semibold tracking-tight sm:text-5xl lg:text-5xl">
            Chacun son départ,
            <br />
            <span className="text-orange">une seule arrivée.</span>
          </h2>
          <ul className="entre order-last mt-auto grid w-full grid-cols-2 gap-2 lg:mt-10 lg:max-w-[30rem] lg:grid-cols-1 lg:gap-0">
            {CHOIX.map((p) => {
              const ligne = lignes.find((l) => l.id === p.id);
              return (
                <li key={p.id} className="lg:border-t lg:border-white/15">
                  <button
                    type="button"
                    aria-pressed={Boolean(ligne)}
                    onClick={() => basculer(p.id)}
                    className="group flex w-full items-center gap-2 rounded-md bg-white/7 p-2 text-left lg:gap-5 lg:rounded-none lg:bg-transparent lg:px-0 lg:py-3.5"
                  >
                    <PlatDessin
                      id={p.id}
                      className={`size-9 shrink-0 transition duration-300 lg:size-14 ${ligne ? "" : "opacity-40 grayscale"}`}
                    />
                    <span className="min-w-0 flex-1 leading-tight">
                      <span className="block truncate text-[0.95rem] font-semibold lg:text-xl">
                        {p.court}
                      </span>
                      <span
                        className={`text-[0.8rem] lg:text-base ${ligne && etat(ligne) !== "En attente" ? "text-orange" : "text-white/65"}`}
                      >
                        {ligne ? etat(ligne) : `${p.prep} min`}
                      </span>
                    </span>
                    {ligne && (
                      <span className="hidden text-right leading-tight lg:block">
                        <span className="block text-sm text-white/65">
                          Départ
                        </span>
                        <span className="text-xl font-semibold">
                          {heure(ligne.depart)}
                        </span>
                      </span>
                    )}
                    <span
                      aria-hidden="true"
                      className={`flex size-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors lg:size-9 ${
                        ligne
                          ? "border-white bg-white text-encre"
                          : "border-white/45 group-hover:border-white"
                      }`}
                    >
                      {ligne ? (
                        <IconCheck className="size-3 lg:size-5" />
                      ) : (
                        <svg viewBox="0 0 16 16" className="size-2.5 lg:size-4">
                          <path
                            d="M8 2v12M2 8h12"
                            stroke="currentColor"
                            strokeWidth="2.2"
                            strokeLinecap="round"
                          />
                        </svg>
                      )}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="cadran relative my-auto aspect-square w-[min(88vw,43svh)] lg:w-[min(42rem,78svh,48vw)]">
          <svg viewBox="0 0 600 600" className="size-full" aria-hidden="true">
            <circle
              className="anneau"
              cx="300"
              cy="300"
              r="299"
              fill="#1f1f21"
            />
            <g className="anneau">
              {Array.from({ length: TOUR }, (_, i) =>
                i % 5 ? (
                  <circle
                    key={i}
                    cx="300"
                    cy="20"
                    r="1.8"
                    fill="#fff"
                    fillOpacity="0.4"
                    transform={`rotate(${i * 12} 300 300)`}
                  />
                ) : (
                  <text
                    key={i}
                    x={point(280, i)[0]}
                    y={point(280, i)[1]}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill="#fff"
                    fillOpacity={i ? 0.65 : 1}
                    fontSize="17"
                    fontWeight="600"
                  >
                    {i || "0"}
                  </text>
                ),
              )}
            </g>
            {RAYONS.map((r) => (
              <circle
                key={r}
                className="anneau"
                cx="300"
                cy="300"
                r={r}
                fill="none"
                stroke="#fff"
                strokeOpacity="0.13"
                strokeWidth="1.5"
              />
            ))}
            {lignes.map((l) => (
              <g
                key={l.id}
                className="anneau"
                fill="none"
                strokeWidth="12"
                strokeLinecap="round"
              >
                <path
                  data-id={l.id}
                  className="prevu"
                  stroke="#fff"
                  strokeOpacity="0.2"
                />
                <path data-id={l.id} className="parcouru" stroke="#ff8a1f" />
              </g>
            ))}
            <line
              className="aiguille"
              x1="300"
              x2="300"
              y1="38"
              y2={300 - MOYEU}
              stroke="#fff"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <circle
              className="moyeu"
              cx="300"
              cy="300"
              r={MOYEU}
              fill="#ff8a1f"
            />
            <path className="quartier" fill="#fff" />
          </svg>
          {lignes.map((l) => (
            <span
              key={l.id}
              data-id={l.id}
              className="assiette absolute w-[9%] -translate-1/2"
              style={{ left: "50%", top: `${(300 - RAYONS[l.anneau]) / 6}%` }}
            >
              <PlatDessin
                id={l.id}
                className="h-auto w-full rounded-full shadow-[0_0_0_3px_#1f1f21]"
              />
            </span>
          ))}
          <p
            aria-hidden="true"
            className="horloge absolute top-1/2 left-1/2 -translate-1/2 text-[clamp(1.1rem,3.4svh,2.1rem)] font-bold tracking-tight text-encre"
          >
            {heure(service)}
          </p>
          <p className="sr-only">
            Service à {heure(service)}.{" "}
            {lignes
              .map((l) => `${l.court} lancé à ${heure(l.depart)}`)
              .join(", ")}
            .
          </p>
        </div>
      </div>
    </div>
  );
}
