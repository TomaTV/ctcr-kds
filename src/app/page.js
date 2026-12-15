"use client";

import { useState } from "react";
import Link from "next/link";
import { Wordmark } from "@/components/Wordmark";
import { CodePin } from "@/components/CodePin";
import {
  IconArrowRight,
  IconBan,
  IconCheck,
  IconClock,
  IconFlame,
} from "@/components/icons";

const CODES_DEMO = [
  ["Salle", "1111"],
  ["Cuisine", "2222"],
  ["Admin", "3333"],
];

const ETAPES = [
  {
    cuisine: "À lancer",
    fond: "bg-statut-bientot",
    serveur: "En cuisine",
    Icone: IconClock,
    action: "Lancer",
  },
  {
    cuisine: "En cours",
    fond: "bg-safran",
    serveur: "En cuisine",
    Icone: IconFlame,
    action: "Marquer prêt",
  },
  {
    cuisine: "Prêt",
    fond: "bg-statut-ok",
    serveur: "Plats prêts",
    Icone: IconCheck,
    action: "Marquer servi",
  },
  {
    cuisine: "Servi",
    fond: "bg-white",
    serveur: "Servi",
    Icone: IconCheck,
    action: "Recommencer",
  },
];

const BOUTON =
  "inline-flex min-h-20 items-center justify-center gap-3 rounded-md border-[3px] border-noir px-8 lp-texte-xl font-bold text-noir transition-all";
const CHIP =
  "inline-flex min-h-12 items-center gap-2 rounded-sm border-2 border-noir/30 px-3 font-bold text-noir";

