"use client";

import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { enClair } from "@/lib/donnees";
import { Quart } from "@/components/Quart";
import { Wordmark } from "@/components/Wordmark";
import {
  IconAlert,
  IconArrowLeft,
  IconBackspace,
  IconFlame,
  IconSalle,
  IconSliders,
} from "@/components/icons";

const LONGUEUR = 4;
const TOUCHES = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "retour", "0"];
const DEMO = [
  ["Salle", "1111", IconSalle],
  ["Cuisine", "2222", IconFlame],
  ["Admin", "3333", IconSliders],
];
const TOUCHE =
  "flex min-h-16 flex-1 touch-manipulation items-center justify-center rounded-[1.25rem] bg-faience text-3xl font-semibold tabular-nums select-none active:bg-orange disabled:opacity-50 sm:min-h-20";

async function ouvrir(pin) {
  const { data } = await supabase.auth.getSession();
  if (!data.session) {
    const { error } = await supabase.auth.signInAnonymously();
    if (error) return { error };
  }
  return supabase.rpc("deverrouiller", { p_pin: pin });
}

export function CodePin() {
  const router = useRouter();
  const [pin, setPin] = useState("");
  const [erreur, setErreur] = useState(null);
  const [envoi, setEnvoi] = useState(false);
  const saisie = useRef("");

  const poser = (valeur) => {
    saisie.current = valeur;
    setPin(valeur);
  };

  async function valider(code) {
    setEnvoi(true);
    const { data: role, error } = await ouvrir(code);
    if (!error) return router.push("/" + role);
    setEnvoi(false);
    poser("");
    setErreur(
      error.message === "Code incorrect"
        ? "Code incorrect, réessayez."
        : enClair(error),
    );
  }

  function saisir(code) {
    if (envoi) return;
    setErreur(null);
    poser(code);
    if (code.length === LONGUEUR) valider(code);
  }

  const touche = (t) => {
    const actuel = saisie.current;
    if (t === "retour") saisir(actuel.slice(0, -1));
    else if (actuel.length < LONGUEUR) saisir(actuel + t);
  };
  const auClavier = useRef(touche);
  useEffect(() => {
    auClavier.current = touche;
  });

  useEffect(() => {
    const ecouter = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (/^\d$/.test(e.key)) auClavier.current(e.key);
      if (e.key === "Backspace") auClavier.current("retour");
    };
    addEventListener("keydown", ecouter);
    return () => removeEventListener("keydown", ecouter);
  }, []);

  // Next garde la page en mémoire : le clavier doit être vide au retour.
  useLayoutEffect(
    () => () => {
      saisie.current = "";
      setPin("");
      setEnvoi(false);
      setErreur(null);
    },
    [],
  );

  return (
    <div className="grid min-h-dvh flex-1 grid-rows-[1fr_auto] gap-3 bg-white p-3 lg:grid-cols-[1.1fr_1fr] lg:grid-rows-1">
      <section className="flex flex-col rounded-[2rem] bg-orange p-5 sm:p-8">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            aria-label="Retour à l'accueil"
            className="flex size-12 items-center justify-center rounded-full bg-encre text-white"
          >
            <IconArrowLeft className="size-6" />
          </Link>
          <span className="relative">
            <Wordmark className="h-7 w-auto" />
            <span
              aria-hidden="true"
              className="absolute top-[3%] left-[0.8%] aspect-square h-[94%] rounded-full bg-encre"
            >
              <Quart />
            </span>
          </span>
        </div>
        <div className="flex flex-1 flex-col items-center justify-center gap-5 py-5 text-center">
          {/* L'assiette du logo : un quart par chiffre. */}
          <span
            className={`assiette-pin relative size-28 rounded-full bg-encre sm:size-44 lg:size-64 ${erreur ? "refus" : ""} ${envoi ? "assiette-attente" : ""}`}
          >
            <span className="absolute inset-[11.67%] rounded-full bg-white/15" />
            <Quart
              part={pin.length / LONGUEUR}
              className={pin ? "" : "opacity-0"}
            />
          </span>
          <div>
            <h1 className="text-3xl leading-none font-semibold tracking-tight sm:text-5xl">
              Ouvrir un poste
            </h1>
            <p
              role="status"
              className="mt-3 flex min-h-11 items-center justify-center text-lg font-medium"
            >
              {erreur ? (
                <span className="flex items-center gap-2 rounded-full bg-retard px-5 py-2 font-semibold text-white">
                  <IconAlert className="size-6 shrink-0" />
                  {erreur}
                </span>
              ) : envoi ? (
                "Vérification du code"
              ) : pin ? (
                `${pin.length} sur ${LONGUEUR}`
              ) : (
                `Votre code à ${LONGUEUR} chiffres`
              )}
            </p>
          </div>
        </div>
      </section>

      <section className="flex flex-col justify-center gap-3 lg:px-10">
        <div
          role="group"
          aria-label="Clavier du code"
          className="mx-auto grid w-full max-w-xl grid-cols-3 gap-2 sm:gap-3"
        >
          {TOUCHES.map((t) => (
            <button
              key={t}
              type="button"
              disabled={envoi}
              onClick={() => touche(t)}
              aria-label={t === "retour" ? "Effacer le dernier chiffre" : t}
              className={`${TOUCHE} ${t === "0" ? "col-span-2" : ""}`}
            >
              {t === "retour" ? <IconBackspace className="size-8" /> : t}
            </button>
          ))}
        </div>
        <div className="mx-auto w-full max-w-xl border-t border-brume pt-3">
          <p className="mb-2 text-center text-sm font-medium text-ardoise">
            Codes de démo, un appui suffit
          </p>
          <div className="grid grid-cols-3 gap-2 sm:gap-3">
            {DEMO.map(([nom, code, Icone]) => (
              <button
                key={nom}
                type="button"
                disabled={envoi}
                onClick={() => saisir(code)}
                className="flex min-h-16 touch-manipulation flex-col items-center justify-center rounded-[1.25rem] bg-orange-pale font-semibold active:bg-orange disabled:opacity-50"
              >
                <span className="flex items-center gap-1.5">
                  <Icone />
                  {nom}
                </span>
                <span className="text-sm font-medium tabular-nums">{code}</span>
              </button>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
