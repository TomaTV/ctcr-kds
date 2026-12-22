"use client";

import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { heureDe } from "@/lib/commandes";
import Image from "next/image";
import { Wordmark } from "@/components/Wordmark";
import {
  IconAlert,
  IconExit,
  IconFlame,
  IconSalle,
  IconSliders,
} from "@/components/icons";

const ECRANS = [
  ["salle", "Salle", IconSalle],
  ["cuisine", "Cuisine", IconFlame],
  ["admin", "Carte", IconSliders],
];

// Bandeau commun aux trois postes. L'admin peut passer d'un écran à l'autre.
export function Barre({ ecran, role, lien, lu, sombre = false, children }) {
  const [, titre, Icone] = ECRANS.find(([id]) => id === ecran);
  const quitter = () => {
    sessionStorage.removeItem("la-passe-paniers");
    supabase.auth.signOut({ scope: "local" });
  };

  return (
    <>
      <header
        className={`flex flex-wrap items-center gap-x-4 gap-y-2 px-3 py-2 sm:px-5 ${sombre ? "bg-encre" : "bg-white"}`}
      >
        {children && role !== "admin" && (
          <Image
            src={`/brand/logo-icon${sombre ? "-dark" : ""}.svg`}
            alt="La Passe"
            width={32}
            height={32}
            unoptimized
            className="size-8 sm:hidden"
          />
        )}
        <Wordmark
          dark={sombre}
          className={`h-7 w-auto ${children && role !== "admin" ? "hidden sm:block" : ""}`}
        />
        {role === "admin" ? (
          <nav
            aria-label="Écrans"
            className={`order-last flex w-full gap-1 rounded-full p-1 md:order-none md:w-auto ${sombre ? "bg-nuit" : "bg-faience"}`}
          >
            {ECRANS.map(([id, nom, Pictogramme]) => (
              <Link
                key={id}
                href={`/${id}`}
                aria-current={id === ecran ? "page" : undefined}
                className={`flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full px-4 font-semibold ${
                  id === ecran ? "bg-orange text-encre" : ""
                }`}
              >
                <Pictogramme />
                {nom}
              </Link>
            ))}
          </nav>
        ) : (
          <p className="flex items-center gap-2 rounded-full bg-orange px-4 py-2 font-semibold text-encre">
            <Icone />
            {titre}
          </p>
        )}
        <div className="ml-auto flex items-center gap-3">
          {children}
          <button
            type="button"
            onClick={quitter}
            aria-label="Changer de poste"
            className={`flex size-14 items-center justify-center gap-2 rounded-full font-semibold lg:w-auto lg:px-5 ${
              sombre ? "bg-nuit" : "bg-faience"
            }`}
          >
            <IconExit className="size-6 shrink-0" />
            <span className="hidden lg:inline">Changer de poste</span>
          </button>
        </div>
      </header>
      <div role="status">
        {lien === "coupe" && (
          <p className="flex items-center justify-center gap-2 bg-retard px-4 py-3 text-center font-semibold text-white">
            <IconAlert className="size-6 shrink-0" />
            Hors connexion.
            {lu
              ? ` Affichage de ${heureDe(lu / 60_000)}, rien ne part.`
              : " Rien à afficher pour l'instant."}
          </p>
        )}
        {lien === "reprise" && (
          <p className="bg-orange-pale px-4 py-2 text-center font-medium text-encre">
            Temps réel en reprise, mise à jour toutes les 20 secondes.
          </p>
        )}
      </div>
    </>
  );
}
