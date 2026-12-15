import Link from "next/link";
import { Wordmark } from "@/components/Wordmark";
import { CodePin } from "@/components/CodePin";
import { IconArrowLeft } from "@/components/icons";

const CODES_DEMO = [
  ["Salle", "1111"],
  ["Cuisine", "2222"],
  ["Admin", "3333"],
];

export default function Connexion() {
  return (
    <div className="flex min-h-screen flex-1 flex-col lg:grid lg:grid-cols-2">
      <aside className="sur-noir relative hidden overflow-hidden bg-noir p-10 text-creme lg:flex lg:flex-col lg:justify-between xl:p-14">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-28 -right-24 size-80 rounded-full bg-safran"
        />
        <Link
          href="/"
          aria-label="La Passe, accueil"
          className="w-fit rounded-sm"
        >
          <Wordmark dark className="h-14 w-auto" />
        </Link>

        <div className="relative z-10 max-w-lg">
          <p className="font-marque text-5xl leading-[1.05] xl:text-6xl">
            La passe vous attend.
          </p>
          <p className="mt-5 max-w-md lp-texte-lg leading-relaxed text-creme">
            La salle envoie, la cuisine suit. Chaque plat arrive avec son heure
            de lancement, pour servir toute la table ensemble.
          </p>
          <p className="mt-6 text-sm font-bold text-creme">
            Démo : Salle 1111 · Cuisine 2222 · Admin 3333
          </p>
        </div>

        <p className="relative z-10 text-xs font-bold uppercase tracking-[0.14em] text-creme">
          Projet CTCR · IIM Digital School
        </p>
      </aside>

      <header className="sur-noir flex items-center justify-between gap-6 bg-noir px-5 py-4 text-creme sm:px-8 lg:hidden">
        <Link href="/" aria-label="La Passe, accueil" className="rounded-sm">
          <Wordmark dark className="h-11 w-auto" />
        </Link>
        <p className="hidden text-sm font-semibold text-creme sm:block">
          La salle envoie, la cuisine suit.
        </p>
      </header>

      <main className="flex flex-1 items-center justify-center bg-creme p-5 sm:p-8">
        <div className="w-full max-w-md">
          <Link
            href="/"
            className="hidden min-h-11 items-center gap-2 text-sm font-bold underline-offset-4 hover:underline hover:decoration-safran hover:decoration-2 sm:inline-flex"
          >
            <IconArrowLeft className="size-5" />
            Retour au site
          </Link>
          <h1 className="mt-4 font-marque lp-texte-3xl leading-[1.05]">
            Le code PIN
          </h1>
          <p className="mt-2 hidden lp-texte-lg sm:block">
            Quatre chiffres pour ouvrir votre poste.
          </p>
          <CodePin
            codes={CODES_DEMO}
            codesClassName="lg:hidden"
            className="mt-6"
          />
        </div>
      </main>
    </div>
  );
}
