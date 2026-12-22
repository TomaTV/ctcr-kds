// La frise : une barre par plat, toutes alignées à droite sur l'heure de service.
export function Frise({
  lignes,
  sombre = false,
  anime = false,
  vitesse = 0.14,
}) {
  if (lignes.length === 0) return null;
  const total = Math.max(...lignes.map((l) => l.prep));
  return (
    <ul className="relative space-y-3 pr-4">
      {lignes.map((l) => (
        <li key={l.id}>
          <p className="flex justify-between gap-3 text-sm">
            <span className="font-bold">
              {l.quantite} × {l.nom}
            </span>
            <span className="shrink-0 tabular-nums">{l.prep} min</span>
          </p>
          <div
            className={`mt-1 h-3 rounded-full ${sombre ? "bg-white/15" : "bg-brume/60"}`}
          >
            <div
              className={`h-full rounded-full ${sombre ? "bg-white" : "bg-orange"} ${anime ? "barre-frise" : ""}`}
              style={{
                marginLeft: `${(1 - l.prep / total) * 100}%`,
                "--duree": `${l.prep * vitesse}s`,
                "--delai": `${(total - l.prep) * vitesse}s`,
              }}
            />
          </div>
        </li>
      ))}
      <li
        aria-hidden="true"
        className={`absolute inset-y-0 right-0 !mt-0 w-1.5 rounded-full ${sombre ? "bg-white" : "bg-encre"}`}
      />
    </ul>
  );
}
