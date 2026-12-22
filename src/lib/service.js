export const TOLERANCE_RETARD = 2;

// Temps en minutes depuis le même repère pour `depart` et `maintenant`.
export function etatLigne({ statut, depart }, maintenant) {
  if (statut !== "en_attente") return statut;
  if (depart > maintenant) return "en_attente";
  return maintenant - depart >= TOLERANCE_RETARD ? "retard" : "a_lancer";
}

export function planifier(lignes, envoi) {
  const service = envoi + Math.max(...lignes.map((l) => l.prep));
  return {
    service,
    lignes: lignes.map((l) => ({ ...l, depart: service - l.prep })),
  };
}

export function heure(base, minutes) {
  if (!base) return "--:--";
  return new Date(base.getTime() + minutes * 60_000).toLocaleTimeString(
    "fr-FR",
    { hour: "2-digit", minute: "2-digit" },
  );
}
