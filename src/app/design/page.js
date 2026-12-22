import Image from "next/image";
import { Demonstration } from "@/components/Demonstration";
import { PlanSalle, ETATS_TABLE } from "@/components/PlanSalle";
import { Statut, STATUTS } from "@/components/Statut";
import { TuilePlatDemo } from "@/components/TuilePlatDemo";
import { Wordmark } from "@/components/Wordmark";
import { IconArrowRight } from "@/components/icons";
import * as Icones from "@/components/icons";
import { ETATS_DEPART } from "@/lib/maquette";

export const metadata = { title: "La Passe : design system" };

const SOMMAIRE = [
  ["marque", "Marque"],
  ["couleurs", "Couleurs"],
  ["typographie", "Typographie"],
  ["formes", "Formes et espaces"],
  ["icones", "Icônes"],
  ["boutons", "Boutons"],
  ["champs", "Champs"],
  ["statuts", "Statuts"],
  ["plats", "Plats"],
  ["frise", "Frise"],
  ["salle", "Salle"],
  ["voix", "Voix"],
];

const COULEURS = [
  ["Orange", "orange", "#FF8A1F", "Marque et action. Texte encre uniquement."],
  ["Orange pâle", "orange-pale", "#FFE6CC", "En cours, fonds d’accent"],
  ["Encre", "encre", "#141414", "Texte, boutons, écran cuisine"],
  ["Ardoise", "ardoise", "#54565C", "Texte secondaire"],
  ["Brume", "brume", "#E4E4E7", "Filets et désactivé"],
  ["Fond", "faience", "#F4F4F5", "Fond des écrans clairs"],
  ["Prêt", "pret", "#3DDC91", "Plat prêt. Texte encre."],
  ["Retard", "retard", "#A8121C", "Heure dépassée. Texte blanc."],
];
const CLAIRS = ["orange", "orange-pale", "brume", "faience", "pret"];

const ECHELLE = [
  ["Affiche", "text-7xl font-semibold tracking-tight", "72 / 600"],
  ["Titre", "text-5xl font-semibold tracking-tight", "48 / 600"],
  ["Section", "text-2xl font-semibold", "24 / 600"],
  ["Plat", "text-lg font-bold", "18 / 700"],
  ["Corps", "text-base", "16 / 400"],
  ["Détail", "text-sm text-ardoise", "14 / 400"],
];

const RAYONS = [
  ["rounded-md", "16", "Champs, plats"],
  ["rounded-lg", "24", "Cartes, bons"],
  ["rounded-xl", "32", "Panneaux"],
  ["rounded-full", "Pilule", "Boutons, statuts"],
];

function Section({ id, titre, texte, children }) {
  return (
    <section id={id} className="scroll-mt-6 border-t border-brume py-14">
      <h2 className="text-3xl font-semibold tracking-tight">{titre}</h2>
      {texte && <p className="mt-2 max-w-xl text-ardoise">{texte}</p>}
      <div className="mt-8">{children}</div>
    </section>
  );
}

const Carte = ({ className = "", children }) => (
  <div className={`rounded-lg border border-brume bg-white p-6 ${className}`}>
    {children}
  </div>
);

