import { Statut } from "@/components/Statut";
import { IconCheck } from "@/components/icons";
import { etatLigne, heure } from "@/lib/service";

const ACTIONS = { en_cours: "Prêt", pret: "Servi" };

export function Ticket({ commande, maintenant, base, onAvancer, onServir }) {
  const { table, couverts, service, lignes } = commande;
  const reste = Math.ceil(service - maintenant);
  const tousPrets = lignes.every((l) => l.statut === "pret");
  const enRetard = lignes.some((l) => etatLigne(l, maintenant) === "retard");

  const entete = tousPrets
    ? "bg-pret text-encre"
    : enRetard
      ? "bg-retard text-white"
      : "bg-brume text-encre";

  return (
    <article className="overflow-hidden rounded-lg bg-white pb-2 text-encre">
      <header
        className={`flex items-end justify-between gap-3 px-4 py-3 ${entete}`}
      >
        <div>
          <h2 className="text-4xl leading-none font-extrabold">
            <span className="mr-2 text-base font-bold">Table</span>
            {table}
          </h2>
          <p className="mt-1 text-sm">{couverts} couverts</p>
        </div>
        <p className="text-right">
          <span className="block text-2xl font-bold tabular-nums">
            {heure(base, service)}
          </span>
          <span className="text-sm">
            {tousPrets
              ? "à envoyer"
              : reste >= 0
                ? `dans ${reste} min`
                : `dépassé de ${-reste} min`}
          </span>
        </p>
      </header>

      <ul>
        {lignes.map((l) => {
          const etat = etatLigne(l, maintenant);
          const attente = Math.ceil(l.depart - maintenant);
          return (
            <li key={l.id} className="border-b border-brume last:border-b-0">
              <button
                type="button"
                onClick={() => onAvancer(l.id)}
                className="flex min-h-20 w-full items-center gap-3 px-4 py-3 text-left hover:bg-faience"
              >
                <span className="w-8 shrink-0 text-3xl font-bold tabular-nums">
                  {l.quantite}
                </span>
                <span className="flex-1">
                  <span className="mb-1.5 block text-lg leading-tight font-bold">
                    {l.nom}
                  </span>
                  <Statut
                    etat={etat}
                    detail={etat === "en_attente" ? `${attente} min` : null}
                  />
                </span>
                <span className="shrink-0 rounded-md border-2 border-encre px-3 py-2 text-sm font-bold">
                  {ACTIONS[l.statut] ?? "Lancer"}
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      {tousPrets && (
        <div className="px-4 pt-3">
          <button
            type="button"
            onClick={onServir}
            className="btn btn-orange w-full"
          >
            <IconCheck className="size-6" />
            Servir la table {table}
          </button>
        </div>
      )}
    </article>
  );
}
