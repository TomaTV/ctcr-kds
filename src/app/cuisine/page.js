"use client";

import { useState } from "react";
import { Avis } from "@/components/Avis";
import { Barre } from "@/components/Barre";
import { Bon } from "@/components/Bon";
import { Garde } from "@/components/Garde";
import { Onglets } from "@/components/Onglets";
import { useDirect, useMaintenant } from "@/components/useDirect";
import {
  POSTES,
  etatCommande,
  grouper,
  heureDe,
  pluriel,
} from "@/lib/commandes";
import { changerStatut, enClair, lireLignes } from "@/lib/donnees";
import { etatLigne } from "@/lib/service";

const ROLES = ["cuisine", "admin"];
const TABLES = ["lignes"];
const SUIVANT = { en_attente: "en_cours", en_cours: "pret", pret: "servi" };
const FAIT = { en_cours: "Lancé", pret: "Prêt", servi: "Servi" };

export default function Cuisine() {
  return (
    <Garde roles={ROLES} sombre>
      {(role) => <EcranCuisine role={role} />}
    </Garde>
  );
}

function EcranCuisine({ role }) {
  const { donnees, lu, lien, recharger } = useDirect(TABLES, lireLignes);
  const maintenant = useMaintenant();
  const [poste, setPoste] = useState("tous");
  const [avis, setAvis] = useState(null);
  // Statuts affichés sans attendre la réponse de la base : { [id]: statut }
  const [avance, setAvance] = useState({});

  async function passer(lignes, vers, quoi) {
    const ids = lignes.map((l) => l.id);
    const de = lignes[0].statut;
    setAvance((a) => ({
      ...a,
      ...Object.fromEntries(ids.map((id) => [id, vers])),
    }));
    const { data, error } = await changerStatut(ids, de, vers);
    if (error) recharger();
    else await recharger();
    setAvance((a) =>
      Object.fromEntries(Object.entries(a).filter(([id]) => !ids.includes(id))),
    );
    if (error) return setAvis({ erreur: true, texte: enClair(error) });
    if (data.length < ids.length)
      return setAvis({
        erreur: true,
        texte: "Déjà modifié sur un autre écran, l'affichage est à jour.",
      });
    if (!quoi) return setAvis(null);
    setAvis({
      texte: quoi,
      annuler: () => {
        setAvis(null);
        passer(
          lignes.map((l) => ({ ...l, statut: vers })),
          de,
        );
      },
    });
  }

  const commandes = grouper(donnees ?? [])
    .map((c) => ({
      ...c,
      lignes: c.lignes
        .map((l) => ({ ...l, statut: avance[l.id] ?? l.statut }))
        .filter((l) => l.statut !== "servi"),
    }))
    .filter((c) => c.lignes.length > 0)
    .map((c) => {
      const etat = etatCommande(c, maintenant);
      const traine = c.lignes.some(
        (l) => etatLigne(l, maintenant) === "retard",
      );
      return { ...c, etat: etat === "cuisine" && traine ? "retard" : etat };
    });

  const duPoste = (l) => poste === "tous" || l.poste === poste;
  const toutes = commandes.flatMap((c) =>
    c.lignes.map((l) => ({ ...l, table: c.table })),
  );
  const aFaire = (id) =>
    toutes.filter(
      (l) => (id === "tous" || l.poste === id) && l.statut !== "pret",
    ).length;
  const visibles = commandes.filter((c) => c.lignes.some(duPoste));
  const prochain = toutes
    .filter((l) => duPoste(l) && etatLigne(l, maintenant) === "en_attente")
    .sort((a, b) => a.depart - b.depart)[0];

  const onPasser = (table) => (lignes) => {
    const vers = SUIVANT[lignes[0].statut];
    passer(
      lignes,
      vers,
      lignes.length > 1
        ? `Table ${table} servie`
        : `${FAIT[vers]} : ${lignes[0].nom}, table ${table}`,
    );
  };

  return (
    <div className="sur-sombre flex flex-1 flex-col bg-encre text-white">
      <Barre ecran="cuisine" role={role} lien={lien} lu={lu} sombre>
        <p className="text-2xl font-semibold tabular-nums sm:text-3xl">
          {heureDe(maintenant)}
        </p>
      </Barre>
      <h1 className="sr-only">Cuisine</h1>

      {/* Au pouce sur téléphone, en haut sur tablette. */}
      <div className="fixed inset-x-0 bottom-0 z-20 bg-encre p-3 sm:sticky sm:top-0 sm:bottom-auto sm:flex sm:items-center sm:gap-6 sm:px-5">
        <Onglets
          nom="Poste"
          sombre
          valeur={poste}
          onChoisir={setPoste}
          choix={[["tous", "Tout"], ...POSTES].map(([id, nom]) => [
            id,
            nom,
            aFaire(id),
          ])}
        />
        {prochain && (
          <p className="hidden flex-1 truncate text-right text-white/80 md:block">
            Prochain lancement à{" "}
            <span className="font-semibold text-white tabular-nums">
              {heureDe(prochain.depart)}
            </span>
            , {prochain.nom}
          </p>
        )}
      </div>

      <main className="flex-1 p-3 pb-44 sm:px-5 sm:pb-28">
        {donnees && visibles.length === 0 && (
          <div className="flex flex-col items-center gap-2 py-28 text-center">
            <p className="text-3xl font-semibold tracking-tight">
              {poste === "tous"
                ? "Aucune commande en cours"
                : "Rien sur ce poste"}
            </p>
            <p className="text-white/70">
              {poste === "tous"
                ? "La prochaine s'affichera ici toute seule."
                : `${pluriel(commandes.length, "table")} en cours sur les autres postes.`}
            </p>
          </div>
        )}
        <div className="grid items-start gap-3 [grid-template-columns:repeat(auto-fill,minmax(min(21rem,100%),1fr))]">
          {visibles.map((c) => (
            <Bon
              key={c.id}
              commande={c}
              lignes={c.lignes.filter(duPoste)}
              maintenant={maintenant}
              onPasser={onPasser(c.table)}
            />
          ))}
        </div>
      </main>
      <Avis
        avis={avis}
        onFermer={() => setAvis(null)}
        className="bottom-24 sm:bottom-4"
      />
    </div>
  );
}
