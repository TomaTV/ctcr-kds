"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function Accueil() {
  const router = useRouter();
  const [pin, setPin] = useState("");
  const [erreur, setErreur] = useState(null);
  const [envoi, setEnvoi] = useState(false);

  async function valider(e) {
    e.preventDefault();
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
      return;
    }
    router.push("/" + role);
  }

  return (
    <main className="flex flex-1 items-center justify-center p-4">
      <form onSubmit={valider} className="flex w-full max-w-xs flex-col gap-4">
        <h1 className="text-2xl font-semibold">Code d&apos;accès</h1>
        <label className="flex flex-col gap-2">
          <span>Code PIN</span>
          <input
            type="password"
            inputMode="numeric"
            autoComplete="off"
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            className="h-14 rounded border border-noir bg-white px-4 text-2xl tracking-widest"
            required
          />
        </label>
        {erreur && (
          <p role="alert" className="font-medium">
            ✕ {erreur}
          </p>
        )}
        <button
          disabled={envoi}
          className="h-14 rounded bg-noir text-lg font-semibold text-creme disabled:opacity-60"
        >
          {envoi ? "Vérification…" : "Entrer"}
        </button>
      </form>
    </main>
  );
}
