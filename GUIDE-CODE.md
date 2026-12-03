# Guide de traçabilité — barème FoodLoop

Ce document indique où ouvrir le code pour démontrer chaque critère. Un fichier présent ne suffit pas : la fonctionnalité doit aussi être exécutée et expliquée.

## 1. Tests des fonctionnalités — 3 points

- `src/app/core/store/foodloop.reducer.spec.ts` : état initial, ajout d'annonce, réservation, décrément de quantité, restauration de quantité après refus, notification lue.
- `src/app/core/services/impact-analytics.service.spec.ts` : KPI réels, comparaison sans historique et alertes de fin d'offre.
- `src/app/core/services/simulation.service.spec.ts` : séquence du scénario métier et transitions de réservation.
- `src/app/features/auth/login.component.spec.ts` : validation du mot de passe et retour à l'URL demandée.
- `src/app/shared/pipes/food-status.pipe.spec.ts` : tests du pipe personnalisé.
- `src/app/core/store/foodloop.reducer.ts` : règles de mise à jour de l'état.
- Exécution : `npm run test:ci` lance Jasmine dans ChromeHeadless.

## 2. Clarté du code — 2 points

- `src/app/core/models/foodloop.models.ts` : modèles et types.
- `src/app/core/services/` : logique métier et accès API séparés de l'affichage.
- `src/app/core/store/` : état global NgRx.
- `src/app/features/` : pages par fonctionnalité.
- `src/app/shared/` : éléments réutilisables.

## 3. Design — 3 points

- `tailwind.config.js` : palette forest, leaf, cream, harvest, coral.
- `src/styles.css` : styles globaux et composants visuels.
- `src/app/app.component.ts` : navigation, layout et pied de page.
- `src/app/features/home/home.component.ts` : accueil.
- `src/app/features/listings/` : cartes et grille d'annonces.
- `src/app/features/dashboard/dashboard.component.ts` : tableau de bord.
- `src/app/features/restaurant-map/restaurant-map.component.ts` : carte réactive des restaurants et surplus (RxJS + Signals).
- `src/app/features/demo-center/demo-center.component.ts` : timeline de simulation.
- Vérifier manuellement les tailles mobiles et les contrastes.

## 4. Directives et pipes — 3 points

Directives intégrées :
- `*ngIf`, `*ngFor` : affichage conditionnel et répétition dans les templates.
- `[ngClass]` : `src/app/features/listings/components/listing-status-badge.component.ts`.
- `[ngStyle]` : `src/app/features/listings/components/food-listing-card.component.ts`.
- `[(ngModel)]` : `src/app/features/listings/components/food-listing-filter.component.ts`.
- `@switch` : `listing-status-badge.component.ts` (syntaxe de contrôle de flux Angular 17).

Directives personnalisées :
- `src/app/shared/directives/highlight-expiry.directive.ts` : met en évidence une annonce proche de l'expiration.
- `src/app/shared/directives/role-visible.directive.ts` : affichage selon le rôle.

Pipes :
- `src/app/shared/pipes/food-status.pipe.ts` : traduction des statuts.
- `src/app/shared/pipes/food-filter.pipe.ts` : filtrage des annonces.
- `DatePipe`, `CurrencyPipe`, `UpperCasePipe`, `DecimalPipe` : templates des cartes et pages.

## 5. Composants Angular — 4 points

Exemples :
- `src/app/app.component.ts`
- `src/app/features/home/home.component.ts`
- `src/app/features/auth/login.component.ts`
- `src/app/features/listings/listings.component.ts`
- `src/app/features/dashboard/dashboard.component.ts`
- `src/app/features/reservations/reservations.component.ts`

## 6. Composants imbriqués — 4 points

Annonces :
- `src/app/features/listings/listings.component.ts` (parent/page)
- `src/app/features/listings/components/food-listing-grid.component.ts`
- `src/app/features/listings/components/food-listing-card.component.ts`
- `src/app/features/listings/components/listing-status-badge.component.ts`
- `src/app/features/listings/components/listing-actions.component.ts`
- `src/app/features/listings/components/food-listing-filter.component.ts`

