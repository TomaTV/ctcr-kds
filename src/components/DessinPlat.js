import { PlatDessin } from "@/components/PlatDessin";

const FEUILLE = "M0-9c6 4 6 12 0 18-6-6-6-14 0-18z";
const place = (x, y, r = 0, k = 1) =>
  `translate(${x} ${y}) rotate(${r}) scale(${k})`;

const Feuille = ({ x, y, r, k = 0.7, fill = "#2f7d32" }) => (
  <path d={FEUILLE} transform={place(x, y, r, k)} fill={fill} />
);

const Ronds = ({ points, r, ...props }) =>
  points.map(([x, y]) => (
    <circle key={`${x}-${y}`} cx={x} cy={y} r={r} {...props} />
  ));

const Pizza = ({ sauce = "#d9401f", children }) => (
  <>
    <circle cx="50" cy="50" r="40" fill="#e9aa56" />
    <circle cx="50" cy="50" r="32" fill={sauce} />
    {children}
  </>
);

const Pates = ({ couleur, ombre }) => (
  <>
    <circle cx="50" cy="50" r="30" fill={couleur} />
    <path
      d="M24 44c10-12 24 6 38-6 8-6 14 0 16 6M22 54c12 10 20-8 34 2 10 7 18 0 22-4M30 66c10-8 18 6 40-4M34 32c8 6 20-4 32 0M50 50m-10 0a10 10 0 1 1 10 10a7 7 0 1 1-6-9"
      fill="none"
      stroke={ombre}
      strokeWidth="3"
      strokeLinecap="round"
    />
  </>
);

