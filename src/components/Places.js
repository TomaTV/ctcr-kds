import { Siege } from "@/components/Siege";

// La table choisie, vue de dessus : chaque place porte son numéro et ses plats.
export function Places({ table, place, compte, onPlace }) {
  const xs = [table.x, table.x + table.w, ...table.sieges.map((s) => s.x)];
  const ys = [table.y, table.y + table.h, ...table.sieges.map((s) => s.y)];
  const gauche = Math.min(...xs) - 34;
  const haut = Math.min(...ys) - 34;
  return (
    <svg
      viewBox={`${gauche} ${haut} ${Math.max(...xs) + 34 - gauche} ${Math.max(...ys) + 34 - haut}`}
      role="group"
      aria-label="Places de la table"
      className="mx-auto h-56 w-full select-none"
    >
      <rect
        x={table.x}
        y={table.y}
        width={table.w}
        height={table.h}
        rx="10"
        fill="#f4f2ee"
        stroke="#c9c9ce"
        strokeWidth="2"
      />
      {table.sieges.map((s, i) => {
        const actif = place === i;
        const n = compte[i] ?? 0;
        return (
          <g
            key={i}
            role="button"
            tabIndex={0}
            aria-pressed={actif}
            aria-label={`Place ${i + 1}, ${n} plat${n > 1 ? "s" : ""}`}
            onClick={() => onPlace(i)}
            onKeyDown={(e) => {
              if (e.key !== "Enter" && e.key !== " ") return;
              e.preventDefault();
              onPlace(i);
            }}
            className="cursor-pointer"
          >
            <Siege siege={s} />
            <circle
              cx={s.x}
              cy={s.y}
              r="14"
              fill={actif ? "#ff8a1f" : "#ffffff"}
            />
            <text
              x={s.x}
              y={s.y + 6}
              textAnchor="middle"
              fontSize="17"
              fontWeight="800"
              fill="#141414"
            >
              {i + 1}
            </text>
            {n > 0 && (
              <>
                <circle cx={s.x + 17} cy={s.y - 17} r="11" fill="#141414" />
                <text
                  x={s.x + 17}
                  y={s.y - 12}
                  textAnchor="middle"
                  fontSize="14"
                  fontWeight="800"
                  fill="#ffffff"
                >
                  {n}
                </text>
              </>
            )}
          </g>
        );
      })}
    </svg>
  );
}
