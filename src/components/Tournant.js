"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { Cadran } from "@/components/Cadran";
import { FILM } from "@/lib/film";
import { creerLecteur } from "@/lib/lecteur";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const ETAPES = [
  [
    "Salle",
    "La salle envoie.",
    "Table 8 commande trois plats. Un appui, et le ticket s’envole.",
  ],
  [
    "Stock",
    "Le stock baisse.",
    "Chaque portion vendue se retire toute seule. Plus de burrata ? Elle se bloque en salle.",
  ],
  [
    "Cuisine",
    "La cuisine lance.",
    "Le risotto d’abord, la pizza dix minutes après, la salade en dernier.",
  ],
  [
    "Table",
    "Tout arrive ensemble.",
    "Trois plats, trois cuissons, une seule arrivée. Et le plateau repart.",
  ],
];

// Instants du film où le texte passe à l'étape suivante.
const BASCULES = [0, 2.6, 5, 7.9, 9.7];
const FIN = 11.3; // le plateau vu de dessus
const POSE = 1.1; // il rejoint le centre du cadran
const OUVERTURE = 1.3; // le cadran s'ouvre autour de lui
const REPOS = 1.2;

export function Tournant() {
  const section = useRef(null);
  const toile = useRef(null);
  const cadran = useRef(null);
  const [etape, setEtape] = useState(0);
  const [enService, setEnService] = useState(false);

  useGSAP(
    () => {
      const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
      // `avance` : part des images jouées, de 0 à 1. Les images sont rendues à pas
      // visuel constant, le défilement les parcourt donc régulièrement.
      const etat = { avance: calme ? 0.02 : 0, pose: 0, ouvre: 0 };
      const ctx = toile.current.getContext("2d", { alpha: false });
      const melange = gsap.utils.interpolate;
      let format = null;
      let lecteur = null;
      let montage = 0;
      let proche = false;
      let sale = true;
      let cible = null;

      const cadrer = () => {
        const { width: L, height: H } = toile.current;
        const cadre = toile.current.getBoundingClientRect();
        const moyeu = cadran.current
          .querySelector(".moyeu")
          .getBoundingClientRect();
        const z = L / cadre.width;
        cible = {
          L,
          H,
          z,
          x: (moyeu.x + moyeu.width / 2 - cadre.x) * z,
          y: (moyeu.y + moyeu.height / 2 - cadre.y) * z,
          d: moyeu.width * z,
        };
      };

      const peindre = () => {
        const vue = lecteur?.image();
        if (!vue || !cible) return; // on garde la dernière image à l'écran
        const { largeur, hauteur, disque } = FILM[format];
        const { L, H } = cible;
        ctx.fillRect(0, 0, L, H);
        const couvre = Math.max(L / largeur, H / hauteur);
        // Paysage : on rogne à droite, jamais sous le texte.
        const gauche = format === "paysage" ? 0 : (L - largeur * couvre) / 2;
        const haut = (H - hauteur * couvre) / 2;
        const p = etat.pose;
        const echelle = couvre * Math.pow(cible.d / disque.d / couvre, p);
        const x = melange(gauche + disque.x * couvre, cible.x, p);
        const y = melange(haut + disque.y * couvre, cible.y, p);
        ctx.imageSmoothingQuality = "high";
        // L'assiette roule d'un quart de tour vers le centre du cadran.
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate((-Math.PI / 2) * p);
        ctx.scale(echelle, echelle);
        ctx.drawImage(vue.image, -disque.x, -disque.y, largeur, hauteur);
        ctx.restore();
      };

      const boucle = () => {
        if (!sale) return;
        sale = false;
        peindre();
      };

      const image = () => {
        const { temps } = FILM[format ?? "paysage"];
        return Math.round(etat.avance * (temps.length - 1));
      };

      const jouer = () => {
        lecteur?.demander(image());
        sale = true;
      };

      const monter = async () => {
        const { clientWidth, clientHeight } = toile.current;
        const voulu = clientWidth / clientHeight < 0.9 ? "portrait" : "paysage";
        if (!proche || format === voulu) return;
        format = voulu;
        lecteur?.detruire();
        lecteur = null;
        const tour = ++montage;
        const nouveau = await creerLecteur({
          film: FILM[voulu],
          chemin: `/film/${voulu}`,
          surImage: () => (sale = true),
        });
        if (tour !== montage) return nouveau.detruire();
        lecteur = nouveau;
        jouer();
      };

      const mesurer = () => {
        const { clientWidth, clientHeight } = toile.current;
        // Inutile de dessiner plus fin que le film.
        const large = clientWidth / clientHeight < 0.9 ? "portrait" : "paysage";
        const dpr = Math.min(
          devicePixelRatio,
          2,
          Math.max(1, FILM[large].largeur / clientWidth),
        );
        toile.current.width = Math.round(clientWidth * dpr);
        toile.current.height = Math.round(clientHeight * dpr);
        ctx.fillStyle = "#fff";
        ctx.fillRect(0, 0, toile.current.width, toile.current.height);
        cadrer();
        ouvrir();
        sale = true;
        monter();
      };

      const ouvrir = () => {
        if (calme) return;
        const { L, H, x, y, d, z } = cible;
        const loin = Math.hypot(Math.max(x, L - x), Math.max(y, H - y));
        const r = etat.pose < 1 ? 0 : melange(d / 2, loin, etat.ouvre);
        cadran.current.style.clipPath = `circle(${r / z}px at ${x / z}px ${y / z}px)`;
      };

      const taille = new ResizeObserver(mesurer);
      taille.observe(toile.current);
      const vue = new IntersectionObserver(
        ([e]) => {
          if (!e.isIntersecting) return;
          proche = true;
          monter();
          vue.disconnect();
        },
        { rootMargin: "150% 0px" },
      );
      vue.observe(toile.current);
      gsap.ticker.add(boucle);
      mesurer();

      if (!calme) {
        const jauges = gsap.utils.toArray(".jauge", section.current);
        const film = gsap.timeline({
          defaults: { ease: "none" },
          onUpdate() {
            const t = this.time();
            // Instant du film affiché, pour caler les textes sur l'image.
            const vu =
              t < FIN
                ? FILM[format ?? "paysage"].temps[image()]
                : Math.max(t, FIN);
            jouer();
            ouvrir();
            BASCULES.slice(0, 4).forEach((b, i) =>
              gsap.set(jauges[i], {
                scaleX: gsap.utils.clamp(
                  0,
                  1,
                  (vu - b) / (BASCULES[i + 1] - b),
                ),
              }),
            );
            setEtape(BASCULES.findLastIndex((b) => vu >= b));
            setEnService(t >= FIN + POSE + OUVERTURE);
          },
          scrollTrigger: {
            trigger: section.current,
            start: "top top",
            end: "bottom bottom",
            scrub: 0.8,
          },
        });
        film
          .to(etat, { avance: 1, duration: FIN })
          .to(etat, { pose: 1, duration: POSE, ease: "power2.inOut" })
          .to(etat, { ouvre: 1, duration: OUVERTURE, ease: "power2.in" })
          .from(
            cadran.current.querySelectorAll(".anneau"),
            {
              scale: 0.3,
              opacity: 0,
              transformOrigin: "50% 50%",
              svgOrigin: "300 300",
              duration: 0.7,
              stagger: 0.05,
              ease: "power2.out",
            },
            FIN + POSE + 0.1,
          )
          .from(
            cadran.current.querySelectorAll(".aiguille, .assiette, .horloge"),
            { opacity: 0, duration: 0.4 },
            FIN + POSE + 0.8,
          )
          .from(
            cadran.current.querySelectorAll(".entre"),
            { opacity: 0, y: 40, duration: 0.6, stagger: 0.12 },
            FIN + POSE + 0.7,
          )
          .to({}, { duration: REPOS });
      }

      return () => {
        montage++;
        lecteur?.detruire();
        gsap.ticker.remove(boucle);
        taille.disconnect();
        vue.disconnect();
      };
    },
    { scope: section },
  );

  return (
    <section
      ref={section}
      id="service"
      className="relative bg-white motion-safe:h-[760svh]"
    >
      <div className="motion-safe:sticky motion-safe:top-0 motion-safe:h-svh motion-safe:min-h-[38rem] motion-safe:overflow-hidden">
        <canvas
          ref={toile}
          aria-hidden="true"
          className="h-[70svh] w-full motion-safe:absolute motion-safe:inset-0 motion-safe:h-full motion-reduce:lg:absolute motion-reduce:lg:top-0 motion-reduce:lg:h-svh"
        />
        <div className="relative mx-auto flex h-full max-w-[88rem] flex-col px-5 pt-24 pb-10 sm:px-10 lg:justify-center lg:pt-16">
          <div className="grid gap-12 lg:w-[26rem] motion-safe:gap-0">
            {ETAPES.map(([nom, titre, texte], i) => (
              <div
                key={nom}
                className={`motion-safe:col-start-1 motion-safe:row-start-1 motion-safe:transition-[opacity,translate] motion-safe:duration-500 motion-safe:ease-out ${
                  etape === i
                    ? ""
                    : `motion-safe:opacity-0 motion-safe:duration-200 ${i < etape ? "motion-safe:-translate-y-8" : "motion-safe:translate-y-8"}`
                }`}
              >
                <h2 className="text-[2.1rem] leading-none font-semibold tracking-tight sm:text-7xl">
                  {titre}
                </h2>
                <p className="mt-4 max-w-md text-lg leading-relaxed text-ardoise sm:mt-6 sm:text-xl lg:max-w-[19rem]">
                  {texte}
                </p>
              </div>
            ))}
          </div>
          <ol
            aria-hidden="true"
            className={`mt-auto flex gap-3 transition-opacity duration-300 motion-reduce:hidden lg:mt-10 lg:flex-col lg:gap-4 ${etape > 3 ? "opacity-0" : ""}`}
          >
            {ETAPES.map(([nom], i) => (
              <li
                key={nom}
                className={`flex flex-1 flex-col gap-2 text-sm font-semibold transition-colors duration-300 lg:flex-row lg:items-center lg:gap-3 lg:text-lg ${
                  etape === i ? "text-encre" : "text-ardoise"
                }`}
              >
                <span className="h-1 overflow-hidden rounded-full bg-brume lg:w-12">
                  <span className="jauge block h-full origin-left scale-x-0 bg-orange" />
                </span>
                {nom}
              </li>
            ))}
          </ol>
        </div>
        <Cadran
          ref={cadran}
          actif={enService}
          className="motion-safe:absolute motion-safe:inset-0 motion-safe:[clip-path:circle(0)] motion-reduce:relative motion-reduce:lg:min-h-svh"
        />
      </div>
      <span id="cadran" className="absolute bottom-0 h-svh" />
    </section>
  );
}
