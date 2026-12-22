import { supabase } from "@/lib/supabase";

const DELAI = 10_000;
const limite = () => AbortSignal.timeout(DELAI);

const LIGNES =
  "id, quantite, statut, start_at, ready_at, plat:plats(nom, poste), commande:commandes!inner(id, created_at, serve_at, table:tables_salle(numero))";

export const lireLignes = () =>
  supabase
    .from("lignes")
    .select(LIGNES)
    .in("statut", ["en_attente", "en_cours", "pret"])
    .order("start_at")
    .order("id");

export const lirePlats = () => supabase.from("plats").select("*").order("nom");

const TROIS_HEURES = 3 * 3_600_000;

export async function lireSalle() {
  const [tables, plats, lignes, servies] = await Promise.all([
    supabase.from("tables_salle").select("id, numero").order("numero"),
    lirePlats(),
    lireLignes(),
    supabase
      .from("lignes")
      .select(LIGNES)
      .eq("statut", "servi")
      .gte(
        "commande.created_at",
        new Date(Date.now() - TROIS_HEURES).toISOString(),
      )
      .order("start_at"),
  ]);
  const error = [tables, plats, lignes, servies].find((r) => r.error)?.error;
  if (error) return { error };
  return {
    data: {
      tables: tables.data,
      plats: plats.data,
      lignes: lignes.data,
      servies: servies.data,
    },
  };
}

export const envoyerCommande = (tableId, items) =>
  supabase
    .rpc("envoyer_commande", { p_table_id: tableId, p_items: items })
    .abortSignal(limite());

// N'agit que sur les plats encore au statut `de` : deux tablettes qui appuient
// en même temps ne font pas avancer un plat deux fois.
export const changerStatut = (ids, de, vers) =>
  supabase
    .from("lignes")
    .update({
      statut: vers,
      // au passage à « servi », on garde l'heure où le plat était prêt
      ...(vers !== "servi" &&
        de !== "servi" && {
          ready_at: vers === "pret" ? new Date().toISOString() : null,
        }),
    })
    .in("id", ids)
    .eq("statut", de)
    .select("id")
    .abortSignal(limite());

export const modifierPlat = (id, champs) =>
  supabase
    .from("plats")
    .update(champs)
    .eq("id", id)
    .select("id")
    .abortSignal(limite());

// Ajoute ou retire à partir de la valeur en base, jamais de celle affichée :
// une commande envoyée pendant le réglage n'est pas écrasée.
export async function ajuster(id, champ, delta, min) {
  for (let essai = 0; essai < 5; essai++) {
    const lu = await supabase
      .from("plats")
      .select(champ)
      .eq("id", id)
      .single()
      .abortSignal(limite());
    if (lu.error) return lu;
    const avant = lu.data[champ];
    if (avant === null) return { error: null };
    const { data, error } = await supabase
      .from("plats")
      .update({ [champ]: Math.max(min, avant + delta) })
      .eq("id", id)
      .eq(champ, avant)
      .select("id")
      .abortSignal(limite());
    if (error || data.length > 0) return { error };
  }
  return {
    error: { message: "Stock très demandé, réessayez.", code: "P0001" },
  };
}

export const horsReseau = (error) => !error.code;

export const enClair = (error) =>
  horsReseau(error)
    ? "Pas de réponse du serveur, rien n'est confirmé."
    : error.message;
