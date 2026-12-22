"use client";

import { useEffect } from "react";
import { IconAlert, IconCheck, IconUndo } from "@/components/icons";

const DUREE = 9_000;

// Retour après une action, avec « Annuler » si c'est possible. Une erreur reste
// affichée jusqu'à ce qu'on la ferme.
export function Avis({ avis, onFermer, className = "" }) {
  useEffect(() => {
    if (!avis || avis.erreur) return;
    const fin = setTimeout(onFermer, DUREE);
    return () => clearTimeout(fin);
  }, [avis, onFermer]);

  return (
    <div
      role="status"
      className={`pointer-events-none fixed inset-x-3 z-40 flex justify-center ${className}`}
    >
      {avis && (
        <div
          className={`pointer-events-auto flex min-h-16 w-full max-w-xl items-center gap-3 rounded-[1.75rem] p-1.5 pl-5 font-semibold shadow-[0_12px_40px_-12px_rgb(0_0_0/0.45)] ${
            avis.erreur ? "bg-retard text-white" : "bg-pret text-encre"
          }`}
        >
          {avis.erreur ? (
            <IconAlert className="size-6 shrink-0" />
          ) : (
            <IconCheck className="size-6 shrink-0" />
          )}
          <p className="flex-1 py-2 leading-snug">{avis.texte}</p>
          <button
            type="button"
            onClick={avis.annuler ?? onFermer}
            className={`flex min-h-14 shrink-0 items-center gap-2 rounded-full px-5 ${
              avis.erreur ? "bg-white text-encre" : "bg-encre text-white"
            }`}
          >
            {avis.annuler && <IconUndo />}
            {avis.annuler ? "Annuler" : "Fermer"}
          </button>
        </div>
      )}
    </div>
  );
}
