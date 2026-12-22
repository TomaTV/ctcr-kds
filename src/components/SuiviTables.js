import { Progression } from "@/components/Bon";
import { IconAlert, IconBell, IconFlame } from "@/components/icons";
import { heureDe, pluriel } from "@/lib/commandes";

const RANG = { pret: 0, retard: 1, cuisine: 2 };
const ETATS = {
  pret: ["À servir", IconBell],
  retard: ["En retard", IconAlert],
  cuisine: ["En cuisine", IconFlame],
};

// Les commandes en cours, celles à servir d'abord.
export function SuiviTables({ commandes, maintenant, onChoisir }) {
  const pretes = commandes.filter((c) => c.etat === "pret").length;
  const tri = [...commandes].sort(
    (a, b) => RANG[a.etat] - RANG[b.etat] || a.service - b.service,
  );
  return (
    <>
      <h2
        role="status"
        className="text-3xl leading-tight font-semibold tracking-tight"
      >
        {pretes > 0
          ? `${pluriel(pretes, "commande")} à servir`
          : commandes.length > 0
            ? "Rien à servir pour l'instant"
            : "Touchez une table pour prendre sa commande"}
      </h2>
      <ul className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-1">
        {tri.map((c) => {
          const [libelle, Icone] = ETATS[c.etat];
          const pret = c.etat === "pret";
          return (
            <li key={c.id}>
              <button
                type="button"
                onClick={() => onChoisir(c.table)}
                className={`w-full rounded-[1.75rem] p-5 text-left ${pret ? "bg-pret" : "bg-white"}`}
              >
                <span className="flex items-center justify-between gap-3">
                  <span className="text-2xl font-semibold tracking-tight">
                    Table {c.table}
                  </span>
                  <span
                    className={`flex items-center gap-1.5 rounded-full font-semibold ${
                      c.etat === "retard"
                        ? "bg-retard px-3 py-1 text-white"
                        : ""
                    }`}
                  >
                    <Icone />
                    {libelle}
                  </span>
                </span>
                <span
                  className={`mt-1 flex justify-between gap-3 ${pret ? "" : "text-ardoise"}`}
                >
                  <span>
                    {pluriel(
                      c.lignes.reduce((n, l) => n + l.quantite, 0),
                      "plat",
                    )}
                  </span>
                  <span className="tabular-nums">
                    {!pret && `service ${heureDe(c.service)}`}
                  </span>
                </span>
                {!pret && (
                  <Progression
                    envoi={c.envoi}
                    service={c.service}
                    maintenant={maintenant}
                    etat={c.etat}
                    className="mt-3"
                  />
                )}
              </button>
            </li>
          );
        })}
      </ul>
    </>
  );
}
