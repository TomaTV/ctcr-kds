import Link from "next/link";
import { Comptoir } from "@/components/Comptoir";
import { Entete } from "@/components/Entete";
import { Equipes } from "@/components/Equipes";
import { Minuteur } from "@/components/Minuteur";
import { Tournant } from "@/components/Tournant";
import { Wordmark } from "@/components/Wordmark";
import { IconArrowRight } from "@/components/icons";

function Action({ href, children }) {
  return (
    <Link href={href} className="btn btn-encre pr-2">
      {children}
      <span className="flex size-10 items-center justify-center rounded-full bg-orange text-encre">
        <IconArrowRight />
      </span>
    </Link>
  );
}

export default function Accueil() {
  return (
    <div className="overflow-x-clip bg-white">
      <Entete />

      <main>
        <section className="-mt-[3.75rem] px-3 pt-3">
          <div className="flex min-h-[calc(100svh-1.5rem)] flex-col overflow-hidden rounded-[2rem] bg-orange pt-28 pb-6 text-center sm:pt-32 lg:pb-10">
            <div className="px-5">
              <h1 className="mx-auto max-w-4xl text-[2.9rem] leading-[0.98] font-semibold tracking-tight sm:text-7xl lg:text-[5.25rem]">
                Toute la table servie en même temps.
              </h1>
              <p className="mx-auto mt-5 max-w-xl text-lg leading-relaxed font-medium text-balance sm:text-xl">
                La salle envoie, la cuisine sait quoi lancer et à quelle minute.
              </p>
              <div className="mt-7 flex flex-wrap items-center justify-center gap-2">
                <Action href="/maquettes/cuisine">Essayer la démo</Action>
                <a href="#service" className="btn hover:bg-orange-fonce">
                  Voir le service
                </a>
              </div>
            </div>
            <div className="mt-auto px-5 pt-10">
              <Comptoir />
            </div>
          </div>
        </section>

        <Tournant />

        <section
          id="ecrans"
          className="scroll-mt-4 bg-faience px-3 py-20 sm:py-28"
        >
          <div className="mx-auto max-w-[80rem]">
            <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-5 px-2">
              <h2 className="max-w-3xl text-[2.6rem] leading-none font-semibold tracking-tight sm:text-6xl">
                Un écran par équipe, le même service.
              </h2>
              <p className="max-w-xs text-lg leading-relaxed text-ardoise">
                Envoyez une commande depuis la salle : la cuisine et le stock
                suivent.
              </p>
            </div>
            <div className="mt-10 sm:mt-14">
              <Equipes />
            </div>
          </div>
        </section>
        <div className="h-3" />

        <section className="mx-3 rounded-[2rem] bg-orange px-6 py-16 sm:px-14 sm:py-20">
          <div className="mx-auto grid max-w-[80rem] items-center gap-12 lg:grid-cols-[1fr_auto]">
            <div>
              <h2 className="max-w-3xl text-[2.6rem] leading-none font-semibold tracking-tight sm:text-7xl">
                Votre prochain service commence ici.
              </h2>
              <div className="mt-10">
                <Action href="/connexion">Ouvrir la démo</Action>
                <p className="mt-4 text-sm font-medium">
                  Salle 1111, cuisine 2222, admin 3333
                </p>
              </div>
            </div>
            <Minuteur />
          </div>
        </section>
      </main>

      <footer className="mx-auto flex max-w-[86rem] flex-wrap items-center justify-between gap-x-10 gap-y-6 px-8 py-12 text-sm text-ardoise sm:px-14">
        <Wordmark className="h-8 w-auto" />
        <nav
          aria-label="Pied de page"
          className="flex flex-wrap gap-x-7 gap-y-3 font-medium text-encre"
        >
          {[
            ["Écran cuisine", "/maquettes/cuisine"],
            ["Écran salle", "/maquettes/salle"],
            ["Design system", "/design"],
          ].map(([nom, href]) => (
            <Link key={href} href={href} className="hover:underline">
              {nom}
            </Link>
          ))}
          <a href="/film/CREDITS.txt" className="hover:underline">
            Crédits 3D
          </a>
        </nav>
        <p>Projet étudiant CTCR, IIM Digital School, 2026-2027</p>
      </footer>
    </div>
  );
}
