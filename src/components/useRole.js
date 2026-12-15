"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export function useRole(roles) {
  const router = useRouter();
  const [role, setRole] = useState(null);

  useEffect(() => {
    supabase
      .from("sessions_acces")
      .select("role")
      .maybeSingle()
      .then(({ data, error }) => {
        if (error || !data || !roles.includes(data.role))
          router.replace("/connexion");
        else setRole(data.role);
      });
  }, [router, roles]);

  return role;
}
