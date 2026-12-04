# CTCR KDS

Écran de cuisine (KDS) pour restaurants (brasseries, bouillons, restaurants traditionnels) : les commandes prises en salle s'affichent en cuisine, triées par table et par poste (chaud, froid, dessert), avec l'heure de lancement de chaque plat pour que toute la table soit servie en même temps. Le stock par plat baisse à l'envoi et un plat en rupture est bloqué côté salle.

Projet CTCR M1, IIM Digital School, 2026-2027.

## Stack

- Next.js 16 (App Router), JavaScript, Tailwind 4, appli installable sur tablette (PWA)
- Supabase : Postgres, Realtime
- Vitest, ESLint, Prettier
- Vercel pour la démo

## Démarrer

Prérequis : Node 22 ou plus.

```bash
git clone https://github.com/TomaTV/ctcr-kds.git
cd ctcr-kds
npm install
```

Créer `.env.local` à la racine (le fichier n'est jamais commité) :

```
NEXT_PUBLIC_SUPABASE_URL=https://gnrwqgxqhbwoazvzsjme.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_7ruzMyqu8lpQalmdPZPlBQ_tg2id3DO
SUPABASE_SECRET_KEY=
```

`SUPABASE_SECRET_KEY` : une fois invité sur Supabase (voir plus bas), la copier depuis Project Settings › API Keys › Secret keys. Elle donne un accès complet à la base : jamais dans le code ni dans ce README.

```bash
npm run dev      # http://localhost:3000
npm test         # tests Vitest
npm run lint
npm run format
```

## Accès à Supabase

Projet Supabase « CTCR », ref `gnrwqgxqhbwoazvzsjme`, région eu-west-1. Une seule base partagée pour le dev et la démo.

**Tableau de bord (tables, données, SQL)** : Thomas t'invite depuis supabase.com › Organization settings › Team › Invite member. Accepte le mail, le projet CTCR apparaît dans ton tableau de bord.

**CLI (migrations)** :

```bash
npx supabase login
npx supabase link --project-ref gnrwqgxqhbwoazvzsjme
```

Pas besoin du mot de passe de la base : la CLI passe par ton compte Supabase. S'il est demandé, appuyer sur Entrée.

## Base de données

Tout le schéma est versionné dans `supabase/` :

- `migrations/` : une migration par changement, jamais modifiée une fois appliquée
- `seed.sql` : la « Brasserie de démo », 15 tables et 12 plats

| Table | Rôle |
| --- | --- |
| `restaurants` | Un établissement |
| `plats` | Carte : poste, temps de préparation, prix, stock (`null` = non suivi) |
| `tables_salle` | Tables de la salle |
| `commandes` | Une commande envoyée en cuisine, avec l'heure de service visée |
| `lignes` | Un plat d'une commande : quantité, statut, heure de lancement |

`envoyer_commande(table_id, items)` envoie une commande en une seule transaction : vérifie et déduit le stock (refus si rupture), puis calcule l'heure de lancement de chaque plat. La règle est la même que `src/lib/timing.js` : heure de service = maintenant + préparation la plus longue, chaque plat démarre à cette heure moins son propre temps.

Les règles d'accès (RLS) sont activées sur toutes les tables, sans policy pour l'instant : l'accès par code PIN reste à poser.

### Modifier le schéma

```bash
npx supabase migration new nom_du_changement   # crée supabase/migrations/<date>_nom_du_changement.sql
npx supabase db push --remote                  # applique les migrations en attente
```

La base est partagée : prévenir l'autre dev avant un `db push`.

## Travailler à plusieurs

- Une branche par fonctionnalité, PR vers `main`
- Messages de commit : `feat:`, `fix:`, `chore:`
- `npm test` et `npm run lint` passent avant d'ouvrir la PR

## Couleurs

Les tokens sont dans `src/app/globals.css` (palette provisoire, issue du Figma). Les couleurs de statut n'atteignent le contraste AAA (7:1) que sur fond noir : sur fond crème, les utiliser en fond avec du texte noir. Un statut n'est jamais indiqué par la couleur seule : toujours une icône et un libellé.
