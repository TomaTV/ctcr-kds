import { Siege } from "@/components/Siege";
import { PLAN } from "@/lib/plan";

export const ETATS_TABLE = {
  libre: ["Libre", null, "#141414"],
  cuisine: ["En cuisine", "#141414", "#ffffff"],
  pret: ["À servir", "#3ddc91", "#141414"],
  servie: ["Servie", "#ffd2a3", "#141414"],
};

function Decor() {
  const repere = { fill: "#54565c", fontSize: 22, textAnchor: "middle" };
  return (
    <g aria-hidden="true">
      <rect
        x="4"
        y="4"
        width="712"
        height="952"
        rx="32"
        fill="#ffffff"
        stroke="#e4e4e7"
        strokeWidth="4"
      />
      <rect x="40" y="36" width="640" height="60" rx="30" fill="#141414" />
      <text
        x="360"
        y="74"
        textAnchor="middle"
        fill="#ffffff"
        fontSize="22"
        fontWeight="700"
      >
        Cuisine et passe
      </text>
      <text x="360" y="930" {...repere}>
        Entrée
      </text>
    </g>
  );
}

export function PlanSalle({ etats, choisie, onChoisir }) {
  return (
    <svg
      viewBox="0 0 720 960"
      role="group"
      aria-label="Plan de la salle"
      className="h-auto w-full select-none"
    >
      <Decor />
      {PLAN.map((t) => {
        const etat = etats[t.numero] ?? "libre";
        const [libelle, fond, encre] = ETATS_TABLE[etat];
        const texte = encre;
        const actif = choisie === t.numero;
        const cx = t.x + t.w / 2;
        const cy = t.y + t.h / 2;
        return (
          <g
            key={t.numero}
            role={onChoisir ? "button" : undefined}
            tabIndex={onChoisir ? 0 : undefined}
            aria-pressed={onChoisir ? actif : undefined}
            aria-label={`Table ${t.numero}, ${t.sieges.length} places, ${libelle}`}
            onClick={onChoisir && (() => onChoisir(t.numero))}
            onKeyDown={
              onChoisir &&
              ((e) => {
                if (e.key !== "Enter" && e.key !== " ") return;
                e.preventDefault();
                onChoisir(t.numero);
              })
            }
            className={onChoisir ? "cursor-pointer" : ""}
          >
            {t.sieges.map((s, i) => (
              <Siege key={i} siege={s} />
            ))}
            <rect
              x={t.x}
              y={t.y}
              width={t.w}
              height={t.h}
              rx="22"
              fill={fond ?? "#ffffff"}
              stroke={actif ? "#ff8a1f" : fond ? "none" : "#d4d4d8"}
              strokeWidth={actif ? 10 : 4}
            />
            <text
              x={cx}
              y={cy + (etat === "libre" ? 11 : 1)}
              textAnchor="middle"
              fill={texte}
              fontSize="32"
              fontWeight="800"
            >
              {t.numero}
            </text>
            {etat !== "libre" && (
              <text
                x={cx}
                y={cy + 22}
                textAnchor="middle"
                fill={texte}
                fontSize={t.w < 80 ? 13 : 16}
                fontWeight="700"
              >
                {libelle}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}
