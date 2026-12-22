"use client";

import { useState } from "react";
import { Compteur } from "@/components/Compteur";
import { DessinPlat } from "@/components/DessinPlat";
import { Onglets } from "@/components/Onglets";
import { prix } from "@/components/Plat";
import { Progression } from "@/components/Bon";
import { Statut } from "@/components/Statut";
import {
  IconAlert,
  IconArrowLeft,
  IconBan,
  IconBell,
  IconChevron,
  IconMinus,
  IconSend,
} from "@/components/icons";
import { POSTES, depassements, heureDe, pluriel } from "@/lib/commandes";

function Suivi({ commande, maintenant }) {
  const { envoi, service, etat, lignes } = commande;
  const pret = etat === "pret";
  return (
    <article
      className={`rounded-[1.75rem] p-5 ${pret ? "bg-pret" : "bg-white"}`}
    >
      <h3 className="flex items-center justify-between gap-3 text-xl font-semibold tracking-tight">
        {pret ? (
          <span className="flex items-center gap-2">
            <IconBell className="size-6" />
            Prête à servir
          </span>
        ) : (
          <>
            <span>Service à {heureDe(service)}</span>
            <span className="text-base font-medium text-ardoise">
              {etat === "retard"
                ? `retard de ${Math.floor(maintenant - service)} min`
                : `dans ${Math.max(0, Math.ceil(service - maintenant))} min`}
            </span>
          </>
        )}
      </h3>
      {pret ? (
        <p className="mt-1">La cuisine la passera en « servie » au départ.</p>
      ) : (
        <Progression
          envoi={envoi}
          service={service}
          maintenant={maintenant}
          etat={etat}
          className="mt-3"
        />
      )}
      <ul className="mt-2">
        {lignes.map((l) => (
          <li
            key={l.id}
            className={`flex min-h-12 items-center gap-3 border-t py-1.5 first:border-transparent ${pret ? "border-encre/15" : "border-brume"}`}
          >
            <span className="w-5 text-lg font-semibold tabular-nums">
              {l.quantite}
            </span>
            <span className="flex-1 font-medium">{l.nom}</span>
            <Statut etat={l.statut} />
          </li>
        ))}
      </ul>
    </article>
  );
}

function Tuile({ plat, quantite, onChanger }) {
  const rupture = plat.stock === 0;
  const complet = plat.stock !== null && quantite >= plat.stock;
  return (
    <div
      className={`relative rounded-[1.5rem] transition-colors ${
        quantite > 0
          ? "bg-white outline-3 -outline-offset-3 outline-orange"
          : rupture
            ? "border-2 border-dashed border-ardoise/40"
            : "bg-white"
      }`}
    >
      <button
        type="button"
        disabled={complet}
        onClick={() => onChanger(plat.id, 1)}
        className="flex h-full min-h-40 w-full touch-manipulation flex-col items-start gap-2 rounded-[1.5rem] p-3 text-left active:bg-orange-pale"
      >
        <DessinPlat
          nom={plat.nom}
          className={`size-16 rounded-full shadow-[0_0_0_1px_rgb(20_20_20/0.08)] ${rupture ? "opacity-40 grayscale" : ""}`}
        />
        <span
          className={`leading-tight font-semibold ${rupture ? "line-through" : ""}`}
        >
          {plat.nom}
        </span>
        <span className="mt-auto flex flex-wrap items-center gap-x-2 text-sm text-ardoise">
          {rupture ? (
            <span className="flex items-center gap-1 font-semibold text-encre">
              <IconBan className="size-4" />
              Rupture
            </span>
          ) : (
            <>
              {prix(plat.prix_cents)}
              {plat.stock !== null && plat.stock <= 5 && (
                <span className="font-semibold text-encre">
                  plus que {plat.stock}
                </span>
              )}
            </>
          )}
        </span>
      </button>
      {quantite > 0 && (
        <div className="absolute top-2 right-2 flex items-center rounded-full bg-orange">
          <button
            type="button"
            aria-label={`Retirer un ${plat.nom}`}
            onClick={() => onChanger(plat.id, -1)}
            className="flex size-14 touch-manipulation items-center justify-center rounded-full active:bg-orange-fonce"
          >
            <IconMinus className="size-6" />
          </button>
          <span className="min-w-8 pr-4 text-center text-2xl font-semibold tabular-nums">
            {quantite}
          </span>
        </div>
      )}
    </div>
  );
}

