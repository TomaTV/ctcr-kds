"use client";

import { useEffect, useRef } from "react";
import { IconMinus, IconPlus } from "@/components/icons";

// Un appui change de 1, un appui maintenu fait défiler.
function Touche({ libelle, disabled, onAppui, children }) {
  const minuteur = useRef(null);
  const defile = useRef(false);
  const appui = useRef(onAppui);
  useEffect(() => {
    appui.current = disabled ? () => {} : onAppui;
  });
  useEffect(() => () => clearTimeout(minuteur.current), []);

  const relacher = () => clearTimeout(minuteur.current);
  const maintenir = () => {
    defile.current = false;
    const repeter = (delai) => {
      minuteur.current = setTimeout(() => {
        defile.current = true;
        appui.current();
        repeter(110);
      }, delai);
    };
    repeter(450);
  };

  return (
    <button
      type="button"
      aria-label={libelle}
      disabled={disabled}
      onPointerDown={maintenir}
      onPointerUp={relacher}
      onPointerLeave={relacher}
      onPointerCancel={relacher}
      onContextMenu={(e) => e.preventDefault()}
      onClick={() => {
        if (!defile.current) onAppui();
        defile.current = false;
      }}
      className="flex size-14 shrink-0 touch-manipulation items-center justify-center rounded-full bg-faience select-none active:bg-orange disabled:opacity-35"
    >
      {children}
    </button>
  );
}

export function Compteur({ nom, valeur, unite, min = 0, max, onChanger }) {
  return (
    <div className="flex items-center">
      <Touche
        libelle={`${nom} : moins`}
        disabled={valeur <= min}
        onAppui={() => onChanger(-1)}
      >
        <IconMinus className="size-7" />
      </Touche>
      <span className="min-w-13 text-center text-2xl font-semibold tabular-nums">
        {valeur}
        {unite && (
          <span className="block text-xs font-medium text-ardoise">
            {unite}
          </span>
        )}
      </span>
      <Touche
        libelle={`${nom} : plus`}
        disabled={max !== undefined && valeur >= max}
        onAppui={() => onChanger(1)}
      >
        <IconPlus className="size-7" />
      </Touche>
    </div>
  );
}
