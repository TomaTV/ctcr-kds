![La Passe](docs/banniere.svg)

Écran de cuisine (KDS) pour restaurants (brasseries, bouillons, restaurants traditionnels) : les commandes prises en salle s'affichent en cuisine, triées par table et par poste (chaud, froid, dessert), avec l'heure de lancement de chaque plat pour que toute la table soit servie en même temps. Le stock par plat baisse à l'envoi et un plat en rupture est bloqué côté salle.

Projet CTCR M1 · IIM Digital School · 2026-2027

## Aperçu

![Design system La Passe](docs/captures/design-system.png)

Le design system (`brand/index.html`) sert de référence pour tous les écrans : logos, couleurs, typographies, icônes et composants.

![Format tablette](docs/captures/format-tablette.png)

L'interface est pensée pour le service : grosses touches, titres lisibles de loin, une seule action principale par écran.

## Ce que fait l'outil

| Rôle    | Écran      | Ce qu'on y fait                                                           |
| ------- | ---------- | ------------------------------------------------------------------------- |
| Salle   | `/salle`   | Choisir une table, ajouter les plats, envoyer en cuisine                  |
| Cuisine | `/cuisine` | Tickets par table, filtre par poste, Lancer › Prêt › Servi, en temps réel |
| Admin   | `/admin`   | Temps de préparation et stock par plat, accès salle et cuisine            |

Codes de démo : `1111` (salle), `2222` (cuisine), `3333` (admin).

Chaque appareil ouvre une session Supabase anonyme ; le code le rattache à un restaurant et un rôle (table `sessions_acces`). Les codes sont stockés chiffrés dans `acces`, ceux de démo sont posés par `seed.sql`.

## Stack

- Next.js 16 (App Router), React 19, JavaScript, Tailwind 4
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

Ouvrir http://localhost:3000 pour la page de présentation, puis « Ouvrir l'outil » (`/connexion`) et saisir un code.

## Base de données

Projet Supabase « CTCR », ref `gnrwqgxqhbwoazvzsjme`, région eu-west-1. Une seule base partagée pour le dev et la démo. Pas besoin de compte Supabase : tout passe par le `.env.local`.

Tout le schéma est versionné dans `supabase/` :

- `migrations/` : une migration par changement, jamais modifiée une fois appliquée
- `seed.sql` : la « Pizzeria de démo », 15 tables et 17 plats (carte italienne)

| Table            | Rôle                                                                  |
| ---------------- | --------------------------------------------------------------------- |
| `restaurants`    | Un établissement                                                      |
| `plats`          | Carte : poste, temps de préparation, prix, stock (`null` = non suivi) |
| `tables_salle`   | Tables de la salle                                                    |
| `commandes`      | Une commande envoyée en cuisine, avec l'heure de service visée        |
| `lignes`         | Un plat d'une commande : quantité, statut, heure de lancement         |
| `acces`          | Codes PIN par restaurant et par rôle                                  |
| `sessions_acces` | Appareil connecté : restaurant et rôle                                |

`envoyer_commande(table_id, items)` envoie une commande en une seule transaction : vérifie et déduit le stock (refus si rupture), puis calcule l'heure de lancement de chaque plat. La règle est la même que `src/lib/timing.js` : heure de service = maintenant + préparation la plus longue, chaque plat démarre à cette heure moins son propre temps.

Règles d'accès (RLS) : sans code, rien n'est visible. La salle et l'admin envoient les commandes, la cuisine et l'admin changent le statut des plats, seul l'admin modifie la carte et le stock. Le projet n'accorde aucun droit par défaut aux rôles de l'API : chaque `grant` est écrit dans les migrations.

### Modifier le schéma

```bash
npx supabase migration new nom_du_changement   # crée supabase/migrations/<date>_nom_du_changement.sql
npm run db:push -- --dry-run                   # montre ce qui sera appliqué
npm run db:push                                # applique les migrations en attente
```

La base est partagée : prévenir l'autre dev avant un `db push`.

## Design system

Tout vit dans `brand/` :

