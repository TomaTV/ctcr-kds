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
DATABASE_URL=
```

Le `.env.local` complet est partagé dans l'espace privé du groupe, page Backend. `SUPABASE_SECRET_KEY` et `DATABASE_URL` donnent un accès complet à la base : jamais dans le code ni dans ce README.

```bash
npm run dev      # http://localhost:3000
npm test         # tests Vitest
npm run lint
npm run format
```

## Utiliser l'appli

Ouvrir http://localhost:3000 et saisir un code :

| Code | Rôle | Page |
| --- | --- | --- |
| `1111` | Salle | `/salle` : choisir une table, ajouter les plats, envoyer en cuisine |
| `2222` | Cuisine | `/cuisine` : tickets par table, filtre par poste, Lancer › Prêt › Servi |
| `3333` | Admin | `/admin` : temps de préparation et stock par plat, accès salle et cuisine |

Chaque appareil ouvre une session Supabase anonyme ; le code la rattache à un restaurant et un rôle (table `sessions_acces`). Les codes sont stockés chiffrés dans `acces`, ceux de démo sont posés par `seed.sql`.

## Accès à Supabase

Projet Supabase « CTCR », ref `gnrwqgxqhbwoazvzsjme`, région eu-west-1. Une seule base partagée pour le dev et la démo. Pas besoin de compte Supabase : tout passe par le `.env.local`.

## Base de données

Tout le schéma est versionné dans `supabase/` :

- `migrations/` : une migration par changement, jamais modifiée une fois appliquée
- `seed.sql` : la « Pizzeria de démo », 15 tables et 17 plats (carte italienne)

| Table | Rôle |
| --- | --- |
| `restaurants` | Un établissement |
| `plats` | Carte : poste, temps de préparation, prix, stock (`null` = non suivi) |
| `tables_salle` | Tables de la salle |
| `commandes` | Une commande envoyée en cuisine, avec l'heure de service visée |
| `lignes` | Un plat d'une commande : quantité, statut, heure de lancement |
| `acces` | Codes PIN par restaurant et par rôle |
| `sessions_acces` | Appareil connecté : restaurant et rôle |

`envoyer_commande(table_id, items)` envoie une commande en une seule transaction : vérifie et déduit le stock (refus si rupture), puis calcule l'heure de lancement de chaque plat. La règle est la même que `src/lib/timing.js` : heure de service = maintenant + préparation la plus longue, chaque plat démarre à cette heure moins son propre temps.

Règles d'accès (RLS) : sans code, rien n'est visible. La salle et l'admin envoient les commandes, la cuisine et l'admin changent le statut des plats, seul l'admin modifie la carte et le stock. Le projet n'accorde aucun droit par défaut aux rôles de l'API : chaque `grant` est écrit dans les migrations.

### Modifier le schéma

```bash
npx supabase migration new nom_du_changement   # crée supabase/migrations/<date>_nom_du_changement.sql
npm run db:push -- --dry-run                   # montre ce qui sera appliqué
npm run db:push                                # applique les migrations en attente
```

La base est partagée : prévenir l'autre dev avant un `db push`.

## Travailler à plusieurs

- Une branche par fonctionnalité, PR vers `main`
- Messages de commit : `feat:`, `fix:`, `chore:`
- `npm test` et `npm run lint` passent avant d'ouvrir la PR

## Couleurs

Les tokens sont dans `src/app/globals.css` (palette provisoire, issue du Figma). Les couleurs de statut n'atteignent le contraste AAA (7:1) que sur fond noir : sur fond crème, les utiliser en fond avec du texte noir. Un statut n'est jamais indiqué par la couleur seule : toujours une icône et un libellé.

## État du projet

Fait :

- Accès par code PIN, règles d'accès (RLS) testées rôle par rôle
- Salle : prise de commande par table, plats en rupture bloqués en direct
- Cuisine : tickets par table, filtre par poste, statuts En attente › À lancer › En retard (2 min) › En cours › Prêt › Servi, mise à jour en temps réel
- Admin : temps de préparation et stock par plat
- `envoyer_commande` : déduction du stock et heure de lancement de chaque plat, en une transaction
- Carte de démo italienne (17 plats)

À faire, dans l'ordre :

1. Stock par ingrédient : tables `ingredients` et `fiches` (quantité par portion), portions possibles par plat, déduction des ingrédients à l'envoi. Spec en discussion, ne pas commencer sans validation de Thomas.
2. Simulateur de rush : bouton dans l'admin et `npm run simulate`, qui envoient de fausses commandes en continu
3. Icône + libellé pour chaque statut et chaque poste (accessibilité : jamais la couleur seule)
4. PWA (manifest, plein écran, écran toujours allumé) et déploiement Vercel
5. Vérifier le rendu sur tablette et à 390 px de large

## Pièges connus

- **Droits** : le projet Supabase n'accorde aucun droit par défaut, même à la clé secrète. Toute nouvelle table a besoin de son `grant ... to authenticated` (et `service_role`) dans la migration, en plus de ses policies RLS. Symptôme : `permission denied for table`.
- **Migrations** : ne jamais modifier une migration déjà appliquée, en créer une nouvelle. `npm run db:push` demande `-- --yes` pour appliquer réellement.
- **Base partagée** : dev et démo sont la même base. Un test qui écrit doit nettoyer derrière lui.
- **Next.js 16** : certaines API ont changé, voir `AGENTS.md` et `node_modules/next/dist/docs/`. `new Date()` au rendu casse le build (prérendu) : le mettre dans un état rempli après chargement.
- **ESLint** (`react-hooks/set-state-in-effect`) : pour charger des données dans un `useEffect`, appeler `supabase...then(...)` et faire les `setState` dans le `then`, comme dans `src/app/salle/page.js`.
- **Couleurs** : sur fond crème, les couleurs de statut servent de fond avec du texte noir, jamais de couleur de texte (contraste insuffisant).
