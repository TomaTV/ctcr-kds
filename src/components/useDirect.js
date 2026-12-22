"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { supabase } from "@/lib/supabase";

let canaux = 0;

// Charge `requete` puis recharge à chaque changement des `tables` en base.
// `requete` et `tables` doivent être des constantes de module.
// lien : "connexion" | "direct" | "reprise" (temps réel coupé) | "coupe"
export function useDirect(tables, requete) {
  const [donnees, setDonnees] = useState(null);
  const [lu, setLu] = useState(null);
  const [requeteOk, setRequeteOk] = useState(true);
  const [canalOk, setCanalOk] = useState(true);
  const ordre = useRef({ demande: 0, recu: 0 });

  const recharger = useCallback(() => {
    const numero = ++ordre.current.demande;
    return requete().then(({ data, error }) => {
      if (numero < ordre.current.recu) return;
      ordre.current.recu = numero;
      setRequeteOk(!error);
      if (error) return;
      setDonnees(data);
      setLu(Date.now());
    });
  }, [requete]);

  useEffect(() => {
    let attente;
    const bientot = () => {
      clearTimeout(attente);
      attente = setTimeout(recharger, 120);
    };
    const auRetour = () => document.visibilityState === "visible" && bientot();
    const coupure = () => setRequeteOk(false);

    recharger();
    const canal = supabase.channel(`direct-${++canaux}`);
    for (const table of tables)
      canal.on(
        "postgres_changes",
        { event: "*", schema: "public", table },
        bientot,
      );
    canal.subscribe((etat) => {
      setCanalOk(etat === "SUBSCRIBED");
      if (etat === "SUBSCRIBED") bientot();
    });
    // Filet de sécurité si le temps réel décroche.
    const minuteur = setInterval(recharger, 20_000);
    addEventListener("online", bientot);
    addEventListener("offline", coupure);
    document.addEventListener("visibilitychange", auRetour);
    return () => {
      clearTimeout(attente);
      clearInterval(minuteur);
      removeEventListener("online", bientot);
      removeEventListener("offline", coupure);
      document.removeEventListener("visibilitychange", auRetour);
      supabase.removeChannel(canal);
    };
  }, [tables, recharger]);

  const lien = !requeteOk
    ? "coupe"
    : !donnees
      ? "connexion"
      : canalOk
        ? "direct"
        : "reprise";
  return { donnees, lu, lien, recharger };
}

export function useMaintenant() {
  const [maintenant, setMaintenant] = useState(() => Date.now() / 60_000);
  useEffect(() => {
    const minuteur = setInterval(
      () => setMaintenant(Date.now() / 60_000),
      5_000,
    );
    return () => clearInterval(minuteur);
  }, []);
  return maintenant;
}
