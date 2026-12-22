# Scénarios de démo

Des services joués sur la vraie base : les écrans se remplissent tout seuls pendant qu'on parle.

## Préparer

1. `npm run build` puis `npm start`.
2. Trois écrans : `/connexion` avec **Salle** (1111), **Cuisine** (2222), **Admin** (3333). Idéalement une tablette en cuisine et un téléphone en salle.
3. Vérifier que le plan de salle est vide. Sinon `npm run scenario -- nettoyer`.

Après chaque scénario : `npm run scenario -- nettoyer` (retire les commandes créées et rend les stocks). La base est partagée avec le dev.

## 1. Une table, trois cuissons (3 min)

L'histoire à raconter en premier.

| Qui parle dit                                        | À faire                                 | On voit                                            |
| ---------------------------------------------------- | --------------------------------------- | -------------------------------------------------- |
| « Table 8 : risotto, pizza, salade. 22, 12, 8 min. » | `npm run scenario -- service --cuisine` | Le bon arrive en cuisine sans recharger            |
| « La cuisine ne calcule rien. »                      | Montrer les heures de lancement         | Risotto tout de suite, pizza à +10, salade à +14   |
| « Tout sort en même temps. »                         | Attendre (une minute de service = 1 s)  | Les trois plats passent « Prêt » presque ensemble  |
| « La salle le sait sans passer en cuisine. »         | Montrer le plan de salle                | La table 8 passe en prête à servir, puis se libère |

Sans `--cuisine`, c'est vous qui appuyez sur **Lancer** et **Prêt**.

## 2. Le coup de feu (2 min)

`npm run scenario -- rush` envoie six tables en 35 secondes. Ajouter `--cuisine` pour les voir avancer.

À montrer : les bons triés par urgence, le filtre par poste (chaud, froid, desserts), le plan de salle qui se colore.

## 3. La dernière burrata (1 min)

Ouvrir la salle, puis `npm run scenario -- rupture`.

La table 10 prend la dernière burrata. La table 13 est refusée : « Rupture : Burrata et tomates anciennes ». Côté salle le plat est barré, côté admin le stock est à 0.

Variante à la main : composer une burrata en salle **avant** de lancer le scénario, puis appuyer sur **Envoyer**.

## 4. Un service en retard (1 min)

`npm run scenario -- retard` crée des bons déjà vieux de quelques minutes.

À montrer : le rouge en cuisine (icône et texte, pas seulement la couleur), ce qu'il faut lancer en premier, **Annuler** après un appui par erreur.

## Trame de présentation (8 min)

1. Le problème (1 min) : une table, des plats qui ne cuisent pas à la même vitesse.
2. La page d'accueil (2 min) : faire défiler le film, puis toucher le cadran pour changer la commande.
3. Scénario 1 en direct (3 min).
4. Scénario 3 (1 min).
5. La suite (1 min) : voir « État du projet » dans le README.

Secours si le réseau tombe : `/maquettes/cuisine` et `/maquettes/salle` tournent sans base.
