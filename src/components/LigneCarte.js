"use client";

import { useId, useState } from "react";
import { Compteur } from "@/components/Compteur";
import { DessinPlat } from "@/components/DessinPlat";
import { prix } from "@/components/Plat";
import { IconAlert, IconBan, IconChevron } from "@/components/icons";

const ACTION =
  "flex min-h-14 flex-1 items-center justify-center rounded-full px-4 text-center leading-tight font-semibold";

function Etat({ plat, stock, bas }) {
  const base = "flex items-center gap-1 font-semibold text-encre";
  if (!plat.actif)
    return (
      <span className={base}>
        <IconBan className="size-4" />
        Hors carte
      </span>
    );
  if (stock === 0)
    return (
      <span className="flex w-fit items-center gap-1 rounded-full bg-retard px-2 py-0.5 font-semibold text-white">
        <IconBan className="size-4" />
        Rupture
      </span>
    );
  if (stock !== null && stock <= bas)
    return (
      <span className={base}>
        <IconAlert className="size-4" />
        Bientôt fini
      </span>
    );
  return <span className="text-ardoise">{prix(plat.prix_cents)}</span>;
}

// Le stock se règle d'un appui ; le reste s'ouvre en touchant le plat.
export function LigneCarte({
  plat,
  stock,
  prep,
  enregistre,
  bas,
  onStock,
  onPrep,
  onRupture,
  onSuivi,
  onActif,
}) {
  const id = useId();
  const [ouvert, setOuvert] = useState(false);
  return (
    <li
      className={`rounded-[1.5rem] p-2 ${plat.actif ? "bg-white" : "border-2 border-dashed border-ardoise/40"}`}
    >
      <div className="flex items-center gap-1">
        <button
          type="button"
          aria-expanded={ouvert}
          aria-controls={id}
          onClick={() => setOuvert((o) => !o)}
          className="flex min-h-16 min-w-0 flex-1 items-center gap-2.5 rounded-[1.1rem] pl-1 text-left"
        >
          <DessinPlat
            nom={plat.nom}
            className={`size-11 shrink-0 rounded-full ${plat.actif ? "" : "opacity-40 grayscale"}`}
          />
          <span className="min-w-0 flex-1 text-sm">
            <span className="mb-0.5 block text-base leading-tight font-semibold">
              {plat.nom}
            </span>
            <span className="flex items-center gap-1">
              <Etat plat={plat} stock={stock} bas={bas} />
              <IconChevron
                className={`size-5 shrink-0 text-ardoise transition-transform ${ouvert ? "rotate-180" : ""}`}
              />
            </span>
          </span>
        </button>
        {stock === null ? (
          <button
            type="button"
            onClick={() => onSuivi(true)}
            className="min-h-14 rounded-full bg-faience px-4 text-sm leading-tight font-semibold"
          >
            Suivre le stock
          </button>
        ) : (
          <Compteur
            nom={`Stock, ${plat.nom}`}
            valeur={stock}
            onChanger={onStock}
          />
        )}
      </div>

      {ouvert && (
        <div id={id} className="mt-1 border-t border-brume px-1 pt-3 pb-1">
          <div className="flex items-center justify-between gap-3">
            <p className="font-semibold">Temps de préparation</p>
            <Compteur
              nom={`Préparation, ${plat.nom}`}
              valeur={prep}
              unite="min"
              min={1}
              onChanger={onPrep}
            />
          </div>
          <div className="mt-3 flex gap-2">
            {stock !== null && stock > 0 && (
              <button
                type="button"
                onClick={onRupture}
                className={`${ACTION} bg-retard text-white`}
              >
                Rupture
              </button>
            )}
            {stock !== null && (
              <button
                type="button"
                onClick={() => onSuivi(false)}
                className={`${ACTION} bg-faience`}
              >
                Ne plus suivre
              </button>
            )}
            <button
              type="button"
              onClick={() => onActif(!plat.actif)}
              className={`${ACTION} ${plat.actif ? "bg-faience" : "bg-orange"}`}
            >
              {plat.actif ? "Retirer de la carte" : "Remettre à la carte"}
            </button>
          </div>
        </div>
      )}
      <span role="status" className="sr-only">
        {enregistre ? "" : "Enregistrement"}
      </span>
    </li>
  );
}
