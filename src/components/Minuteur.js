import { Quart } from "@/components/Quart";

// L'assiette du logo, en grand : un minuteur gradué à la minute.
export function Minuteur() {
  return (
    <div
      aria-hidden="true"
      className="minuteur relative mx-auto aspect-square w-full max-w-96 lg:w-96"
    >
      <svg viewBox="0 0 100 100" className="absolute inset-0 size-full">
        {Array.from({ length: 60 }, (_, i) => (
          <line
            key={i}
            x1="50"
            x2="50"
            y1="0.5"
            y2={i % 5 ? 2.5 : 5}
            stroke="currentColor"
            strokeWidth={i % 5 ? 0.4 : 0.9}
            strokeLinecap="round"
            transform={`rotate(${i * 6} 50 50)`}
          />
        ))}
      </svg>
      <span className="absolute inset-[9%] rounded-full bg-encre">
        <Quart />
      </span>
    </div>
  );
}