Réservations :
- `src/app/features/reservations/reservations.component.ts`
- `src/app/features/reservations/components/reservation-card.component.ts`
- `src/app/features/reservations/components/reservation-status-badge.component.ts`
- `src/app/features/reservations/components/reservation-actions.component.ts`

Communication : `@Input()` transmet les données et `@Output()`/`EventEmitter` remontent les actions.
Projection : `src/app/shared/components/card.component.ts` utilise `ng-content` avec sélecteurs `card-header` et `card-footer`.

## 7. Services Angular partagés — 5 points

- `src/app/core/services/auth.service.ts` : connexion/déconnexion de démonstration ; utilisé par connexion et inscription.
- `src/app/core/services/food-listing.service.ts` : CRUD HTTP sur `/listings` via JSON Server ; synchronisation du Store NgRx après réponse API.
- `src/app/core/services/reservation.service.ts` : règles de réservation, POST/PATCH via JSON Server ; utilisé par annonces, dashboard et réservations.
- `src/app/core/services/notification.service.ts` : notifications et marquage comme lu.
- `src/app/core/services/review.service.ts` : avis autorisés après collecte terminée.
- `src/app/core/services/dashboard.service.ts` : statistiques dérivées du Store.
- `src/app/core/services/open-food-facts.service.ts` : appel HTTP public.

Source unique de vérité : les entités métier résident dans le Store NgRx, pas dans des BehaviorSubjects parallèles.

## 8. Formulaires et validation — 5 points

- Connexion : `src/app/features/auth/login.component.ts` (Reactive Forms, required, email, minLength).
- Inscription : `src/app/features/auth/register.component.ts` (Reactive Forms et masque téléphone).
- Publication : `src/app/features/listings/listings.component.ts` (required, min, contrôle prix réduit/prix initial).
- Filtre : `src/app/features/listings/components/food-listing-filter.component.ts` (`ngModel`, two-way binding).
- Réservation : `src/app/core/services/reservation.service.ts` valide le rôle, l'expiration et la quantité.
- Formulaire de réservation : `src/app/features/listings/components/listing-details.component.ts` valide aussi la quantité entière et son maximum courant avant l'envoi.
- Avis : `src/app/features/reservations/reservations.component.ts` et `src/app/core/services/review.service.ts`.
- NGX-Mask : champ téléphone dans `register.component.ts` et `profile.component.ts`.

## 9. Routing — 3 points

- `src/app/app-routing.module.ts` : routes et lazy loading par `loadChildren`.
- `src/app/features/listings/listings.module.ts` : route enfant `:id` et détail d'une annonce.
- `src/app/features/demo-center/demo-center.module.ts` : page protégée du simulateur.
- `src/app/core/guards/auth.guard.ts` : accès aux pages authentifiées.
- `src/app/core/guards/role.guard.ts` : accès Admin selon le rôle.
- Modules chargés à la demande : `src/app/features/*/*.module.ts`.
- `app.routes.ts` n'est pas utilisé : le projet suit l'architecture Angular à modules et conserve `app-routing.module.ts`.

## 10. Services HTTP — 3 points

- `src/app/core/services/open-food-facts.service.ts` : HttpClient GET vers Open Food Facts.
- `src/app/core/store/foodloop.effects.ts` : recherche asynchrone via NgRx Effects.
- `src/app/core/store/foodloop.actions.ts` et `foodloop.reducer.ts` : états de recherche et résultats.
- `src/app/core/interceptors/error.interceptor.ts` : gestion globale des erreurs HTTP.
- `src/app/core/interceptors/loading.interceptor.ts` : compteur de requêtes actives sous forme de Signal.
- `src/app/core/services/impact-analytics.service.ts` et `foodloop-rescue-copilot.service.ts` : statistiques et recommandations depuis les données FoodLoop.
- `src/app/core/services/simulation.service.ts` + `src/app/core/store/foodloop.effects.ts` : étapes réelles de la simulation avec JSON Server et NgRx.

