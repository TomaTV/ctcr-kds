import { Statut } from "@/components/Statut";
import { IconCheck } from "@/components/icons";
import { heureDe } from "@/lib/commandes";
import { etatLigne } from "@/lib/service";

const ACTIONS = {
  en_attente: ["Lancer", "border-2 border-encre"],
  a_lancer: ["Lancer", "bg-orange"],
  retard: ["Lancer", "bg-orange"],
  en_cours: ["Prêt", "bg-encre text-white"],
  pret: ["Servi", "bg-pret"],
};

// Avancement vers l'heure de service, en couleur d'état.
export function Progression({ envoi, service, maintenant, etat, className }) {
  const part =
    etat === "pret"
      ? 1
      : Math.min(1, Math.max(0.03, (maintenant - envoi) / (service - envoi)));
  const fond =
    etat === "pret"
      ? "bg-encre"
      : etat === "retard"
        ? "bg-retard"
        : "bg-orange";
  return (
    <div
      aria-hidden="true"
      className={`h-1.5 overflow-hidden rounded-full bg-encre/10 ${className}`}
    >
      <div
        className={`h-full rounded-full ${fond}`}
        style={{ width: `${part * 100}%` }}
      />
    </div>
  );
}

// `commande.etat` porte sur toute la table, `lignes` sur le poste affiché.
export function Bon({ commande, lignes, maintenant, onPasser }) {
  const { table, envoi, service, etat } = commande;
  const reste = Math.ceil(service - maintenant);
  const pret = etat === "pret";

  return (
    <article
      aria-label={`Table ${table}`}
      className={`flex flex-col rounded-[1.75rem] p-5 text-encre ${pret ? "bg-pret" : "bg-white"}`}
    >
      <header className="flex items-baseline justify-between gap-3">
        <h2 className="text-3xl font-semibold tracking-tight">Table {table}</h2>
        <p className="text-right font-medium">
          <span className={`mr-2 ${pret ? "" : "text-ardoise"}`}>
            {pret
              ? "à servir"
              : reste >= 0
                ? `dans ${reste} min`
                : `dépassé de ${-reste} min`}
          </span>
          <span className="text-2xl font-semibold tabular-nums">
            {heureDe(service)}
          </span>
        </p>
      </header>
      <Progression
        envoi={envoi}
        service={service}
        maintenant={maintenant}
        etat={etat}
        className="mt-4"
      />

      <ul className="mt-2">
        {lignes.map((l) => {
          const etatPlat = etatLigne(l, maintenant);
          const [libelle, style] = ACTIONS[etatPlat];
          return (
            <li
              key={l.id}
              className={`flex min-h-20 items-center gap-3 border-t py-2.5 first:border-transparent ${pret ? "border-encre/15" : "border-brume"}`}
            >
              <span className="w-7 shrink-0 text-3xl font-semibold tabular-nums">
                {l.quantite}
              </span>
              <span className="flex-1">
                <span className="mb-1.5 block text-lg leading-tight font-semibold">
                  {l.nom}
                </span>
                <Statut
                  etat={etatPlat}
                  texte={
                    etatPlat === "en_attente"
                      ? `Lancer à ${heureDe(l.depart)}`
                      : undefined
                  }
                  detail={
                    etatPlat === "retard" &&
                    `de ${Math.floor(maintenant - l.depart)} min`
                  }
                />
              </span>
              <button
                type="button"
                aria-label={`${libelle} : ${l.nom}, table ${table}`}
                onClick={() => onPasser([l])}
                className={`min-h-14 min-w-24 shrink-0 touch-manipulation rounded-full px-4 text-lg font-semibold active:scale-[0.97] ${
                  pret ? "bg-white" : style
                }`}
              >
                {libelle}
              </button>
            </li>
          );
        })}
      </ul>

      {pret && commande.lignes.length > 1 && (
        <button
          type="button"
          onClick={() => onPasser(commande.lignes)}
          className="btn btn-encre mt-3 min-h-16 w-full"
        >
          <IconCheck className="size-6" />
          Servir toute la table
        </button>
      )}
    </article>
  );
}
