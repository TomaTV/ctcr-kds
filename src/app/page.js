import Link from "next/link";
import { Wordmark } from "@/components/Wordmark";
import {
  IconAlert,
  IconArrowRight,
  IconBan,
  IconBell,
  IconBolt,
  IconCheck,
  IconClipboard,
  IconClock,
  IconFlame,
  IconSend,
  IconSliders,
  IconSnowflake,
  IconSpark,
  IconTablet,
} from "@/components/icons";

const ETAPES = [
  {
    numero: "01",
    titre: "La salle envoie",
    texte:
      "La table est choisie, le panier composé. Un plat en rupture est bloqué avant même de partir en cuisine.",
    Icone: IconSend,
  },
  {
    numero: "02",
    titre: "La cuisine reçoit son timing",
    texte:
      "Chaque plat arrive avec son heure de lancement : le plus long démarre d’abord, les autres suivent pour tout servir ensemble.",
    Icone: IconClock,
  },
  {
    numero: "03",
    titre: "Chacun avance d’un statut",
    texte:
      "Lancer, Prêt, Épuisé : la salle voit la progression en direct, sans appel ni ticket perdu.",
    Icone: IconBolt,
  },
];

const ROLES = [
  {
    nom: "Salle",
    code: "1111",
    Icone: IconClipboard,
    texte: "Prendre la commande par table et l’envoyer en cuisine.",
    points: [
      "Commande par table",
      "Plats en rupture bloqués",
      "Statut des plats en direct",
    ],
  },
  {
    nom: "Cuisine",
    code: "2222",
    Icone: IconFlame,
    texte: "Recevoir les tickets par table, filtrés par poste.",
    points: [
      "Tri par table et par poste",
      "Heure de lancement de chaque plat",
      "Alerte retard à 2 minutes",
    ],
  },
  {
    nom: "Admin",
    code: "3333",
    Icone: IconSliders,
    texte: "Régler la carte, les temps de préparation et les accès.",
    points: [
      "Temps de préparation par plat",
      "Stock par plat",
      "Accès salle, cuisine, admin",
    ],
  },
];

const STATUTS_ATTENTE = [
  { label: "À l’heure", fond: "bg-statut-ok", Icone: IconClock },
  { label: "Bientôt", fond: "bg-statut-bientot", Icone: IconClock },
  { label: "En retard", fond: "bg-statut-retard", Icone: IconAlert },
];

const LEGENDE = [
  { label: "Chaud", Icone: IconFlame },
  { label: "Froid", Icone: IconSnowflake },
  { label: "Prêt", Icone: IconCheck },
  { label: "Épuisé", Icone: IconBan },
  { label: "Alerte", Icone: IconBell },
];

const ATOUTS = [
  {
    titre: "Minuteur de lancement",
    texte:
      "Le plat le plus long démarre en premier, les autres s’alignent sur l’heure de service.",
    Icone: IconClock,
  },
  {
    titre: "Rupture bloquée",
    texte:
      "Le stock est décompté à l’envoi en cuisine. Un plat épuisé ne part plus de la salle.",
    Icone: IconBan,
  },
  {
    titre: "Pensé pour la tablette",
    texte: "Boutons larges, plein écran, lisible debout comme en cuisine.",
    Icone: IconTablet,
  },
];

