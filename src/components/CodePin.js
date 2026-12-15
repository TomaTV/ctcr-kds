"use client";

import { useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { IconAlert, IconArrowRight, IconBackspace } from "@/components/icons";

const LONGUEUR = 4;
const CHIFFRES = ["1", "2", "3", "4", "5", "6", "7", "8", "9"];
const TOUCHE =
  "flex h-20 items-center justify-center rounded-md border-[3px] border-noir bg-white lp-texte-2xl font-bold tabular-nums text-noir transition-colors hover:bg-safran active:scale-[0.97]";

export function CodePin({ codes = [], codesClassName = "", className = "" }) {
  const router = useRouter();
  const id = useId();
  const inputRef = useRef(null);
  const [pin, setPin] = useState("");
  const [erreur, setErreur] = useState(null);
  const [envoi, setEnvoi] = useState(false);

  function saisir(valeur) {
    setPin(valeur);
    if (erreur) setErreur(null);
  }

  function ajouter(chiffre) {
    setPin((p) => (p.length >= LONGUEUR ? p : p + chiffre));
    if (erreur) setErreur(null);
    inputRef.current?.focus();
  }

  function retirer() {
    setPin((p) => p.slice(0, -1));
    if (erreur) setErreur(null);
    inputRef.current?.focus();
  }

  async function valider(e) {
    e.preventDefault();
    if (pin.length < LONGUEUR) {
      setErreur(`Entrez vos ${LONGUEUR} chiffres.`);
      inputRef.current?.focus();
      return;
    }
    setEnvoi(true);
    setErreur(null);
    const { data: session } = await supabase.auth.getSession();
    if (!session.session) {
      const { error } = await supabase.auth.signInAnonymously();
      if (error) {
        setErreur("Connexion impossible : " + error.message);
        setEnvoi(false);
        return;
      }
    }
    const { data: role, error } = await supabase.rpc("deverrouiller", {
      p_pin: pin,
    });
    setEnvoi(false);
    if (error) {
      setErreur(error.message);
      setPin("");
      inputRef.current?.focus();
      return;
    }
    router.push("/" + role);
  }

  return (
    <form onSubmit={valider} noValidate className={className}>
      <div className="flex items-center justify-between gap-4">
        <label htmlFor={id} className="text-sm font-bold">
          Code PIN · {LONGUEUR} chiffres
        </label>
        <button
          type="button"
          onClick={() => {
            saisir("");
            inputRef.current?.focus();
          }}
          className="min-h-11 rounded-md px-3 text-sm font-bold underline underline-offset-4 hover:decoration-safran hover:decoration-2"
        >
          Effacer
        </button>
      </div>

      <div className="mt-2 rounded-md focus-within:outline-4 focus-within:outline-offset-4 focus-within:outline-noir">
        <input
          ref={inputRef}
          id={id}
          type="password"
          inputMode="numeric"
          pattern="[0-9]*"
          autoComplete="off"
          maxLength={LONGUEUR}
          value={pin}
          onChange={(e) =>
            saisir(e.target.value.replace(/\D/g, "").slice(0, LONGUEUR))
          }
          aria-invalid={erreur ? "true" : undefined}
          aria-describedby={erreur ? `${id}-erreur` : `${id}-compteur`}
          className="sr-only"
        />
        <label
          htmlFor={id}
          aria-hidden="true"
          className="flex h-20 cursor-text items-center justify-center gap-4 rounded-md border-[3px] border-noir bg-white"
        >
          {Array.from({ length: LONGUEUR }, (_, i) => (
            <span
              key={i}
              className={`size-5 rounded-full border-[3px] border-noir transition-colors ${
                i < pin.length ? "bg-noir" : ""
              }`}
            />
          ))}
        </label>
      </div>
      <span id={`${id}-compteur`} role="status" className="sr-only">
        {pin.length} chiffre{pin.length > 1 ? "s" : ""} sur {LONGUEUR}
      </span>

      {erreur && (
        <p
          id={`${id}-erreur`}
          role="alert"
          className="mt-3 flex items-start gap-2 rounded-md border-2 border-noir bg-statut-retard px-4 py-3 font-bold text-noir"
        >
          <IconAlert className="mt-0.5 size-6 shrink-0" />
          {erreur}
        </p>
      )}

      <div
        role="group"
        aria-label="Clavier numérique"
        className="mt-3 grid grid-cols-3 gap-3"
      >
        {CHIFFRES.map((chiffre) => (
          <button
            key={chiffre}
            type="button"
            onClick={() => ajouter(chiffre)}
            className={TOUCHE}
          >
            {chiffre}
          </button>
        ))}
        <button
          type="button"
          onClick={() => ajouter("0")}
          className={`${TOUCHE} col-span-2`}
        >
          0
        </button>
        <button
          type="button"
          onClick={retirer}
          aria-label="Supprimer le dernier chiffre"
          className={TOUCHE}
        >
          <IconBackspace className="size-7" />
        </button>
      </div>

      <button
        type="submit"
        disabled={envoi}
        className="mt-3 flex h-24 w-full items-center justify-center gap-3 rounded-md border-[3px] border-noir bg-safran lp-texte-2xl font-bold text-noir shadow-[6px_6px_0_0_#121212] transition-all hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-[3px_3px_0_0_#121212] active:translate-x-1 active:translate-y-1 active:shadow-none disabled:translate-none disabled:border-noir/30 disabled:bg-white disabled:shadow-none"
      >
        {envoi ? "Vérification…" : "Valider"}
        {!envoi && <IconArrowRight className="size-7" />}
      </button>

      {codes.length > 0 && (
        <div
          className={`mt-6 rounded-md border-2 border-noir bg-white p-4 ${codesClassName}`}
        >
          <p className="text-xs font-bold uppercase tracking-[0.14em]">
            Codes de démo
          </p>
          <div className="mt-3 grid grid-cols-3 gap-2">
            {codes.map(([role, code]) => (
              <button
                key={role}
                type="button"
                onClick={() => {
                  saisir(code);
                  inputRef.current?.focus();
                }}
                aria-label={`Utiliser le code démo ${role} : ${code}`}
                className="rounded-md border-2 border-noir bg-creme px-2 py-2 text-center transition-colors hover:bg-safran"
              >
                <span className="block text-xs font-semibold">{role}</span>
                <span className="block text-lg font-bold leading-tight tabular-nums">
                  {code}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </form>
  );
}
