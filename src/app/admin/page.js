"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Avis } from "@/components/Avis";
import { Barre } from "@/components/Barre";
import { Garde } from "@/components/Garde";
import { LigneCarte } from "@/components/LigneCarte";
import { Onglets } from "@/components/Onglets";
import { useDirect } from "@/components/useDirect";
import { POSTES, pluriel } from "@/lib/commandes";
import { ajuster, enClair, lirePlats, modifierPlat } from "@/lib/donnees";

const ROLES = ["admin"];
const TABLES = ["plats"];
const MINIMUM = { stock: 0, prep_minutes: 1 };
const STOCK_BAS = 5;
const STOCK_DEPART = 10;

export default function Admin() {
  return <Garde roles={ROLES}>{(role) => <EcranAdmin role={role} />}</Garde>;
}

function EcranAdmin({ role }) {
  const { donnees: plats, lu, lien, recharger } = useDirect(TABLES, lirePlats);
  const [poste, setPoste] = useState("tous");
  const [avis, setAvis] = useState(null);
  // Appuis sur + et − pas encore enregistrés : { "id/champ": delta }
  const [deltas, setDeltas] = useState({});
  const attente = useRef({});

  const enregistrer = useCallback(
    async (cle) => {
      const { delta, minuteur } = attente.current[cle];
      clearTimeout(minuteur);
      delete attente.current[cle];
      const [id, champ] = cle.split("/");
      const { error } = await ajuster(id, champ, delta, MINIMUM[champ]);
      if (error) recharger();
      else await recharger();
      setDeltas((d) => {
        const { [cle]: total, ...autres } = d;
        return total === delta ? autres : { ...autres, [cle]: total - delta };
      });
      if (error) setAvis({ erreur: true, texte: enClair(error) });
    },
    [recharger],
  );

  // En quittant l'écran, les derniers appuis partent quand même.
  useEffect(
    () => () => {
      for (const cle of Object.keys(attente.current)) enregistrer(cle);
    },
    [enregistrer],
  );

  function changer(plat, champ, pas) {
    const cle = `${plat.id}/${champ}`;
    if (plat[champ] + (deltas[cle] ?? 0) + pas < MINIMUM[champ]) return;
    setDeltas((d) => ({ ...d, [cle]: (d[cle] ?? 0) + pas }));
    const enCours = attente.current[cle];
    clearTimeout(enCours?.minuteur);
    attente.current[cle] = {
      delta: (enCours?.delta ?? 0) + pas,
      minuteur: setTimeout(() => enregistrer(cle), 600),
    };
  }

  async function fixer(plat, champs, texte) {
    const avant = Object.fromEntries(
      Object.keys(champs).map((c) => [c, plat[c]]),
    );
    const { data, error } = await modifierPlat(plat.id, champs);
    if (error) recharger();
    else await recharger();
    if (error || data.length === 0)
      return setAvis({
        erreur: true,
        texte: error
          ? enClair(error)
          : "Cet accès ne peut pas modifier la carte.",
      });
    setAvis(
      texte && {
        texte,
        annuler: () => {
          setAvis(null);
          fixer(plat, avant);
        },
      },
    );
  }

  const suivis = (plats ?? []).filter((p) => p.actif && p.stock !== null);
  const ruptures = suivis.filter((p) => p.stock === 0).length;
  const bas = suivis.filter((p) => p.stock > 0 && p.stock <= STOCK_BAS).length;

  return (
    <>
      <Barre ecran="admin" role={role} lien={lien} lu={lu} />
      <main className="mx-auto w-full max-w-7xl flex-1 p-3 pb-28 sm:p-5 sm:pb-28">
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4 py-2">
          <div>
            <h1 className="text-4xl font-semibold tracking-tight">
              Carte et stock
            </h1>
            {plats && (
              <p className="mt-1 text-ardoise" role="status">
                {ruptures + bas === 0
                  ? "Aucun plat en rupture."
                  : [
                      ruptures > 0 && `${ruptures} en rupture`,
                      bas > 0 && `${pluriel(bas, "plat")} bientôt à court`,
                    ]
                      .filter(Boolean)
                      .join(", ")}
              </p>
            )}
          </div>
          <div className="w-full md:w-auto">
            <Onglets
              nom="Poste"
              valeur={poste}
              onChoisir={setPoste}
              choix={[["tous", "Tout"], ...POSTES]}
            />
          </div>
        </div>

        {POSTES.filter(([id]) => poste === "tous" || poste === id).map(
          ([id, nom]) => (
            <section key={id} className="mt-5">
              <h2 className="px-2 text-xl font-semibold tracking-tight">
                {nom}
              </h2>
              <ul className="mt-2 grid items-start gap-2 md:grid-cols-2 xl:grid-cols-3">
                {(plats ?? [])
                  .filter((p) => p.poste === id)
                  .map((p) => (
                    <LigneCarte
                      key={p.id}
                      plat={p}
                      stock={
                        p.stock === null
                          ? null
                          : p.stock + (deltas[`${p.id}/stock`] ?? 0)
                      }
                      prep={
                        p.prep_minutes + (deltas[`${p.id}/prep_minutes`] ?? 0)
                      }
                      enregistre={
                        !(`${p.id}/stock` in deltas) &&
                        !(`${p.id}/prep_minutes` in deltas)
                      }
                      bas={STOCK_BAS}
                      onStock={(pas) => changer(p, "stock", pas)}
                      onPrep={(pas) => changer(p, "prep_minutes", pas)}
                      onRupture={() =>
                        fixer(p, { stock: 0 }, `${p.nom} en rupture`)
                      }
                      onSuivi={(suivre) =>
                        fixer(
                          p,
                          { stock: suivre ? STOCK_DEPART : null },
                          suivre
                            ? `${p.nom} : stock suivi, ${STOCK_DEPART} portions`
                            : `${p.nom} : stock non suivi`,
                        )
                      }
                      onActif={(actif) =>
                        fixer(
                          p,
                          { actif },
                          actif
                            ? `${p.nom} de retour à la carte`
                            : `${p.nom} retiré de la carte`,
                        )
                      }
                    />
                  ))}
              </ul>
            </section>
          ),
        )}
      </main>
      <Avis avis={avis} onFermer={() => setAvis(null)} className="bottom-4" />
    </>
  );
}