| Fichier          | Rôle                                                                                           |
| ---------------- | ---------------------------------------------------------------------------------------------- |
| `tokens.css`     | Source unique des tokens : couleurs, typographie, tailles de touches, espacements, formes      |
| `components.css` | Boutons, chips, cartes, champs, pavé PIN, tickets, composants métier, toast                    |
| `logos/`         | SVG déclinés clair / sombre, icône d'application, favicon ; `sources/` garde les exports Figma |
| `index.html`     | Planche de référence interactive, à ouvrir dans un navigateur                                  |

L'app consomme `tokens.css` via `src/app/globals.css`. Les icônes de l'app (`favicon.ico`, `apple-icon.png`, `icon.svg`) sont générées par `node scripts/icones.mjs`.

Deux polices seulement : **Jua** pour la marque (logo, titre d'écran, numéro de table : trois usages au maximum par écran) et **Archivo** pour toute l'interface. Jua n'a pas de glyphes accentués : tout texte en Jua s'écrit sans accents, avec une apostrophe droite. Les formes suivent une règle simple : une commande est un rectangle arrondi (12 px), un filtre est une pilule, un statut est une étiquette (8 px). Le texte s'adapte au format : 18 px sur téléphone, 22 px sur tablette, 36 px sur un écran de cuisine fixé à un mètre.

## Accessibilité

- Contraste AAA (≥ 7:1) sur tous les couples texte / fond de l'interface.
- Un statut n'est jamais indiqué par la couleur seule : icône + libellé + couleur.
- Touches de 64 px minimum, 80 à 96 px pour les actions principales.
- Focus visible (4 px) et animations désactivées sous `prefers-reduced-motion`.

## État du projet

Fait :

- Accès par code PIN, règles d'accès (RLS) testées rôle par rôle
- Salle : prise de commande par table, plats en rupture bloqués en direct
- Cuisine : tickets par table, filtre par poste, statuts En attente › À lancer › En retard (2 min) › En cours › Prêt › Servi, mise à jour en temps réel
- Admin : temps de préparation et stock par plat
- `envoyer_commande` : déduction du stock et heure de lancement de chaque plat, en une transaction
- Carte de démo italienne (17 plats)
- Design system v2, landing et connexion refaites avec le design system (pavé PIN partagé dans `src/components/CodePin.js`)

À faire, dans l'ordre :

1. Refonte des écrans salle, cuisine et admin avec le design system v2
2. Code PIN par personne : table `personnel`, session rattachée à une personne
3. Simulateur de rush : bouton dans l'admin et `npm run simulate`, qui envoient de fausses commandes en continu
4. PWA (manifest, plein écran, écran toujours allumé) et déploiement Vercel
5. Stock par ingrédient : tables `ingredients` et `fiches` (quantité par portion), portions possibles par plat, déduction des ingrédients à l'envoi. Spec en discussion, ne pas commencer sans validation de Thomas.

## Travailler à plusieurs

- Une branche par fonctionnalité, PR vers `main`
- Messages de commit : `feat:`, `fix:`, `chore:`
- `npm test` et `npm run lint` passent avant d'ouvrir la PR

## Pièges connus

- **Droits** : le projet Supabase n'accorde aucun droit par défaut, même à la clé secrète. Toute nouvelle table a besoin de son `grant ... to authenticated` (et `service_role`) dans la migration, en plus de ses policies RLS. Symptôme : `permission denied for table`.
- **Migrations** : ne jamais modifier une migration déjà appliquée, en créer une nouvelle. `npm run db:push` demande `-- --yes` pour appliquer réellement.
- **Base partagée** : dev et démo sont la même base. Un test qui écrit doit nettoyer derrière lui.
- **Next.js 16** : certaines API ont changé, voir `AGENTS.md` et `node_modules/next/dist/docs/`. `new Date()` au rendu casse le build (prérendu) : le mettre dans un état rempli après chargement.
- **ESLint** (`react-hooks/set-state-in-effect`) : pour charger des données dans un `useEffect`, appeler `supabase...then(...)` et faire les `setState` dans le `then`, comme dans `src/app/salle/page.js`.
- **Couleurs** : sur fond crème, les couleurs de statut servent de fond avec du texte noir, jamais de couleur de texte (contraste insuffisant).
- **Jua** : pas d'accents dans un texte en Jua, sinon la lettre s'affiche dans une autre police.
