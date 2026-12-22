"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Quart } from "@/components/Quart";
import { Wordmark } from "@/components/Wordmark";

const LIENS = [
  ["Le service", "#service"],
  ["Le timing", "#cadran"],
  ["Les écrans", "#ecrans"],
];

export function Entete() {
  const [pose, setPose] = useState(true);

  useEffect(() => {
    const suivre = () => setPose(scrollY < 40);
    suivre();
    addEventListener("scroll", suivre, { passive: true });
    return () => removeEventListener("scroll", suivre);
  }, []);

  return (
    <header className="sticky top-3 z-40 px-3 sm:top-5">
      <div
        className={`mx-auto flex items-center justify-between gap-4 rounded-full py-2 pr-2 pl-5 transition-[max-width,background-color,box-shadow] duration-500 ease-out ${
          pose
            ? "max-w-[88rem]"
            : "max-w-4xl bg-white shadow-[0_10px_34px_-14px_rgb(0_0_0/0.3)]"
        }`}
      >
        <span className="relative">
          <Wordmark className="h-7 w-auto" />
          {/* Sur le fond orange, l'assiette du logo passe en encre. */}
          <span
            aria-hidden="true"
            className={`absolute top-[3%] left-[0.8%] aspect-square h-[94%] rounded-full bg-encre transition-opacity duration-300 ${pose ? "" : "opacity-0"}`}
          >
            <Quart />
          </span>
        </span>
        <nav
          className={`hidden gap-7 text-sm md:flex ${pose ? "font-semibold" : "font-medium text-ardoise"}`}
        >
          {LIENS.map(([nom, href]) => (
            <a key={href} href={href} className="hover:text-encre">
              {nom}
            </a>
          ))}
        </nav>
        <Link
          href="/connexion"
          className="btn btn-encre min-h-11 px-5 text-sm whitespace-nowrap"
        >
          Se connecter
        </Link>
      </div>
    </header>
  );
}
