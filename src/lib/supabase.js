import { createClient } from "@supabase/supabase-js";

// Une session par onglet : on peut ouvrir la salle et la cuisine côte à côte
// dans le même navigateur. La clé est unique pour que les onglets ne se
// transmettent pas leur session (auth-js la diffuse entre onglets de même clé).
function cleOnglet() {
  const cle =
    sessionStorage.getItem("la-passe-onglet") ??
    `la-passe-${Math.random().toString(36).slice(2)}`;
  sessionStorage.setItem("la-passe-onglet", cle);
  return cle;
}

export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  typeof window === "undefined"
    ? undefined
    : { auth: { storage: sessionStorage, storageKey: cleOnglet() } },
);
