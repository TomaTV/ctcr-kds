// Filtre à gros boutons. `choix` : [[id, nom, compte?]]
export function Onglets({ nom, choix, valeur, onChoisir, sombre = false }) {
  return (
    <div
      role="group"
      aria-label={nom}
      className={`flex gap-1 rounded-full p-1 ${sombre ? "bg-nuit" : "bg-brume"}`}
    >
      {choix.map(([id, libelle, compte]) => (
        <button
          key={id}
          type="button"
          onClick={() => onChoisir(id)}
          aria-pressed={valeur === id}
          className={`flex min-h-14 flex-auto items-center justify-center gap-1 rounded-full px-1.5 text-[0.9375rem] font-semibold transition-colors sm:gap-1.5 sm:px-5 sm:text-lg ${
            valeur === id ? "bg-white text-encre" : ""
          }`}
        >
          {libelle}
          {compte > 0 && (
            <span
              className={`rounded-full px-1.5 text-sm leading-6 sm:px-2 tabular-nums ${
                valeur === id
                  ? "bg-orange text-encre"
                  : sombre
                    ? "bg-white/15"
                    : "bg-white"
              }`}
            >
              {compte}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}
