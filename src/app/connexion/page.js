"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { Wordmark } from "@/components/Wordmark";
import {
  IconAlert,
  IconArrowLeft,
  IconArrowRight,
  IconBackspace,
} from "@/components/icons";

const LONGUEUR_PIN = 4;
const CHIFFRES = ["1", "2", "3", "4", "5", "6", "7", "8", "9"];
const CODES_DEMO = [
  ["Salle", "1111"],
  ["Cuisine", "2222"],
  ["Admin", "3333"],
];
const TOUCHE =
  "flex h-16 items-center justify-center rounded-2xl border-2 border-noir bg-white text-2xl font-bold tabular-nums text-noir transition-colors hover:bg-safran active:scale-[0.97] md:h-20";

export default function Connexion() {
  const router = useRouter();
  const inputRef = useRef(null);
  const [pin, setPin] = useState("");
  const [erreur, setErreur] = useState(null);
  const [envoi, setEnvoi] = useState(false);

  function modifierPin(valeur) {
    setPin(valeur);
    if (erreur) setErreur(null);
  }

  function ajouterChiffre(chiffre) {
    setPin((p) => (p.length >= LONGUEUR_PIN ? p : p + chiffre));
    if (erreur) setErreur(null);
    inputRef.current?.focus();
  }

  function retirerChiffre() {
    setPin((p) => p.slice(0, -1));
    if (erreur) setErreur(null);
    inputRef.current?.focus();
  }

  async function valider(e) {
    e.preventDefault();
    if (pin.length < LONGUEUR_PIN) {
      setErreur(`Entrez vos ${LONGUEUR_PIN} chiffres.`);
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
    <div className="flex min-h-screen flex-1 flex-col lg:grid lg:grid-cols-[1.05fr_1fr]">
      <aside className="sur-noir relative hidden overflow-hidden bg-noir p-10 text-creme lg:flex lg:flex-col lg:justify-between xl:p-14">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-28 -right-24 size-80 rounded-full bg-safran"
        />
        <Link
          href="/"
          aria-label="La Passe, accueil"
          className="w-fit rounded-sm"
        >
          <Wordmark dark className="h-14 w-auto" />
        </Link>

        <div className="relative z-10 max-w-lg">
          <p className="inline-flex w-fit items-center rounded-full bg-safran px-3 py-1 text-xs font-bold uppercase tracking-[0.16em] text-noir">
            La Passe · Outil
          </p>
          <h1 className="mt-5 font-display text-5xl font-medium leading-[0.98] tracking-tight xl:text-6xl">
            Bienvenue
            <br />à la <span className="italic text-safran">passe.</span>
          </h1>
          <p className="mt-5 max-w-md text-lg leading-relaxed text-creme">
            La salle envoie, la cuisine suit. Chaque plat arrive avec son heure
            de lancement, pour servir toute la table ensemble.
          </p>
          <div className="mt-8 flex flex-wrap gap-2">
            {["Salle", "Cuisine", "Admin"].map((role) => (
              <span
                key={role}
                className="rounded-full border border-creme/30 px-3 py-1 text-sm font-semibold text-creme"
              >
                {role}
              </span>
            ))}
          </div>
        </div>

        <p className="relative z-10 text-xs font-bold uppercase tracking-[0.16em] text-creme">
          Projet CTCR · IIM Digital School
        </p>
      </aside>

      <header className="sur-noir hidden items-center justify-between gap-6 bg-noir px-8 py-5 text-creme md:flex lg:hidden">
        <Link href="/" aria-label="La Passe, accueil" className="rounded-sm">
          <Wordmark dark className="h-11 w-auto" />
        </Link>
        <p className="text-sm font-semibold text-creme">
          La salle envoie, la cuisine suit.
        </p>
      </header>

      <main className="flex flex-1 items-center justify-center bg-creme p-5 sm:p-8">
        <div className="w-full max-w-sm md:max-w-md">
          <div className="flex items-center justify-between md:hidden">
            <Link
              href="/"
              aria-label="La Passe, accueil"
              className="rounded-sm"
            >
              <Wordmark className="h-11 w-auto" />
            </Link>
          </div>
          <Link
            href="/"
            className="mt-5 inline-flex items-center gap-2 text-sm font-bold underline-offset-4 hover:underline hover:decoration-safran hover:decoration-2 lg:mt-0"
          >
            <IconArrowLeft className="size-4" />
            Retour au site
          </Link>

          <h1 className="mt-6 font-display text-3xl font-semibold tracking-tight sm:text-4xl lg:mt-8">
            Code d’accès
          </h1>
          <p className="mt-1 leading-relaxed">
            Entrez votre code PIN pour ouvrir votre poste.
          </p>

          <form onSubmit={valider} noValidate className="mt-5">
            <div className="flex items-center justify-between gap-4">
              <label htmlFor="pin" className="text-sm font-bold">
                Code PIN · {LONGUEUR_PIN} chiffres
              </label>
              <button
                type="button"
                onClick={() => {
                  modifierPin("");
                  inputRef.current?.focus();
                }}
                className="rounded-lg px-2 py-1 text-sm font-bold underline underline-offset-4 hover:decoration-safran hover:decoration-2"
              >
                Effacer
              </button>
            </div>

            <div className="mt-2 rounded-2xl focus-within:outline-3 focus-within:outline-offset-3 focus-within:outline-noir">
              <input
                ref={inputRef}
                id="pin"
                type="password"
                inputMode="numeric"
                pattern="[0-9]*"
                autoComplete="off"
                autoFocus
                maxLength={LONGUEUR_PIN}
                value={pin}
                onChange={(e) =>
                  modifierPin(
                    e.target.value.replace(/\D/g, "").slice(0, LONGUEUR_PIN),
                  )
                }
                aria-invalid={erreur ? "true" : undefined}
                aria-describedby={erreur ? "erreur-pin" : "pin-compteur"}
                className="sr-only"
              />
              <label
                htmlFor="pin"
                aria-hidden="true"
                className="flex h-16 cursor-text items-center justify-center gap-4 rounded-2xl border-2 border-noir bg-white md:h-20"
              >
                {Array.from({ length: LONGUEUR_PIN }, (_, i) => (
                  <span
                    key={i}
                    className={`size-4 rounded-full border-2 border-noir transition-colors ${
                      i < pin.length ? "bg-noir" : ""
                    }`}
                  />
                ))}
              </label>
            </div>
            <span id="pin-compteur" role="status" className="sr-only">
              {pin.length} chiffre{pin.length > 1 ? "s" : ""} sur {LONGUEUR_PIN}
            </span>

            {erreur && (
              <p
                id="erreur-pin"
                role="alert"
                className="mt-3 flex items-start gap-2 rounded-xl border-2 border-noir bg-statut-retard px-4 py-3 font-bold text-noir"
              >
                <IconAlert className="mt-0.5 size-5 shrink-0" />
                {erreur}
              </p>
            )}

            <div
              role="group"
              aria-label="Clavier numérique"
              className="mt-3 grid grid-cols-3 gap-2.5"
            >
              {CHIFFRES.map((chiffre) => (
                <button
                  key={chiffre}
                  type="button"
                  onClick={() => ajouterChiffre(chiffre)}
                  className={TOUCHE}
                >
                  {chiffre}
                </button>
              ))}
              <button
                type="button"
                onClick={() => ajouterChiffre("0")}
                className={`${TOUCHE} col-span-2`}
              >
                0
              </button>
              <button
                type="button"
                aria-label="Supprimer le dernier chiffre"
                onClick={retirerChiffre}
                className={TOUCHE}
              >
                <IconBackspace className="size-6" />
              </button>
            </div>

            <button
              type="submit"
              disabled={envoi}
              className="mt-3 inline-flex h-20 w-full items-center justify-center gap-2 rounded-2xl border-2 border-noir bg-safran text-xl font-bold text-noir shadow-[4px_4px_0_0_#121212] transition-all hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none disabled:translate-none disabled:border-noir/30 disabled:bg-white disabled:shadow-none"
            >
              {envoi ? "Vérification…" : "Valider"}
              {!envoi && <IconArrowRight className="size-6" />}
            </button>
          </form>

          <div className="mt-6 rounded-2xl border-2 border-noir bg-white p-4">
            <p className="text-xs font-bold uppercase tracking-[0.16em]">
              Codes de démo
            </p>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {CODES_DEMO.map(([role, code]) => (
                <button
                  key={role}
                  type="button"
                  onClick={() => {
                    modifierPin(code);
                    inputRef.current?.focus();
                  }}
                  aria-label={`Utiliser le code démo ${role} : ${code}`}
                  className="rounded-xl border-2 border-noir bg-creme px-2 py-2 text-center transition-colors hover:bg-safran"
                >
                  <span className="block text-xs font-semibold">{role}</span>
                  <span className="block font-display text-lg font-bold leading-tight tabular-nums">
                    {code}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
