// Plats dessinés, vus de dessus. Mêmes couleurs partout : cadran, stock.
const CHAMPIGNON =
  "M-3 8v-7c-6 1-9-1-9-4 0-6 5-10 12-10s12 4 12 10c0 3-3 5-9 4v7z";
const FEUILLE = "M0-9c6 4 6 12 0 18-6-6-6-14 0-18z";

const place = (x, y, r, k = 1) =>
  `translate(${x} ${y}) rotate(${r}) scale(${k})`;

const GARNITURES = {
  risotto: (
    <>
      <circle cx="50" cy="50" r="31" fill="#f7dfa3" />
      <path
        d="M27 44c9-7 16 3 25-3s14-5 22 1M25 56c8 5 15-3 24 2s16 3 25-3M33 68c8 3 14-3 20 0s9 1 14-2"
        fill="none"
        stroke="#e8c472"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      {[
        [40, 38, -20],
        [62, 46, 30],
        [44, 62, 160],
      ].map(([x, y, r]) => (
        <path
          key={x}
          d={CHAMPIGNON}
          transform={place(x, y, r, 0.85)}
          fill="#a5673f"
          stroke="#7d4826"
          strokeWidth="1.5"
        />
      ))}
      {[
        [53, 33, 20],
        [66, 62, 80],
        [32, 52, -30],
      ].map(([x, y, r]) => (
        <path
          key={x}
          d={FEUILLE}
          transform={place(x, y, r, 0.45)}
          fill="#3f8f3a"
        />
      ))}
    </>
  ),
  margherita: (
    <>
      <circle cx="50" cy="50" r="40" fill="#e9aa56" />
      <circle cx="50" cy="50" r="32" fill="#d9401f" />
      {[
        [38, 38, 7],
        [61, 36, 6],
        [66, 57, 7],
        [48, 53, 6],
        [35, 62, 6],
        [54, 71, 5.5],
      ].map(([x, y, r]) => (
        <circle key={x} cx={x} cy={y} r={r} fill="#fff4dc" />
      ))}
      {[
        [50, 41, 40],
        [58, 62, -30],
        [35, 50, 100],
      ].map(([x, y, r]) => (
        <path
          key={x}
          d={FEUILLE}
          transform={place(x, y, r, 0.75)}
          fill="#2f7d32"
        />
      ))}
    </>
  ),
  cesar: (
    <>
      {[0, 60, 120, 180, 240, 300].map((r, i) => (
        <path
          key={r}
          d="M0 2c-13-6-15-19-9-28 4-5 14-5 18 0 6 9 4 22-9 28z"
          transform={place(50, 50, r)}
          fill={i % 2 ? "#6fae3c" : "#93c95a"}
        />
      ))}
      <circle cx="50" cy="50" r="13" fill="#b9dd7c" />
      {[
        [41, 40, 15],
        [60, 43, 50],
        [55, 61, 20],
        [38, 58, 70],
      ].map(([x, y, r]) => (
        <rect
          key={x}
          x="-4.5"
          y="-4.5"
          width="9"
          height="9"
          rx="2"
          transform={place(x, y, r)}
          fill="#d9953f"
        />
      ))}
      <path
        d="M47 48l9 2M49 32l7 4M64 55l6-5M32 48l5 5"
        stroke="#fff4dc"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
    </>
  ),
  burrata: (
    <>
      {[0, 45, 90, 135, 180, 225, 270, 315].map((r, i) => (
        <circle
          key={r}
          cx="50"
          cy="25"
          r="9"
          transform={`rotate(${r} 50 50)`}
          fill={["#d9401f", "#f08a24", "#c42a1c"][i % 3]}
        />
      ))}
      <circle cx="50" cy="50" r="18" fill="#fffaf0" />
      <path
        d="M50 42c-5 2-5 7 0 8s5 6 0 8"
        fill="none"
        stroke="#e6dcc6"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      {[
        [66, 38, 40],
        [33, 60, -140],
      ].map(([x, y, r]) => (
        <path
          key={x}
          d={FEUILLE}
          transform={place(x, y, r, 0.9)}
          fill="#2f7d32"
        />
      ))}
    </>
  ),
};

export function PlatDessin({ id, className = "" }) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" className={className}>
      <circle cx="50" cy="50" r="50" fill="#fff" />
      <circle cx="50" cy="50" r="39" fill="#efeff1" />
      {GARNITURES[id]}
    </svg>
  );
}
