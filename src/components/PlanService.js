import { PLAN } from "@/lib/plan";

const SIEGE = 17;
const COTE_MIN = 124;

// Zone à toucher : la table et ses sièges, jamais plus étroite que COTE_MIN.
const ZONES = Object.fromEntries(
  PLAN.map(({ numero, x, y, w, h, sieges }) => {
    const xs = sieges.flatMap((s) => [s.x - SIEGE, s.x + SIEGE]);
    const ys = sieges.flatMap((s) => [s.y - SIEGE, s.y + SIEGE]);
    const cadrer = (debut, fin) => {
      const manque = Math.max(0, COTE_MIN - (fin - debut)) / 2;
      return [debut - manque, fin - debut + 2 * manque];
    };
    const [gauche, large] = cadrer(Math.min(x, ...xs), Math.max(x + w, ...xs));
    const [haut, grand] = cadrer(Math.min(y, ...ys), Math.max(y + h, ...ys));
    return [numero, { "--x": gauche, "--y": haut, "--w": large, "--h": grand }];
  }),
);

const FONDS = {
  libre: "bg-white",
  brouillon: "bg-orange-pale",
  cuisine: "bg-encre text-white",
  retard: "bg-retard text-white",
  pret: "bg-pret",
};

// `etats` : { [numero]: { etat, court, long } } ; les tables absentes sont libres.
export function PlanService({ numeros, etats, choisie, onChoisir }) {
  return (
    <div
      role="group"
      aria-label="Plan de la salle"
      className="plan relative rounded-[1.75rem] bg-brume/60 select-none"
    >
      <span className="plan-cuisine absolute flex items-center justify-center rounded-full bg-white text-sm font-semibold text-ardoise">
        Cuisine
      </span>
      {PLAN.filter((t) => numeros.includes(t.numero)).map((t) => {
        const { etat, court, long } = etats[t.numero] ?? { etat: "libre" };
        const active = choisie === t.numero;
        return (
          <div key={t.numero}>
            {t.sieges.map((s, i) => (
              <span
                key={i}
                style={{ "--x": s.x, "--y": s.y }}
                className={`siege absolute rounded-full ${
                  etat === "libre" || etat === "brouillon"
                    ? "bg-ardoise/20"
                    : "bg-ardoise/55"
                }`}
              />
            ))}
            <span
              aria-hidden="true"
              style={{ "--x": t.x, "--y": t.y, "--w": t.w, "--h": t.h }}
              className={`table-plan absolute flex flex-col items-center justify-center rounded-[0.7rem] leading-none font-semibold transition-colors sm:rounded-[1rem] ${
                active && etat === "libre" ? "bg-orange" : FONDS[etat]
              } ${active ? "outline-4 outline-offset-2 outline-orange" : ""}`}
            >
              <span
                className={
                  court
                    ? "text-base leading-none sm:text-lg sm:leading-none"
                    : "text-lg leading-none sm:text-2xl sm:leading-none"
                }
              >
                {t.numero}
              </span>
              {court && (
                <span className="mt-0.5 text-[0.6875rem] leading-none whitespace-nowrap tabular-nums sm:text-xs sm:leading-none">
                  {court}
                </span>
              )}
            </span>
            <button
              type="button"
              aria-label={`Table ${t.numero}, ${long ?? "libre"}`}
              aria-pressed={active}
              onClick={() => onChoisir(t.numero)}
              style={ZONES[t.numero]}
              className="table-plan absolute rounded-md active:bg-orange/25"
            />
          </div>
        );
      })}
    </div>
  );
}