function Chip({ children, className = "" }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-sm font-bold text-noir ${className}`}
    >
      {children}
    </span>
  );
}

function Mockup() {
  return (
    <div className="relative mx-auto w-full max-w-lg px-2 pb-48 sm:px-0">
      <div className="relative rounded-[2rem] border-2 border-noir bg-noir p-5 text-creme shadow-[10px_10px_0_0_#e8b32e] sur-noir sm:p-6">
        <div className="flex items-center justify-between text-xs font-bold uppercase tracking-[0.18em]">
          <span className="text-safran">Écran cuisine</span>
          <span className="inline-flex items-center gap-1.5 text-creme">
            <span className="size-2 rounded-full bg-statut-ok" />
            En direct
          </span>
        </div>

        <div className="mt-4 overflow-hidden rounded-2xl bg-creme text-noir">
          <div className="flex items-center justify-between bg-safran px-4 py-3">
            <span className="inline-flex items-center gap-2 font-bold">
              <IconFlame className="size-5" />
              Table 12 · Chaud
            </span>
            <span className="text-sm font-semibold tabular-nums">19:42</span>
          </div>
          <div className="space-y-2 p-4">
            <p className="font-medium">2 × Entrecôte</p>
            <p className="font-medium">1 × Risotto</p>
            <Chip className="mt-3 bg-statut-retard">
              <IconAlert className="size-4" />
              En retard · 22 min
            </Chip>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between gap-4 rounded-2xl border border-creme/25 p-4">
          <div>
            <p className="font-display text-xl font-semibold leading-tight">
              Table 7 · Froid
            </p>
            <p className="mt-1 text-sm text-creme">
              1 × Burrata · 1 × Tiramisu
            </p>
          </div>
          <Chip className="shrink-0 bg-statut-ok">
            <IconCheck className="size-4" />
            Prêt
          </Chip>
        </div>
      </div>

      <div className="absolute bottom-0 -left-1 w-60 -rotate-2 rounded-2xl border-2 border-noir bg-creme p-4 text-noir shadow-[6px_6px_0_0_#121212] sm:-left-8">
        <p className="text-[11px] font-bold uppercase tracking-[0.16em]">
          Appli serveur
        </p>
        <p className="mt-1 font-display text-2xl font-semibold leading-none">
          Table 12
        </p>
        <div className="mt-3 flex flex-col items-start gap-2">
          <Chip className="bg-statut-ok">
            <IconCheck className="size-4" />
            Plats prêts
          </Chip>
          <Chip className="border-2 border-noir bg-creme">
            <IconBan className="size-4" />
            Risotto épuisé
          </Chip>
        </div>
        <div className="mt-4 flex h-11 items-center justify-between rounded-xl border-2 border-noir bg-safran px-3.5 text-sm font-bold">
          Envoyer la suite
          <IconArrowRight className="size-4" />
        </div>
      </div>
    </div>
  );
}

export default function Accueil() {
  return (
    <>
      <header className="sticky top-0 z-40 border-b-2 border-noir bg-creme/95 backdrop-blur">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-5 sm:h-20 sm:px-8">
          <Link href="/" aria-label="La Passe, accueil" className="rounded-sm">
            <Wordmark className="h-11 w-auto sm:h-14" />
          </Link>
          <nav
            aria-label="Navigation principale"
            className="hidden items-center gap-8 text-sm font-semibold md:flex"
          >
            <a
              href="#fonctionnement"
              className="underline-offset-4 hover:underline hover:decoration-safran hover:decoration-2"
            >
              Fonctionnement
            </a>
            <a
              href="#roles"
              className="underline-offset-4 hover:underline hover:decoration-safran hover:decoration-2"
            >
              Rôles
            </a>
            <a
              href="#accessibilite"
              className="underline-offset-4 hover:underline hover:decoration-safran hover:decoration-2"
            >
              Accessibilité
            </a>
          </nav>
          <Link
            href="/connexion"
            className="inline-flex h-11 shrink-0 items-center gap-2 rounded-full border-2 border-noir bg-noir px-4 text-sm font-bold text-creme transition-colors hover:bg-safran hover:text-noir sm:px-5"
          >
            Ouvrir l’outil
            <IconArrowRight className="size-4" />
          </Link>
        </div>
      </header>

      <main className="flex-1">
        <section className="relative overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-32 top-16 size-[26rem] rounded-full bg-safran lg:-right-24 lg:top-8 lg:size-[34rem]"
          />
          <div className="relative mx-auto grid w-full max-w-6xl items-center gap-14 px-5 pb-16 pt-12 sm:px-8 lg:grid-cols-12 lg:gap-8 lg:pb-24 lg:pt-20">
            <div className="lg:col-span-6">
              <p className="inline-flex items-center gap-2 rounded-full border-2 border-noir bg-white px-3 py-1 text-xs font-bold uppercase tracking-[0.16em]">
                <span className="size-2 rounded-full border border-noir bg-safran" />
                Écran de cuisine · KDS
              </p>
              <h1 className="mt-6 font-display text-[2.75rem] font-medium leading-[0.98] tracking-tight sm:text-6xl xl:text-7xl">
                Chaque assiette,{" "}
                <span className="box-decoration-clone bg-safran px-2 italic">
                  au bon moment.
                </span>
              </h1>
              <p className="mt-6 max-w-lg text-lg leading-relaxed">
                La Passe relie la salle et la cuisine en temps réel : chaque
                plat s’affiche avec son heure de lancement pour que toute la
                table soit servie ensemble.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  href="/connexion"
                  className="inline-flex h-14 items-center gap-2 rounded-full border-2 border-noir bg-safran px-7 text-base font-bold text-noir shadow-[4px_4px_0_0_#121212] transition-all hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none"
                >
                  Ouvrir l’outil
                  <IconArrowRight className="size-5" />
                </Link>
                <a
                  href="#fonctionnement"
                  className="inline-flex h-14 items-center rounded-full border-2 border-noir px-6 text-base font-bold transition-colors hover:bg-noir hover:text-creme"
                >
                  Voir comment ça marche
                </a>
              </div>
              <div className="mt-8 flex flex-wrap items-center gap-2 text-sm">
                <span className="font-bold">Codes de démo</span>
                {[
                  ["Salle", "1111"],
                  ["Cuisine", "2222"],
                  ["Admin", "3333"],
                ].map(([role, code]) => (
                  <span
                    key={role}
                    className="inline-flex items-center gap-1.5 rounded-lg border-2 border-noir bg-white px-2.5 py-1"
                  >
                    {role}
                    <strong className="tabular-nums">{code}</strong>
                  </span>
                ))}
              </div>
            </div>
            <div className="lg:col-span-6">
              <Mockup />
            </div>
          </div>
        </section>

        <section
          aria-label="Les points clés"
          className="sur-noir border-y-2 border-noir bg-noir text-creme"
        >
          <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-6 px-5 py-8 sm:grid-cols-2 sm:px-8 lg:grid-cols-4">
            {[
              [IconBolt, "Temps réel", "Salle et cuisine synchronisées"],
              [
                IconClock,
                "Heure de lancement",
                "Toute la table servie ensemble",
              ],
              [IconBan, "Ruptures bloquées", "Vérifié dès l’envoi"],
              [IconSpark, "Contraste AAA", "Lisible à deux mètres du passe"],
            ].map(([Icone, titre, texte]) => (
              <div key={titre} className="flex items-start gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-safran text-noir">
                  <Icone className="size-5" />
                </span>
                <div>
                  <p className="font-bold leading-tight">{titre}</p>
                  <p className="mt-0.5 text-sm leading-snug">{texte}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section
          id="fonctionnement"
          className="mx-auto w-full max-w-6xl scroll-mt-24 px-5 py-16 sm:px-8 sm:py-24"
        >
          <p className="inline-flex w-fit items-center rounded-full border-2 border-noir bg-safran px-3 py-1 text-xs font-bold uppercase tracking-[0.16em]">
            Comment ça marche
          </p>
          <h2 className="mt-4 max-w-2xl font-display text-4xl font-medium leading-[1.02] tracking-tight sm:text-5xl">
            Le service, en trois temps.
          </h2>
          <p className="mt-4 max-w-xl text-lg leading-relaxed">
            De la prise de commande à l’assiette prête, un seul fil : le même
            écran pour tout le monde, au même moment.
          </p>
          <ol className="mt-10 grid gap-5 md:grid-cols-3">
            {ETAPES.map(({ numero, titre, texte, Icone }) => (
              <li
                key={numero}
                className="flex flex-col rounded-3xl border-2 border-noir bg-white p-6 shadow-[6px_6px_0_0_#121212]"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex size-11 items-center justify-center rounded-xl bg-safran text-noir">
                    <Icone className="size-5" />
                  </span>
                  <span className="font-display text-2xl font-semibold tabular-nums">
                    {numero}
                  </span>
                </div>
                <h3 className="mt-5 font-display text-2xl font-semibold leading-tight">
                  {titre}
                </h3>
                <p className="mt-3 leading-relaxed">{texte}</p>
              </li>
            ))}
          </ol>
        </section>

        <section
          id="roles"
          className="sur-noir scroll-mt-20 border-y-2 border-noir bg-noir text-creme"
        >
          <div className="mx-auto w-full max-w-6xl px-5 py-16 sm:px-8 sm:py-24">
            <p className="inline-flex w-fit items-center rounded-full bg-safran px-3 py-1 text-xs font-bold uppercase tracking-[0.16em] text-noir">
              Trois rôles
            </p>
            <h2 className="mt-4 max-w-2xl font-display text-4xl font-medium leading-[1.02] tracking-tight sm:text-5xl">
              Chacun son poste,{" "}
              <span className="italic text-safran">un même service.</span>
            </h2>
            <p className="mt-4 max-w-xl text-lg leading-relaxed text-creme">
              Un code PIN par rôle. L’appareil se souvient de la session, pas
              besoin de le ressaisir à chaque commande.
            </p>
            <div className="mt-10 grid gap-5 md:grid-cols-3">
              {ROLES.map(({ nom, code, Icone, texte, points }) => (
                <article
                  key={nom}
                  className="flex flex-col rounded-3xl border-2 border-creme/25 p-6 transition-colors hover:border-safran"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="flex size-12 items-center justify-center rounded-xl bg-safran text-noir">
                      <Icone className="size-6" />
                    </span>
                    <span className="rounded-full border border-safran px-3 py-1 text-sm font-bold tabular-nums text-safran">
                      Code {code}
                    </span>
                  </div>
                  <h3 className="mt-5 font-display text-3xl font-semibold leading-none">
                    {nom}
                  </h3>
                  <p className="mt-3 leading-relaxed text-creme">{texte}</p>
                  <ul className="mt-5 flex flex-col gap-2">
                    {points.map((point) => (
                      <li key={point} className="flex items-start gap-2">
                        <IconCheck className="mt-1 size-4 shrink-0 text-safran" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section
          id="accessibilite"
          className="mx-auto w-full max-w-6xl scroll-mt-24 px-5 py-16 sm:px-8 sm:py-24"
        >
          <div className="grid gap-5 md:grid-cols-3">
            <article className="flex flex-col rounded-3xl border-2 border-noir bg-safran p-7 text-noir sm:p-9 md:col-span-2">
              <p className="text-xs font-bold uppercase tracking-[0.16em]">
                Accessibilité
              </p>
              <h2 className="mt-3 max-w-xl font-display text-3xl font-medium leading-[1.05] tracking-tight sm:text-4xl">
                La couleur ne porte jamais le message seule.
              </h2>
              <p className="mt-4 max-w-xl text-lg leading-relaxed">
                Chaque statut associe une icône, un libellé et une couleur. Les
                contrastes visent le niveau AAA : lisible debout, à deux mètres
                du passe.
              </p>
              <div className="mt-7 rounded-2xl border-2 border-noir bg-creme p-5">
                <p className="text-xs font-bold uppercase tracking-[0.16em]">
                  Statuts d’attente
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {STATUTS_ATTENTE.map(({ label, fond, Icone }) => (
                    <Chip key={label} className={fond}>
                      <Icone className="size-4" />
                      {label}
                    </Chip>
                  ))}
                </div>
                <p className="mt-5 text-xs font-bold uppercase tracking-[0.16em]">
                  Postes et états
                </p>
                <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
                  {LEGENDE.map(({ label, Icone }) => (
                    <span
                      key={label}
                      className="inline-flex items-center gap-1.5 font-bold"
                    >
                      <Icone className="size-5" />
                      {label}
                    </span>
                  ))}
                </div>
              </div>
            </article>

            <article className="sur-noir flex flex-col justify-between gap-6 rounded-3xl border-2 border-noir bg-noir p-7 text-creme">
              <span className="flex size-12 items-center justify-center rounded-xl bg-safran text-noir">
                <IconAlert className="size-6" />
              </span>
              <div>
                <p className="font-display text-6xl font-medium leading-none text-safran">
                  2 min
                </p>
                <p className="mt-4 leading-relaxed text-creme">
                  avant qu’un plat ne bascule en retard. Le compteur continue,
                  la salle le voit.
                </p>
              </div>
            </article>

            {ATOUTS.map(({ titre, texte, Icone }) => (
              <article
                key={titre}
                className="flex flex-col rounded-3xl border-2 border-noir bg-white p-7"
              >
                <span className="flex size-12 items-center justify-center rounded-xl bg-safran text-noir">
                  <Icone className="size-6" />
                </span>
                <h3 className="mt-5 font-display text-2xl font-semibold leading-tight">
                  {titre}
                </h3>
                <p className="mt-2 leading-relaxed">{texte}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="mx-auto w-full max-w-6xl px-5 pb-16 sm:px-8 sm:pb-24">
          <div className="sur-noir relative overflow-hidden rounded-[2rem] border-2 border-noir bg-noir px-6 py-12 text-creme sm:px-12 sm:py-16">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-24 -right-20 size-72 rounded-full bg-safran"
            />
            <div className="relative max-w-2xl">
              <p className="inline-flex w-fit items-center rounded-full bg-safran px-3 py-1 text-xs font-bold uppercase tracking-[0.16em] text-noir">
                Prêt pour le service ?
              </p>
              <h2 className="mt-5 font-display text-4xl font-medium leading-[1.02] tracking-tight sm:text-5xl">
                Ouvrez votre poste en{" "}
                <span className="italic text-safran">quatre chiffres.</span>
              </h2>
              <p className="mt-4 max-w-lg text-lg leading-relaxed text-creme">
                Salle, cuisine ou administration : saisissez votre code sur la
                tablette et l’écran s’ouvre.
              </p>
              <Link
                href="/connexion"
                className="mt-8 inline-flex h-14 items-center gap-2 rounded-full border-2 border-safran bg-safran px-7 text-base font-bold text-noir transition-colors hover:border-creme hover:bg-creme"
              >
                Ouvrir l’outil
                <IconArrowRight className="size-5" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t-2 border-noir">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-start justify-between gap-4 px-5 py-8 sm:flex-row sm:items-center sm:px-8">
          <Wordmark className="h-12 w-auto" />
          <p className="text-sm">
            Projet CTCR · IIM Digital School · 2026–2027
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