const DESSINS = {
  "Bruschetta tomate basilic": [
    [38, 40, -18],
    [60, 60, -18],
  ].map(([x, y, r]) => (
    <g key={x} transform={place(x, y, r)}>
      <rect x="-24" y="-12" width="48" height="24" rx="11" fill="#c98a3f" />
      <rect x="-20" y="-9" width="40" height="18" rx="8" fill="#f0cf95" />
      <Ronds
        points={[
          [-11, -1],
          [1, 2],
          [12, -2],
        ]}
        r="5.5"
        fill="#d9401f"
      />
      <Feuille x={-5} y={-3} r={60} k={0.55} />
      <Feuille x={7} y={3} r={-40} k={0.55} />
    </g>
  )),
  "Carpaccio de bœuf": (
    <>
      {[0, 60, 120, 180, 240, 300].map((r, i) => (
        <ellipse
          key={r}
          cx="50"
          cy="33"
          rx="14"
          ry="12"
          transform={`rotate(${r} 50 50)`}
          fill={i % 2 ? "#b3283a" : "#c94255"}
        />
      ))}
      <circle cx="50" cy="50" r="10" fill="#a51f31" />
      <path
        d="M36 38l9 4M60 34l6 7M62 60l-9 4M36 60l7 5"
        stroke="#fff4dc"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <Feuille x={50} y={48} r={20} />
      <Feuille x={57} y={54} r={110} />
      <Feuille x={43} y={54} r={-70} />
    </>
  ),
  "Pizza Regina": (
    <Pizza>
      <Ronds
        points={[
          [38, 36],
          [64, 42],
          [44, 64],
        ]}
        r="8"
        fill="#f3b8ae"
      />
      {[
        [54, 32, 10],
        [66, 60, 80],
        [33, 53, -30],
        [52, 50, 150],
      ].map(([x, y, r]) => (
        <path
          key={x}
          d="M-2.5 7v-6c-5 1-7-1-7-3 0-5 4-8 9.5-8s9.5 3 9.5 8c0 2-2 4-7 3v6z"
          transform={place(x, y, r, 0.8)}
          fill="#fff4dc"
          stroke="#c79a6b"
          strokeWidth="1.5"
        />
      ))}
    </Pizza>
  ),
  "Pizza 4 fromages": (
    <Pizza sauce="#f6d98a">
      <Ronds
        points={[
          [38, 38],
          [62, 36],
          [58, 64],
        ]}
        r="8"
        fill="#fff6df"
      />
      <Ronds
        points={[
          [50, 48],
          [36, 60],
          [70, 52],
        ]}
        r="5"
        fill="#eeb63f"
      />
      <Ronds
        points={[
          [50, 30],
          [46, 70],
          [30, 48],
          [64, 47],
        ]}
        r="2.5"
        fill="#6f8f8d"
      />
    </Pizza>
  ),
  "Pizza Calzone": (
    <>
      <path d="M14 58a36 36 0 0 1 72 0c0 9-72 9-72 0z" fill="#e9aa56" />
      <path d="M23 54a27 27 0 0 1 54 0c-8 4-46 4-54 0z" fill="#f2c47c" />
      <path
        d="M20 60l3 5M31 62l2 6M43 63l1 6M56 63l0 6M68 62l-2 6M79 60l-3 5"
        stroke="#c07f34"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      <path
        d="M40 38l6 8M54 36l5 8"
        stroke="#c07f34"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </>
  ),
  "Pizza Diavola": (
    <Pizza>
      <Ronds
        points={[
          [40, 36],
          [62, 40],
          [34, 56],
          [54, 56],
          [66, 62],
          [48, 72],
        ]}
        r="7"
        fill="#8f1d14"
        stroke="#f0a07f"
        strokeWidth="1.5"
      />
      <path
        d="M50 28c5 1 7 4 6 8M46 47c-5 0-8 2-8 5"
        fill="none"
        stroke="#ffcf5c"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </Pizza>
  ),
  "Tagliatelles carbonara": (
    <>
      <Pates couleur="#f6dc92" ombre="#dfb654" />
      {[
        [38, 38, 20],
        [63, 42, -30],
        [42, 63, 70],
        [64, 62, 10],
      ].map(([x, y, r]) => (
        <rect
          key={y}
          x="-5"
          y="-3"
          width="10"
          height="6"
          rx="2"
          transform={place(x, y, r)}
          fill="#d0705c"
        />
      ))}
      <circle cx="51" cy="51" r="8" fill="#fff6df" />
      <circle cx="51" cy="51" r="5" fill="#f08a24" />
    </>
  ),
  "Penne all'arrabbiata": (
    <>
      <circle cx="50" cy="50" r="31" fill="#d9401f" />
      {[
        [36, 40, 30],
        [55, 33, -20],
        [66, 48, 70],
        [47, 50, -50],
        [33, 58, 100],
        [58, 64, 20],
        [45, 70, -10],
      ].map(([x, y, r]) => (
        <rect
          key={x}
          x="-9"
          y="-3.5"
          width="18"
          height="7"
          rx="2"
          transform={place(x, y, r)}
          fill="#f6c06a"
          stroke="#d9822f"
          strokeWidth="1.5"
        />
      ))}
      <Feuille x={52} y={46} r={30} />
      <Feuille x={64} y={60} r={-60} k={0.6} />
    </>
  ),
  "Lasagnes à la bolognaise": (
    <>
      <rect x="25" y="29" width="50" height="42" rx="7" fill="#b5381f" />
      <rect x="25" y="29" width="50" height="33" rx="7" fill="#f3c566" />
      <path
        d="M30 40c8-6 14 5 22-1s12-2 17 2M31 52c9 4 14-6 22 0s12 2 16-2"
        fill="none"
        stroke="#d9772b"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <path
        d="M29 66.500h42"
        stroke="#f6dc92"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <Feuille x={50} y={45} r={50} k={0.9} />
    </>
  ),
  "Escalope milanaise": (
    <>
      <path
        d="M22 48c2-16 20-22 34-18s24 14 20 27-20 16-32 12-24-9-22-21z"
        fill="#d9953f"
      />
      <path
        d="M29 48c2-11 15-15 26-12s18 10 15 19-15 11-24 8-18-6-17-15z"
        fill="#eab35f"
      />
      <Ronds
        points={[
          [38, 45],
          [48, 54],
          [59, 43],
          [62, 55],
          [47, 41],
        ]}
        r="1.8"
        fill="#b8752b"
      />
      <path d="M58 70a14 14 0 0 1 24-14z" fill="#f7d534" />
      <path d="M61.5 66.5a10 10 0 0 1 16-9.5z" fill="#fdf0a3" />
    </>
  ),
  Tiramisu: (
    <>
      <rect x="27" y="30" width="46" height="40" rx="6" fill="#fff4dc" />
      <rect x="27" y="30" width="46" height="26" rx="6" fill="#6b3f22" />
      <path d="M27 63h46" stroke="#b98350" strokeWidth="4" />
      <Ronds
        points={[
          [35, 38],
          [45, 46],
          [56, 37],
          [66, 47],
          [52, 50],
        ]}
        r="2.2"
        fill="#9a6440"
      />
    </>
  ),
  "Panna cotta fruits rouges": (
    <>
      <circle cx="50" cy="50" r="28" fill="#fff9ee" />
      <circle
        cx="50"
        cy="50"
        r="28"
        fill="none"
        stroke="#ecdcc2"
        strokeWidth="2"
      />
      <path d="M34 46c3-12 26-15 32-4s-1 24-13 25-22-9-19-21z" fill="#c42a4a" />
      <Ronds
        points={[
          [44, 45],
          [56, 43],
          [51, 56],
        ]}
        r="6"
        fill="#7d1230"
      />
      <Feuille x={61} y={56} r={-50} k={0.6} />
    </>
  ),
  "Café gourmand": (
    <>
      <circle cx="42" cy="46" r="20" fill="#fff" />
      <path d="M61 40c9-3 11 9 1 9" fill="none" stroke="#fff" strokeWidth="5" />
      <circle cx="42" cy="46" r="15" fill="#5a3420" />
      <path
        d="M34 46c2-7 12-8 15-2"
        fill="none"
        stroke="#b98350"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <rect
        x="-8"
        y="-8"
        width="16"
        height="16"
        rx="3"
        transform={place(67, 65, 20)}
        fill="#7a4526"
      />
      <circle cx="42" cy="75" r="7" fill="#c42a4a" />
    </>
  ),
};

const EXISTANTS = {
  "Risotto aux champignons": "risotto",
  "Pizza Margherita": "margherita",
  "Salade César": "cesar",
  "Burrata et tomates anciennes": "burrata",
};

// Un dessin par plat de la carte de démo ; assiette nue pour un plat inconnu.
export function DessinPlat({ nom, className = "" }) {
  if (EXISTANTS[nom])
    return <PlatDessin id={EXISTANTS[nom]} className={className} />;
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" className={className}>
      <circle cx="50" cy="50" r="50" fill="#fff" />
      <circle cx="50" cy="50" r="39" fill="#efeff1" />
      {DESSINS[nom]}
    </svg>
  );
}
