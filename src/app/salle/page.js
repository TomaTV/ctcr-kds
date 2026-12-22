"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Avis } from "@/components/Avis";
import { Barre } from "@/components/Barre";
import { Garde } from "@/components/Garde";
import { PlanService } from "@/components/PlanService";
import { SuiviTables } from "@/components/SuiviTables";
import { TableSalle } from "@/components/TableSalle";
import { useDirect, useMaintenant } from "@/components/useDirect";
import {
  depassements,
  etatCommande,
  etatTables,
  grouper,
  heureDe,
  pluriel,
} from "@/lib/commandes";
import { enClair, envoyerCommande, horsReseau, lireSalle } from "@/lib/donnees";
import { PLAN } from "@/lib/plan";

const ROLES = ["salle", "admin"];
const TABLES = ["plats", "commandes", "lignes"];
const SUR_PLAN = new Set(PLAN.map((t) => t.numero));
const BROUILLONS = "la-passe-paniers";

const somme = (panier = {}) => Object.values(panier).reduce((a, b) => a + b, 0);

export default function Salle() {
  return <Garde roles={ROLES}>{(role) => <EcranSalle role={role} />}</Garde>;
}

function EcranSalle({ role }) {
  const { donnees, lu, lien, recharger } = useDirect(TABLES, lireSalle);
  const maintenant = useMaintenant();
  // La table choisie est dans l'adresse : le bouton retour du téléphone ramène au plan.
  const numero = Number(useSearchParams().get("table")) || null;
  const [paniers, setPaniers] = useState(() =>
    JSON.parse(sessionStorage.getItem(BROUILLONS) ?? "{}"),
  );
  const [envoi, setEnvoi] = useState(false);
  const [avis, setAvis] = useState(null);

  useEffect(() => {
    sessionStorage.setItem(BROUILLONS, JSON.stringify(paniers));
  }, [paniers]);

  function choisir(n) {
    if (n === numero) return;
    history[n && !numero ? "pushState" : "replaceState"](
      null,
      "",
      n ? `/salle?table=${n}` : "/salle",
    );
    scrollTo(0, 0);
    if (n) setAvis(null);
  }

  const changer = (platId, delta) =>
    setPaniers((tous) => {
      const panier = { ...tous[numero] };
      panier[platId] = (panier[platId] ?? 0) + delta;
      if (panier[platId] <= 0) delete panier[platId];
      return { ...tous, [numero]: panier };
    });

  const barre = <Barre ecran="salle" role={role} lien={lien} lu={lu} />;
  if (!donnees)
    return (
      <>
        {barre}
        <div className="p-3" aria-hidden="true">
          <div className="plan rounded-[1.75rem] bg-brume/60 lg:w-1/2" />
        </div>
      </>
    );

  const { tables, plats, lignes, servies } = donnees;
  const commandes = grouper(lignes).map((c) => ({
    ...c,
    etat: etatCommande(c, maintenant),
  }));
  const table = tables.find((t) => t.numero === numero);
  const panier = paniers[numero] ?? {};

  const etats = {};
  for (const { numero: n } of tables) {
    const plusieurs = somme(paniers[n]);
    if (plusieurs)
      etats[n] = {
        etat: "brouillon",
        court: pluriel(plusieurs, "plat"),
        long: `${pluriel(plusieurs, "plat")} à envoyer`,
      };
  }
  for (const [n, { etat, service }] of Object.entries(
    etatTables(commandes, maintenant),
  )) {
    const reste = Math.ceil(service - maintenant);
    const depasse = Math.floor(maintenant - service);
    etats[n] = {
      pret: { etat, court: "Prête", long: "prête à servir" },
      retard: {
        etat,
        court: `+${depasse} min`,
        long: `en retard de ${depasse} min`,
      },
      cuisine: {
        etat,
        court: `${Math.max(0, reste)} min`,
        long: `en cuisine, service dans ${Math.max(0, reste)} min`,
      },
    }[etat];
  }

  async function envoyer() {
    if (envoi || !table || depassements(panier, plats).length) return;
    setEnvoi(true);
    setAvis(null);
    const { data: id, error } = await envoyerCommande(
      table.id,
      Object.entries(panier).map(([plat_id, quantite]) => ({
        plat_id,
        quantite,
      })),
    );
    if (error) recharger();
    else await recharger();
    setEnvoi(false);
    if (error)
      return setAvis({
        erreur: true,
        texte: horsReseau(error)
          ? `Réponse non reçue. Regardez si la table ${numero} est passée en cuisine avant de renvoyer.`
          : enClair(error),
      });
    const prep = Math.max(
      ...plats.filter((p) => panier[p.id]).map((p) => p.prep_minutes),
    );
    setPaniers((tous) => ({ ...tous, [numero]: {} }));
    choisir(null);
    setAvis({
      cle: id,
      texte: `Table ${numero} envoyée. Service à ${heureDe(Date.now() / 60_000 + prep)}.`,
    });
  }

  const horsPlan = tables.filter((t) => !SUR_PLAN.has(t.numero));

  return (
    <div className="flex flex-1 flex-col lg:h-dvh lg:flex-none">
      {barre}
      <main className="flex flex-1 flex-col lg:grid lg:min-h-0 lg:grid-rows-1 lg:grid-cols-[1.15fr_1fr]">
        <h1 className="sr-only">Salle</h1>
        <section
          aria-label="Tables"
          className={`p-3 pb-28 sm:p-5 lg:block lg:overflow-y-auto lg:pb-5 ${table ? "hidden" : ""}`}
        >
          <PlanService
            numeros={tables.map((t) => t.numero)}
            etats={etats}
            choisie={numero}
            onChoisir={choisir}
          />
          {horsPlan.length > 0 && (
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <p className="mr-1 text-ardoise">Hors du plan</p>
              {horsPlan.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  aria-pressed={numero === t.numero}
                  onClick={() => choisir(t.numero)}
                  className={`min-h-14 rounded-full px-6 text-lg font-semibold ${
                    numero === t.numero ? "bg-orange" : "bg-white"
                  }`}
                >
                  Table {t.numero}
                  {etats[t.numero] && (
                    <span className="font-medium">
                      {" "}
                      · {etats[t.numero].court}
                    </span>
                  )}
                </button>
              ))}
            </div>
          )}
          <div className={`mt-6 ${table ? "" : "lg:hidden"}`}>
            <SuiviTables
              commandes={commandes}
              maintenant={maintenant}
              onChoisir={choisir}
            />
          </div>
        </section>

        {table ? (
          <TableSalle
            key={numero}
            numero={numero}
            commandes={commandes.filter((c) => c.table === numero)}
            servies={servies.filter((l) => l.commande.table.numero === numero)}
            plats={plats}
            panier={panier}
            maintenant={maintenant}
            envoi={envoi}
            bloque={lien === "coupe"}
            onChanger={changer}
            onEnvoyer={envoyer}
            onRetour={() => choisir(null)}
          />
        ) : (
          <section className="hidden overflow-y-auto p-5 pl-0 lg:block">
            <SuiviTables
              commandes={commandes}
              maintenant={maintenant}
              onChoisir={choisir}
            />
          </section>
        )}
      </main>
      <Avis
        avis={avis}
        onFermer={() => setAvis(null)}
        className={table ? "bottom-28" : "bottom-4"}
      />
    </div>
  );
}