export function TableSalle({
  numero,
  commandes,
  servies,
  plats,
  panier,
  maintenant,
  envoi,
  bloque,
  onChanger,
  onEnvoyer,
  onRetour,
}) {
  const [poste, setPoste] = useState("froid");
  const [ouvert, setOuvert] = useState(false);

  const choisis = plats.filter((p) => panier[p.id]);
  const compte = (liste) => liste.reduce((n, p) => n + panier[p.id], 0);
  const total = compte(choisis);
  const montant = choisis.reduce((n, p) => n + p.prix_cents * panier[p.id], 0);
  const duree = Math.max(0, ...choisis.map((p) => p.prep_minutes));
  const manques = depassements(panier, plats);

  return (
    <section
      aria-label={`Table ${numero}`}
      className="flex flex-1 flex-col lg:min-h-0"
    >
      <div className="flex-1 p-3 sm:p-5 lg:min-h-0 lg:overflow-y-auto lg:pl-0">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onRetour}
            aria-label="Retour au plan"
            className="flex size-14 items-center justify-center rounded-full bg-white"
          >
            <IconArrowLeft className="size-6" />
          </button>
          <h2 className="text-4xl font-semibold tracking-tight">
            Table {numero}
          </h2>
        </div>

        {commandes.length > 0 && (
          <div className="mt-4 grid gap-2">
            {commandes.map((c) => (
              <Suivi key={c.id} commande={c} maintenant={maintenant} />
            ))}
          </div>
        )}
        {servies.length > 0 && (
          <p className="mt-4 text-ardoise">
            <span className="font-semibold text-encre">Déjà servi : </span>
            {servies.map((l) => `${l.quantite} ${l.plat.nom}`).join(", ")}
          </p>
        )}

        <div className="sticky top-0 z-10 -mx-3 mt-3 bg-faience px-3 py-2 sm:-mx-5 sm:px-5 lg:-top-5">
          <Onglets
            nom="Carte"
            valeur={poste}
            onChoisir={setPoste}
            choix={POSTES.map(([id, nom]) => [
              id,
              nom,
              compte(choisis.filter((p) => p.poste === id)),
            ])}
          />
        </div>
        <div className="mt-1 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-2">
          {plats
            .filter((p) => p.actif && p.poste === poste)
            .map((p) => (
              <Tuile
                key={p.id}
                plat={p}
                quantite={panier[p.id] ?? 0}
                onChanger={onChanger}
              />
            ))}
        </div>
      </div>

      <div className="sticky bottom-0 z-20 rounded-t-[1.75rem] bg-white p-3 shadow-[0_-12px_40px_-20px_rgb(0_0_0/0.35)] sm:px-5">
        {manques.map(({ plat, reste }) => (
          <div
            key={plat.id}
            role="alert"
            className="mb-2 flex items-center gap-3 rounded-[1.75rem] bg-retard p-1.5 pl-5 font-semibold text-white"
          >
            <IconAlert className="size-6 shrink-0" />
            <p className="flex-1 leading-snug">
              {plat.nom} :{" "}
              {reste === 0 ? "plus disponible" : `il en reste ${reste}`}
            </p>
            <button
              type="button"
              onClick={() => onChanger(plat.id, reste - panier[plat.id])}
              className="min-h-14 rounded-full bg-white px-5 text-encre"
            >
              {reste === 0 ? "Retirer" : `Garder ${reste}`}
            </button>
          </div>
        ))}
        {ouvert && total > 0 && (
          <ul className="mb-2 max-h-[45dvh] overflow-y-auto">
            {choisis.map((p) => (
              <li
                key={p.id}
                className="flex items-center gap-3 border-b border-brume py-2"
              >
                <span className="flex-1 leading-tight font-semibold">
                  {p.nom}
                </span>
                <Compteur
                  nom={p.nom}
                  valeur={panier[p.id]}
                  max={p.stock ?? undefined}
                  onChanger={(delta) => onChanger(p.id, delta)}
                />
              </li>
            ))}
          </ul>
        )}
        {total === 0 ? (
          <p className="flex min-h-16 items-center justify-center text-center font-medium text-ardoise">
            Touchez un plat pour l&apos;ajouter
          </p>
        ) : (
          <div className="flex gap-2">
            <button
              type="button"
              aria-expanded={ouvert}
              onClick={() => setOuvert((o) => !o)}
              className="flex min-h-16 flex-1 items-center gap-2 rounded-full bg-faience pr-4 pl-5 text-left sm:flex-none"
            >
              <span className="flex-1">
                <span className="block leading-tight font-semibold">
                  {pluriel(total, "plat")}
                </span>
                <span className="block text-sm whitespace-nowrap text-ardoise tabular-nums">
                  {prix(montant)}
                </span>
              </span>
              <IconChevron
                className={`size-6 shrink-0 transition-transform ${ouvert ? "" : "rotate-180"}`}
              />
            </button>
            <button
              type="button"
              onClick={onEnvoyer}
              disabled={envoi || bloque || manques.length > 0}
              className="btn btn-orange min-h-16 flex-[1.6] px-3 leading-tight sm:flex-1"
            >
              {!envoi && !bloque && <IconSend className="size-6 shrink-0" />}
              <span>
                {envoi ? "Envoi…" : bloque ? "Hors connexion" : "Envoyer"}
                {!envoi && !bloque && (
                  <span className="block text-sm font-medium">
                    service dans {duree} min
                  </span>
                )}
              </span>
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
