"use client";

import { useEffect, useLayoutEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { Quart } from "@/components/Quart";

// Ouvre l'écran si le code saisi sur cet onglet y donne droit, sinon renvoie au
// clavier. `children` reçoit le rôle.
export function Garde({ roles, sombre = false, children }) {
  const router = useRouter();
  const [role, setRole] = useState(null);
  const [coupe, setCoupe] = useState(false);
  const [essai, setEssai] = useState(0);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session }, error: panne }) => {
      if (panne) return setCoupe(true);
      if (!session) return router.replace("/connexion");
      supabase
        .from("sessions_acces")
        .select("role")
        .maybeSingle()
        .then(({ data, error }) => {
          if (error) setCoupe(true);
          else if (!data || !roles.includes(data.role))
            router.replace("/connexion");
          else setRole(data.role);
        });
    });
    const { data } = supabase.auth.onAuthStateChange((evenement) => {
      if (evenement === "SIGNED_OUT") router.replace("/connexion");
    });
    return () => data.subscription.unsubscribe();
  }, [router, roles, essai]);

  // Next garde les pages quittées en mémoire : on referme en partant.
  useLayoutEffect(() => () => setRole(null), []);

  if (role) return children(role);
  return (
    <div
      className={`flex flex-1 flex-col items-center justify-center gap-6 p-6 text-center ${sombre ? "sur-sombre bg-encre text-white" : ""}`}
    >
      {coupe ? (
        <>
          <p role="alert" className="text-2xl font-semibold">
            Pas de réponse du serveur.
          </p>
          <button
            type="button"
            onClick={() => {
              setCoupe(false);
              setEssai((n) => n + 1);
            }}
            className="btn btn-orange"
          >
            Réessayer
          </button>
        </>
      ) : (
        <>
          <span className="assiette-attente relative size-20 rounded-full bg-orange">
            <Quart />
          </span>
          <p role="status" className="font-medium">
            Ouverture du poste
          </p>
        </>
      )}
    </div>
  );
}
