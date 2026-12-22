![La Passe](docs/banniere.svg)

Écran de cuisine (KDS) pour restaurants (brasseries, bouillons, restaurants traditionnels) : les commandes prises en salle s'affichent en cuisine, triées par table et par poste (chaud, froid, dessert), avec l'heure de lancement de chaque plat pour que toute la table soit servie en même temps. Le stock par plat baisse à l'envoi et un plat en rupture est bloqué côté salle.

Projet CTCR M1 · IIM Digital School · 2026-2027

## Aperçu

![Cuisine sur tablette](docs/captures/cuisine-tablette.png)

![Salle sur tablette](docs/captures/format-tablette.png)

![Connexion, plan, commande et cuisine sur téléphone](docs/captures/telephone.png)

![Carte et stock sur tablette](docs/captures/admin-tablette.png)

## Ce que fait l'outil

| Rôle    | Écran      | Code de démo | Ce qu'on y fait                                                                                                                      |
| ------- | ---------- | ------------ | ------------------------------------------------------------------------------------------------------------------------------------ |
| Salle   | `/salle`   | `1111`       | Toucher une table sur le plan, composer la commande, l'envoyer, voir où en est chaque table                                          |
| Cuisine | `/cuisine` | `2222`       | Bons en temps réel, heure de lancement de chaque plat, retards, filtre par poste, Lancer › Prêt › Servi, annuler un appui par erreur |
| Admin   | `/admin`   | `3333`       | Stock et temps de préparation avec + et −, rupture, suivi du stock, plat retiré ou remis à la carte ; accès aux deux autres écrans   |

`/connexion` ouvre un poste avec le code à 4 chiffres. « Changer de poste » le referme.

Chaque onglet a sa propre session Supabase anonyme ; le code la rattache à un restaurant et un rôle (table `sessions_acces`). Les codes sont stockés chiffrés dans `acces`, ceux de démo sont posés par `seed.sql`.

## Parcours de démo

À faire avec deux ou trois onglets côte à côte, ou plusieurs appareils.

1. Onglet 1 : `/connexion`, **Salle**. Onglet 2 : `/connexion`, **Cuisine**. Onglet 3 : `/connexion`, **Admin**.
2. Salle : toucher la table 8, ajouter un risotto et une burrata, **Envoyer**. La table passe en noir avec les minutes restantes.
3. Cuisine : le bon arrive sans recharger. Le risotto est à lancer tout de suite, la burrata affiche son heure de lancement.
4. Admin : le stock des deux plats a baissé.
5. Cuisine : **Lancer** puis **Prêt** sur chaque plat. Le bon passe en vert, la table aussi côté salle.
6. Cuisine : **Servir toute la table**. **Annuler** reste proposé quelques secondes.
7. Admin : ouvrir la burrata, **Rupture**. Elle est barrée côté salle ; si elle était déjà dans une commande en préparation, l'envoi est bloqué et la salle peut la retirer d'un appui.

La base est partagée : après une démo, passer les bons à « Servi » et remettre les stocks depuis l'admin.

## Scénarios de démo

`npm run scenario -- service --cuisine` joue un service complet sur la base ; aussi `rush`, `rupture`, `retard`, puis `nettoyer`. Trame de présentation : [docs/scenarios.md](docs/scenarios.md).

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

Ouvrir http://localhost:3000 pour la page de présentation, puis « Se connecter » (`/connexion`).

Pour essayer sur un téléphone ou une tablette du même réseau, utiliser la version de production : `npm run build` puis `npm start`, et ouvrir `http://<adresse IP du PC>:3000` sur l'appareil. `npm run dev` bloque les autres machines par défaut.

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

Plusieurs appareils peuvent agir en même temps : un changement de statut ne s'applique que si le plat est encore au statut affiché, et les + et − de l'admin partent de la valeur en base (`src/lib/donnees.js`).

Règles d'accès (RLS) : sans code, rien n'est visible. La salle et l'admin envoient les commandes, la cuisine et l'admin changent le statut des plats, seul l'admin modifie la carte et le stock. Le projet n'accorde aucun droit par défaut aux rôles de l'API : chaque `grant` est écrit dans les migrations.

### Modifier le schéma

```bash
npx supabase migration new nom_du_changement   # crée supabase/migrations/<date>_nom_du_changement.sql
npm run db:push -- --dry-run                   # montre ce qui sera appliqué
npm run db:push                                # applique les migrations en attente
```

La base est partagée : prévenir l'autre dev avant un `db push`.

## Design system

Référence : la page `/design` de l'application (logos, couleurs, typographie, composants).

![Design system La Passe](docs/captures/design-system.png)

