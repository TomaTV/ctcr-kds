import {
  IconAlert,
  IconBell,
  IconCheck,
  IconClock,
  IconFlame,
} from "@/components/icons";

export const STATUTS = {
  en_attente: ["En attente", IconClock, "bg-faience text-encre"],
  a_lancer: ["À lancer", IconBell, "bg-orange text-encre"],
  retard: ["En retard", IconAlert, "bg-retard text-white"],
  en_cours: ["En cours", IconFlame, "bg-orange-pale text-encre"],
  pret: ["Prêt", IconCheck, "bg-pret text-encre"],
};

export function Statut({ etat, texte, detail }) {
  const [libelle, Icone, fond] = STATUTS[etat];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-sm px-2 py-1 text-sm font-bold ${fond}`}
    >
      <Icone className="size-4" />
      {texte ?? libelle}
      {detail && <span className="font-medium tabular-nums">{detail}</span>}
    </span>
  );
}