export default function Accueil() {
  const [etape, setEtape] = useState(0);
  const courante = ETAPES[etape];
  const Icone = courante.Icone;

  return (
    <>
      <header className="sticky top-0 z-40 border-b-2 border-noir bg-creme">
        <div className="mx-auto flex h-20 w-full max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
          <Link href="/" aria-label="La Passe, accueil" className="rounded-sm">
            <Wordmark className="h-11 w-auto sm:h-12" />
          </Link>
          <Link
            href="/connexion"
            className="inline-flex min-h-14 items-center gap-2 rounded-md border-[3px] border-noir bg-noir px-5 text-base font-bold text-creme transition-colors hover:bg-safran hover:text-noir"
          >
            Ouvrir l’outil
            <IconArrowRight className="size-5" />
          </Link>
        </div>
      </header>

      <main className="flex-1">
        <section className="mx-auto grid w-full max-w-6xl items-start gap-10 px-5 pb-16 pt-10 sm:px-8 md:grid-cols-[1.05fr_0.95fr] lg:gap-12 lg:pb-24 lg:pt-16">
          <div>
            <p className="inline-flex items-center rounded-sm border-2 border-noir bg-safran px-3 py-1 text-xs font-bold uppercase tracking-[0.14em]">
              Écran de cuisine · KDS
            </p>
            <h1 className="mt-6 font-marque lp-texte-3xl leading-[1.02] lg:lp-texte-4xl">
              Tout arrive ensemble.
            </h1>
            <p className="mt-6 max-w-xl lp-texte-lg leading-relaxed">
              La salle envoie la commande. La cuisine voit chaque plat avec son
              heure de lancement : le plus long démarre en premier, les autres
              suivent. Toute la table est servie au même moment.
            </p>
            <div className="mt-8 flex max-w-xl flex-col gap-3">
              <Link
                href="/connexion"
                className="hidden min-h-20 items-center justify-center gap-3 rounded-md border-[3px] border-noir bg-safran px-8 lp-texte-xl font-bold text-noir shadow-[4px_4px_0_0_#121212] transition-all hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-[2px_2px_0_0_#121212] active:translate-x-1 active:translate-y-1 active:shadow-none sm:flex"
              >
                Ouvrir l’outil
                <IconArrowRight className="size-6" />
              </Link>
              <a
                href="#timing"
                className={`${BOUTON} hover:bg-noir hover:text-creme`}
              >
                Comment ça marche
              </a>
            </div>
          </div>

          <div className="rounded-lg border-2 border-noir bg-white p-5 shadow-[8px_8px_0_0_#121212] sm:p-6">
            <p className="mb-4 text-sm font-bold">
              Tapez un code pour ouvrir un poste
            </p>
            <CodePin codes={CODES_DEMO} />
          </div>
        </section>

        <section
          id="timing"
          className="mx-auto w-full max-w-6xl scroll-mt-24 px-5 py-16 sm:px-8 sm:py-24"
        >
          <h2 className="lp-texte-2xl font-extrabold leading-[1.1] tracking-tight lg:lp-texte-3xl">
            Pourquoi le risotto attend.
          </h2>
          <p className="mt-4 max-w-2xl lp-texte-lg leading-relaxed">
            La cuisine ne lance pas tout en même temps. Le plat le plus long
            démarre en premier, les autres suivent, et tout sort de la passe au
            même moment.
          </p>

          <div className="mt-10 rounded-lg border-2 border-noir bg-white p-5 sm:p-8">
            <div className="space-y-5">
              <div>
                <p className="lp-texte-base font-bold">
                  2 × Entrecôte <span className="font-normal">· 12 min</span>
                </p>
                <div className="mt-2 flex h-16 items-center justify-between rounded-md border-[3px] border-noir bg-safran px-4 font-bold tabular-nums">
                  <span>19:02</span>
                  <span>19:14</span>
                </div>
              </div>
              <div>
                <p className="lp-texte-base font-bold">
                  1 × Risotto <span className="font-normal">· 8 min</span>
                </p>
                <div className="mt-2 grid grid-cols-3">
                  <div className="col-span-2 flex h-16 items-center justify-between rounded-md border-[3px] border-noir bg-noir px-4 font-bold tabular-nums text-creme">
                    <span>19:06</span>
                    <span>19:14</span>
                  </div>
                </div>
              </div>
            </div>
            <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t-2 border-noir pt-4 text-sm font-bold">
              <span>19:02 · la salle envoie la commande</span>
              <span>19:14 · les trois assiettes sortent ensemble</span>
            </div>
          </div>

          <p className="mt-4 max-w-2xl text-sm leading-relaxed">
            Règle : heure de service = maintenant + le temps de préparation le
            plus long. Chaque plat démarre à cette heure moins son propre temps.
          </p>
        </section>

        <section
          id="direct"
          className="sur-noir scroll-mt-20 border-y-2 border-noir bg-noir text-creme"
        >
          <div className="mx-auto w-full max-w-6xl px-5 py-16 sm:px-8 sm:py-24">
            <h2 className="lp-texte-2xl font-extrabold leading-[1.1] tracking-tight lg:lp-texte-3xl">
              La cuisine et la salle, en direct.
            </h2>
            <p className="mt-4 max-w-2xl lp-texte-lg leading-relaxed text-creme">
              Avancez le statut du ticket : la carte du serveur suit au même
              instant. Essayez.
            </p>

            <div className="mt-10 grid gap-6 lg:grid-cols-2">
              <div className="overflow-hidden rounded-lg border-2 border-creme">
                <div className="flex items-center justify-between gap-4 bg-safran px-5 py-4 text-noir">
                  <span className="flex items-center gap-2 font-marque lp-texte-xl leading-none">
                    <IconFlame className="size-6" />
                    Table 12
                    <span
                      aria-hidden="true"
                      className="mx-1 inline-block size-2 rounded-full bg-noir align-middle"
                    />
                    Chaud
                  </span>
                  <span className="font-bold tabular-nums">19:14</span>
                </div>
                <div className="space-y-3 bg-creme p-5 text-noir">
                  <p className="flex justify-between gap-4 lp-texte-lg font-medium">
                    <span>
                      <strong className="tabular-nums">2 ×</strong> Entrecôte
                    </span>
                    <span className="font-bold tabular-nums">12 min</span>
                  </p>
                  <p className="flex justify-between gap-4 lp-texte-lg font-medium">
                    <span>
                      <strong className="tabular-nums">1 ×</strong> Risotto
                    </span>
                    <span className="font-bold tabular-nums">8 min</span>
                  </p>
                  <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                    <span className={`${CHIP} ${courante.fond}`}>
                      <Icone className="size-5" />
                      {courante.cuisine}
                    </span>
                    <button
                      type="button"
                      onClick={() => setEtape((e) => (e + 1) % ETAPES.length)}
                      className="inline-flex min-h-20 items-center justify-center rounded-md border-[3px] border-noir bg-safran px-6 lp-texte-xl font-bold text-noir shadow-[4px_4px_0_0_#121212] transition-all hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-[2px_2px_0_0_#121212] active:translate-x-1 active:translate-y-1 active:shadow-none"
                    >
                      {courante.action}
                    </button>
                  </div>
                </div>
              </div>

              <div className="rounded-lg border-2 border-creme p-5 sm:p-6">
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-safran">
                  Appli serveur
                </p>
                <p className="mt-2 font-marque lp-texte-3xl leading-none">
                  Table 12
                </p>
                <p className="mt-2 text-creme">2 × Entrecôte · 1 × Risotto</p>
                <div className="mt-5 flex flex-wrap gap-2">
                  <span className={`${CHIP} ${courante.fond}`}>
                    <Icone className="size-5" />
                    {courante.serveur}
                  </span>
                  <span className="inline-flex min-h-12 items-center gap-2 rounded-sm border-2 border-creme/45 px-3 font-bold text-creme">
                    <IconBan className="size-5" />
                    Risotto épuisé
                  </span>
                </div>
                <p className="mt-5 text-sm leading-relaxed text-creme">
                  Le stock descend à l’envoi. Un plat épuisé est bloqué côté
                  salle, sans appel.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section
          id="format"
          className="mx-auto w-full max-w-6xl scroll-mt-24 px-5 py-16 sm:px-8 sm:py-24"
        >
          <h2 className="lp-texte-2xl font-extrabold leading-[1.1] tracking-tight lg:lp-texte-3xl">
            Lisible en plein coup de feu.
          </h2>
          <div className="mt-10 grid gap-8 sm:grid-cols-3">
            <div>
              <p className="lp-texte-3xl font-extrabold leading-none tabular-nums">
                64 px
              </p>
              <p className="mt-3 leading-relaxed">
                de haut au minimum pour chaque touche. Les actions principales
                montent à 80.
              </p>
            </div>
            <div>
              <p className="lp-texte-3xl font-extrabold leading-none">AAA</p>
              <p className="mt-3 leading-relaxed">
                de contraste sur tous les textes. Lisible à deux mètres du
                passe.
              </p>
            </div>
            <div>
              <p className="lp-texte-3xl font-extrabold leading-none">
                Icône + mot
              </p>
              <p className="mt-3 leading-relaxed">
                à chaque statut. La couleur ne porte jamais le message seule.
              </p>
            </div>
          </div>
        </section>

        <section className="mx-auto w-full max-w-6xl px-5 pb-16 sm:px-8 sm:pb-24">
          <div className="sur-noir rounded-lg border-2 border-noir bg-noir px-6 py-12 text-creme sm:px-12 sm:py-16">
            <h2 className="font-marque lp-texte-3xl leading-[1.05]">
              Ouvrez votre poste.
            </h2>
            <p className="mt-4 lp-texte-lg text-creme">
              Salle 1111 · Cuisine 2222 · Admin 3333
            </p>
            <Link
              href="/connexion"
              className="mt-8 inline-flex min-h-20 items-center gap-3 rounded-md border-[3px] border-safran bg-safran px-8 lp-texte-xl font-bold text-noir transition-colors hover:border-creme hover:bg-creme"
            >
              Ouvrir l’outil
              <IconArrowRight className="size-6" />
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t-2 border-noir">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-start justify-between gap-4 px-5 py-8 sm:flex-row sm:items-center sm:px-8">
          <Wordmark className="h-12 w-auto" />
          <p className="text-sm">
            Projet CTCR · IIM Digital School · 2026-2027
          </p>
          <Link
            href="/connexion"
            className="text-sm font-bold underline-offset-4 hover:underline hover:decoration-safran hover:decoration-2"
          >
            Connexion
          </Link>
        </div>
      </footer>
    </>
  );
}