export default function Design() {
  return (
    <div className="mx-auto flex w-full max-w-6xl gap-12 px-5">
      <nav
        aria-label="Sommaire"
        className="sticky top-0 hidden h-screen w-48 shrink-0 py-10 lg:block"
      >
        <Wordmark className="h-8 w-auto" />
        <ul className="mt-8 space-y-1">
          {SOMMAIRE.map(([id, nom]) => (
            <li key={id}>
              <a
                href={`#${id}`}
                className="block rounded-full px-3 py-1.5 text-ardoise hover:bg-white hover:text-encre"
              >
                {nom}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <main className="min-w-0 flex-1 pb-24">
        <header className="py-14">
          <h1 className="text-6xl font-semibold tracking-tight">
            Design system
          </h1>
          <p className="mt-4 max-w-xl text-lg text-ardoise">
            Les règles et les composants de La Passe, tels qu’ils sont dans le
            code.
          </p>
        </header>

        <Section
          id="marque"
          titre="Marque"
          texte="L’assiette minutée : une assiette dont le quart manquant est le temps qui reste."
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <Carte className="flex h-48 items-center justify-center">
              <Wordmark className="h-16 w-auto" />
            </Carte>
            <div className="flex h-48 items-center justify-center rounded-lg bg-encre">
              <Wordmark dark className="h-16 w-auto" />
            </div>
            <Carte className="flex h-48 items-center justify-center">
              <Image
                src="/brand/logo-icon.svg"
                alt="Symbole seul"
                width={96}
                height={96}
                unoptimized
              />
            </Carte>
            <div className="flex h-48 items-center justify-center rounded-lg bg-orange">
              <Image
                src="/brand/icon-app.svg"
                alt="Icône d’application"
                width={96}
                height={96}
                unoptimized
              />
            </div>
          </div>
          <p className="mt-4 text-ardoise">
            Garder autour du logo un espace égal à la moitié du symbole. Taille
            minimale : 24 px de haut. Ne pas le pivoter, l’étirer ni changer la
            couleur du symbole.
          </p>
        </Section>

        <Section
          id="couleurs"
          titre="Couleurs"
          texte="Orange : à faire maintenant. Rouge : en retard. Vert : prêt."
        >
          <ul className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {COULEURS.map(([nom, token, hex, usage]) => (
              <li
                key={token}
                className="overflow-hidden rounded-lg border border-brume bg-white"
              >
                <div
                  className={`h-24 ${CLAIRS.includes(token) ? "text-encre" : "text-white"} p-4 text-lg font-semibold`}
                  style={{ background: `var(--color-${token})` }}
                >
                  {nom}
                </div>
                <div className="p-4 text-sm">
                  <p className="font-semibold tabular-nums">{hex}</p>
                  <p className="text-ardoise">{usage}</p>
                </div>
              </li>
            ))}
          </ul>
        </Section>

        <Section id="typographie" titre="Typographie" texte="Onest, pour tout.">
          <Carte className="divide-y divide-brume">
            {ECHELLE.map(([nom, classes, taille]) => (
              <div key={nom} className="flex items-baseline gap-6 py-4">
                <span className="w-20 shrink-0 text-sm text-ardoise">
                  {nom}
                </span>
                <span className={`min-w-0 flex-1 truncate ${classes}`}>
                  Table 12, à la passe
                </span>
                <span className="text-sm text-ardoise tabular-nums">
                  {taille}
                </span>
              </div>
            ))}
          </Carte>
        </Section>

        <Section
          id="formes"
          titre="Formes et espaces"
          texte="Des multiples de 4 px. Une cible tactile fait au moins 56 px."
        >
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {RAYONS.map(([classe, valeur, usage]) => (
              <Carte key={classe}>
                <div className={`h-16 bg-orange ${classe}`} />
                <p className="mt-4 font-semibold">{valeur}</p>
                <p className="text-sm text-ardoise">{usage}</p>
              </Carte>
            ))}
          </div>
          <Carte className="mt-4 space-y-2">
            {[4, 8, 12, 16, 24, 32, 48, 64].map((e) => (
              <div key={e} className="flex items-center gap-4 text-sm">
                <span className="w-8 tabular-nums">{e}</span>
                <span
                  className="h-3 rounded-full bg-encre"
                  style={{ width: e * 3 }}
                />
              </div>
            ))}
          </Carte>
        </Section>

        <Section
          id="icones"
          titre="Icônes"
          texte="Trait de 2 px, bouts arrondis. Toujours accompagnées d’un libellé ou d’un nom accessible."
        >
          <ul className="grid grid-cols-4 gap-3 sm:grid-cols-6">
            {Object.entries(Icones).map(([nom, Icone]) => (
              <li
                key={nom}
                className="flex flex-col items-center gap-2 rounded-md border border-brume bg-white py-4"
              >
                <Icone className="size-7" />
                <span className="text-xs text-ardoise">
                  {nom.replace("Icon", "")}
                </span>
              </li>
            ))}
          </ul>
        </Section>

        <Section
          id="boutons"
          titre="Boutons"
          texte="Une seule action orange par écran."
        >
          <Carte className="space-y-5">
            {[
              ["btn-orange", "Action du service"],
              ["btn-encre", "Action principale"],
              ["btn-contour", "Secondaire"],
            ].map(([classe, nom]) => (
              <div key={classe} className="flex flex-wrap items-center gap-3">
                <span className="w-40 text-sm text-ardoise">{nom}</span>
                <button type="button" className={`btn ${classe}`}>
                  Envoyer
                  <IconArrowRight />
                </button>
                <button
                  type="button"
                  className={`btn ${classe} min-h-11 px-4 text-sm`}
                >
                  Petit
                </button>
                <button type="button" className={`btn ${classe}`} disabled>
                  Indisponible
                </button>
              </div>
            ))}
          </Carte>
        </Section>

        <Section id="champs" titre="Champs">
          <Carte className="grid gap-5 sm:grid-cols-2">
            <label className="block">
              <span className="text-sm font-semibold">Nom du plat</span>
              <input className="champ mt-2" defaultValue="Pizza Margherita" />
            </label>
            <label className="block">
              <span className="text-sm font-semibold">Préparation (min)</span>
              <input className="champ mt-2" type="number" defaultValue="12" />
            </label>
          </Carte>
        </Section>

        <Section
          id="statuts"
          titre="Statuts"
          texte="Icône, mot et couleur. La couleur seule ne dit rien."
        >
          <Carte className="flex flex-wrap gap-3">
            {Object.keys(STATUTS).map((etat) => (
              <Statut key={etat} etat={etat} />
            ))}
          </Carte>
          <Carte className="mt-4 flex flex-wrap gap-3">
            {Object.entries(ETATS_TABLE).map(([id, [libelle, fond, encre]]) => (
              <span
                key={id}
                className="rounded-full border border-brume px-4 py-1.5 text-sm font-bold"
                style={{
                  background: fond ?? "#fff",
                  color: fond ? encre : "#141414",
                }}
              >
                Table : {libelle}
              </span>
            ))}
          </Carte>
        </Section>

        <Section id="plats" titre="Plats">
          <TuilePlatDemo />
        </Section>

        <Section
          id="frise"
          titre="Frise de lancement"
          texte="Chaque barre part à son heure, toutes finissent sur la passe."
        >
          <div className="max-w-lg">
            <Demonstration />
          </div>
        </Section>

        <Section
          id="salle"
          titre="Salle"
          texte="La salle d’Al Dente, vue de dessus."
        >
          <div className="max-w-sm">
            <PlanSalle etats={ETATS_DEPART} />
          </div>
        </Section>

        <Section
          id="voix"
          titre="Voix"
          texte="On parle comme en service : court, concret, sans jargon."
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <Carte>
              <p className="font-semibold">On écrit</p>
              <p className="mt-3 text-lg">Envoyer en cuisine</p>
              <p className="text-lg">Risotto en rupture</p>
            </Carte>
            <Carte className="text-ardoise">
              <p className="font-semibold">On évite</p>
              <p className="mt-3 text-lg line-through">
                Valider la transaction
              </p>
              <p className="text-lg line-through">
                Stock insuffisant pour cet article
              </p>
            </Carte>
          </div>
        </Section>
      </main>
    </div>
  );
}