Les tokens sont dans `brand/tokens.css` (thème Tailwind), les logos dans `brand/logos/`, les composants dans `src/components/`. Les icônes de l'app sont générées par `node scripts/icones.mjs`.

Police : **Onest**, pour les titres comme pour l'interface. Le plan de salle est un schéma inspiré d'Al Dente (Nanterre), décrit dans `src/lib/plan.js`.

Couleurs : orange = marque et "à faire maintenant", rouge foncé = en retard ou en rupture, vert = prêt. Jamais de texte blanc sur orange.

Les maquettes `/maquettes/salle` et `/maquettes/cuisine` tournent sur des données inventées, sans base. `/maquettes/salle` montre la commande place par place, qui n'existe pas encore dans l'outil.

## Accessibilité

- Texte encre sur les fonds clairs, orange et vert ; texte blanc sur encre et rouge.
- Un statut n'est jamais indiqué par la couleur seule : icône + libellé + couleur.
- Actions de service de 56 px minimum, utilisables au pouce.
- Focus visible et animations désactivées sous `prefers-reduced-motion`.

## État du projet

Fait et branché sur la base :

- Connexion par code PIN, un rôle par onglet, règles d'accès (RLS)
- Salle : plan des tables avec leur état, commande par table, brouillon gardé si la page se recharge, blocage des ruptures en direct, suivi jusqu'à « prête à servir »
- Cuisine : bons en temps réel, états En attente › À lancer › En retard (2 min) › En cours › Prêt › Servi, filtre par poste, annulation
- Admin : stock, temps de préparation, rupture, suivi du stock, plats retirés de la carte
- Coupure réseau : bandeau « Hors connexion », envoi bloqué, reprise automatique
- Landing, design system `/design`, maquettes

Limites actuelles, qui demandent une migration :

- Seule la cuisine (ou l'admin) peut passer un plat à « Servi » : la salle n'a pas ce droit
- Une commande envoyée ne peut être ni modifiée ni annulée depuis l'outil
- Une table redevient « libre » dès que tout est servi : ni addition ni clôture de table
- `commandes.statut` reste à `envoyee` : l'avancement se lit sur les lignes
- Si la réponse se perd pendant un envoi, la salle doit vérifier la table avant de renvoyer : la base ne reconnaît pas un doublon
- La base a 15 tables et le plan 14 : la table 15 apparaît sous le plan, « Hors du plan »

À faire, dans l'ordre :

1. Trancher les limites ci-dessus, puis écrire les migrations retenues
2. Commande place par place (maquette prête, colonne à ajouter dans `lignes`)
3. Code PIN par personne : table `personnel`, session rattachée à une personne
4. Simulateur de rush depuis l'admin (`npm run scenario` le fait déjà en ligne de commande)
5. PWA (manifest, plein écran, écran toujours allumé) et déploiement Vercel
6. Stock par ingrédient : tables `ingredients` et `fiches` (quantité par portion), portions possibles par plat, déduction des ingrédients à l'envoi. Spec en discussion, ne pas commencer sans validation de Thomas.

## Travailler à plusieurs

- Une branche par fonctionnalité, PR vers `main`
- Messages de commit : `feat:`, `fix:`, `chore:`
- `npm test` et `npm run lint` passent avant d'ouvrir la PR

## Pièges connus

- **Droits** : le projet Supabase n'accorde aucun droit par défaut, même à la clé secrète. Toute nouvelle table a besoin de son `grant ... to authenticated` (et `service_role`) dans la migration, en plus de ses policies RLS. Symptôme : `permission denied for table`.
- **Migrations** : ne jamais modifier une migration déjà appliquée, en créer une nouvelle. `npm run db:push` demande `-- --yes` pour appliquer réellement.
- **Base partagée** : dev et démo sont la même base. Un test qui écrit doit nettoyer derrière lui.
- **Next.js 16** : certaines API ont changé, voir `AGENTS.md` et `node_modules/next/dist/docs/`. `new Date()` au rendu casse le build (prérendu) : le mettre dans un état rempli après chargement.
- **ESLint** (`react-hooks/set-state-in-effect`) : pour charger des données dans un `useEffect`, passer par `src/components/useDirect.js`, qui recharge aussi à chaque changement en base.
- **Pages gardées en mémoire** : avec `cacheComponents`, Next.js masque la page quittée sans la démonter. Tout état à remettre à zéro doit l'être dans un nettoyage de `useLayoutEffect`, comme dans `src/components/Garde.js`.
- **Sessions** : elles sont dans `sessionStorage`, donc propres à chaque onglet. Fermer l'onglet demande de ressaisir le code.
