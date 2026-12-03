# FoodLoop — présentation et parcours de démonstration

## Fonctionnalités à montrer

1. Accueil → Annonces : filtres, composant carte imbriqué, statut et actions.
2. Restaurants → Détails : écran individuel et uniquement les produits reliés à l’identifiant du restaurant.
3. Détails d’un produit → formulaire de commande : quantité, nom, téléphone, heure dans le créneau du commerçant et total calculé; la réservation réserve le stock et apparaît dans le suivi. Le paiement est à effectuer au commerce lors du retrait.
4. Réservations : le commerce confirme ou refuse; après confirmation, il valide la collecte. Le client peut ensuite laisser un avis.
5. Carte : fond OpenStreetMap, une bulle par restaurant ayant du surplus actif, filtre ville/produit, échéances urgentes, GPS navigateur optionnel.
6. Dashboard : portions sauvées, économies, partenaires actifs, comparaison mensuelle, impacts géographiques et recommandations opérationnelles.
7. Admin → Demo Center : lancer le workflow NgRx avec offre, réservation, notifications et collecte terminée. Chaque lancement persiste ses enregistrements de démonstration dans JSON Server.

## Routage

Les routes se trouvent dans `src/app/app-routing.module.ts`; le projet utilise les modules Angular, et non un fichier standalone `app.routes.ts`. Les modules sont chargés avec `loadChildren`. Les détails restaurant et annonce utilisent respectivement `/restaurants/:id` et `/listings/:id`. `AuthGuard` protège Dashboard, réservations et profil; `RoleGuard` filtre Admin et Demo Center selon le rôle authentifié.

## Authentification

La page Login demande email et mot de passe, et le serveur trouve le compte par email puis vérifie son dérivé scrypt avec comparaison en temps constant. La réponse fournit le rôle associé au compte; l’utilisateur ne peut pas le choisir. L’inscription appelle `/auth/register`, vérifie l’unicité de l’adresse et interdit la création d’un rôle administrateur. La session de démonstration est conservée en `sessionStorage`.

Comptes fournis : `admin@foodloop.tn`, `merchant@foodloop.tn`, `citizen@foodloop.tn`, `association@foodloop.tn`. Pour chacun : `FoodLoop2026!`.

JSON Server et les guards côté client restent un environnement pédagogique; les endpoints de données ne constituent pas une sécurité de production.

## Carte et données de position

La route `/map` superpose les offres du Store NgRx aux tuiles OpenStreetMap. RxJS combine le chargement des commerces, les changements NgRx des offres et un rafraîchissement temporel toutes les 30 secondes. Les Signals gèrent sélection, filtre par ville, recherche, visibilité des surplus et position GPS de l’utilisateur. Après une réservation, le Store change le stock et les marqueurs se recalculent.

Le jeu de données nomme ses commerces et adresses comme fictifs. Ses coordonnées `city-estimate` sont des estimations de centre-ville et les marqueurs proches sont légèrement écartés visuellement afin de pouvoir cliquer chaque commerce. Ce ne sont pas des adresses GPS. Quand la position réelle est fournie par un commerce, enregistrer latitude, longitude et `coordinateAccuracy: "exact"`; la carte affichera alors les coordonnées enregistrées.

La carte utilise les tuiles standards `tile.openstreetmap.org`, requiert une connexion Internet, montre l’attribution © OpenStreetMap et ne précharge pas les régions hors écran. Si le fond est indisponible, la liste des offres reste utilisable.

## Dashboard et Copilot

`ImpactAnalyticsService` calcule les KPI et ventilations à partir des réservations `completed`. `FoodLoopRescueCopilotService` applique des règles explicables aux stocks, échéances, demandes et données par ville; les alertes incluent preuves et actions, et le bouton de notification écrit dans JSON Server.

Le panneau **Impact Analyst** peut transmettre des indicateurs agrégés à un fournisseur compatible avec l’API Chat Completions. La clé est lue côté serveur via `FOODLOOP_AI_API_KEY`, le modèle via `FOODLOOP_AI_MODEL` et l’URL via `FOODLOOP_AI_ENDPOINT`. Sans fournisseur configuré, les recommandations à règles restent actives et l’interface indique pourquoi l’analyse générative ne répond pas. Ne jamais mettre une clé dans le code Angular.

## Barème : preuves et limites

- **Composants / composants imbriqués** : `FoodListingGrid`, `FoodListingCard`, `ListingActions`, badges et cartes de réservation; les données et événements passent par `@Input`/`@Output`.
- **Directives / pipes** : `appHighlightExpiry`, `appRoleVisible`, `foodFilter`, `foodStatus` et pipes Angular intégrés.
- **Services / HTTP** : services injectables utilisent HttpClient et JSON Server; l’admin couvre six collections.
- **Formulaires** : connexion, inscription, publication, commande/réservation et avis comportent validations.
- **RxJS / Signals / NgRx** : API et séquences asynchrones par Observables/Effects; état local d’interface par Signals.
- **Tests** : `npm run test:ci` lance Jasmine/ChromeHeadless; `npm run build` vérifie le bundle de production. Les tests unitaires ne remplacent pas les parcours end-to-end visuels; un test navigateur complet du login → commande → collecte est un bon complément à la soutenance.

## Commandes de démonstration

```powershell
npm run start:all
```

Le serveur Web démarre sur `http://localhost:4200`, JSON Server sur `http://localhost:3000`. Connexion administrateur : `admin@foodloop.tn` / `FoodLoop2026!`, puis menu **Demo Center** et bouton **Lancer FoodLoop Live Simulation**. `npm run seed` réinitialise toute la base; évitez-le après avoir créé des données à conserver. `npm run refresh:offers` réactive quelques annonces fictives disposant encore de stock pour 24 heures.