Les services HTTP synchronisent JSON Server et NgRx. La console `/admin` fournit le CRUD des utilisateurs, restaurants, annonces, réservations, avis et notifications.

## 11. Questions de cours et de code — 5 points

Pour la préparation orale, chaque développeuse doit être capable d'expliquer les fichiers cités dans les dix sections précédentes, et notamment :
- Modules, composants, templates et Data Binding.
- `@Input`, `@Output`, EventEmitter et `ng-content`.
- Services, injection de dépendances et cycle de vie.
- Directives, pipes et formulaires.
- Observable, opérateurs RxJS, Signals et NgRx (Actions, Reducers, Selectors, Effects).
- Routing, Guards et Lazy Loading.
- HttpClient, Interceptors, API publique et erreurs réseau.
- SSR, hydratation et limites de la simulation frontend-only.

## Technologies complémentaires du cours

- Angular Material : `MatTooltipModule` importé dans `src/app/shared/shared.module.ts`, utilisé dans `listing-actions.component.ts`.
- NGX-Toastr : configuré dans `src/app/app.module.ts` et utilisé dans les services/composants.
- NGX-Mask : `NgxMaskDirective` exportée par `SharedModule`, utilisée dans les champs téléphone.
- SSR : `src/main.server.ts`, `src/app/app.server.module.ts`, `server.ts`, configuration `angular.json`.
- Hydratation : `provideClientHydration()` dans `src/app/app.module.ts`, avec cache HTTP de transfert Angular pour les requêtes compatibles.

## Limites à ne pas masquer pendant l'évaluation

Le projet est un prototype pédagogique. La connexion et l'inscription vérifient les mots de passe sur l'API; les mots de passe de démonstration sont hachés par scrypt dans `db.json`. Les CRUD locaux ne remplacent pas les contrôles d'accès d'un déploiement réel. Le Store se recharge depuis l'API au démarrage. Le Copilot de règles est disponible sans clé; l'analyste génératif requiert un fournisseur compatible configuré avec les variables serveur dans README. Les données de restaurants sont fictives et les coordonnées existantes sont estimées au centre-ville; la position navigateur de l'utilisateur reste locale et facultative.


## JSON Server et CRUD REST
- `db.json` : stockage local des annonces, réservations, avis, notifications et utilisateurs.
- `src/app/core/services/food-listing.service.ts` : `HttpClient` pour GET, POST, PUT, PATCH et DELETE sur `/listings`.
- `src/app/core/services/reservation.service.ts` : POST/PATCH sur `/reservations` et mise à jour de quantité sur `/listings/:id`.
- `src/app/core/services/review.service.ts` : GET/POST sur `/reviews`.
- `/admin` : CRUD de toutes les collections JSON Server.
- `src/app/core/services/notification.service.ts` : création persistée d'une notification prioritaire.
- `src/app/app.component.ts` : chargement initial de l'API dans le Store NgRx.
- Démarrage : `npm run start:all` (Angular 4200 + API 3000).

NgRx reste le store client : les services attendent la réponse HTTP puis dispatchent les actions pour synchroniser l'interface. JSON Server est une API simulée de développement, pas un backend sécurisé de production.


## Jeu de données de démonstration

`npm run seed` exécute `scripts/seed.mjs` et reconstruit `db.json` avec 100 restaurants, 400 surplus, 93 utilisateurs, 150 réservations, 30 avis et 30 notifications. Le schéma des annonces suit `FoodListing`; chaque annonce référence un `restaurantId` et conserve `merchantId: user-merchant` afin que le compte commerçant simulé puisse gérer le catalogue de démonstration. Les données sont fictives. La page `/restaurants` lit la collection via `RestaurantService` et `HttpClient`.
