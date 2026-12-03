# Checklist de validation du barème FoodLoop (40 points)

Cochez un élément uniquement après avoir ouvert le fichier, exécuté la fonctionnalité et vérifié son comportement. La présence d'un fichier seule ne valide pas un point.

## 1. Tests des fonctionnalités — 3 pts
- [x] Test de l'état initial NgRx — `src/app/core/store/foodloop.reducer.spec.ts`
- [x] Test d'ajout d'annonce — même fichier
- [x] Test de création de réservation dans le reducer et de décrément de quantité — même fichier
- [x] Test de restauration de quantité après refus — même fichier
- [x] Test de notification lue — même fichier
- [x] Tests du pipe — `src/app/shared/pipes/food-status.pipe.spec.ts`
- [ ] Ajouter tests unitaires des services métier
- [ ] Ajouter tests de composants et formulaires
- [ ] Ajouter parcours end-to-end (citoyen réserve, commerçant confirme, collecte, avis)
- [ ] Exécuter `npm test` et conserver le résultat de test

## 2. Clarté du code — 2 pts
- [x] Séparation `core`, `shared`, `features`
- [x] Modèles TypeScript dans `core/models`
- [x] Logique métier extraite dans les services
- [x] État global centralisé dans NgRx
- [ ] Vérifier qu'aucun abonnement manuel ne fuit (préférer `async` pipe / `takeUntilDestroyed`)
- [ ] Exécuter le build production et corriger tous les avertissements pertinents
- [ ] Chaque développeuse sait expliquer les fichiers qu'elle présente

## 3. Design Tailwind / couleurs / IHM — 3 pts
- [x] Palette FoodLoop dans `tailwind.config.js`
- [x] Styles globaux dans `src/styles.css`
- [x] Landing page, navbar, annonces, dashboard, profil et admin
- [x] Composants cartes et badges cohérents
- [ ] Vérifier les pages en largeur mobile, tablette et desktop
- [ ] Vérifier contrastes, focus clavier et libellés accessibles
- [ ] Tester états vides, erreurs API et chargement sur navigateur

## 4. Directives et pipes — 3 pts
- [x] Directives intégrées `*ngIf` et `*ngFor`
- [x] `ngClass` — badge de statut
- [x] `ngStyle` — image de carte
- [x] `ngModel` — filtres
- [x] Contrôle de flux Angular 17 `@if`, `@for`, `@switch`
- [x] Directive personnalisée `appHighlightExpiry`
- [x] Directive personnalisée `appRoleVisible`
- [x] Pipe personnalisé `FoodStatusPipe`
- [x] Pipe personnalisé `FoodFilterPipe`
- [x] Pipes intégrés Date, Currency, UpperCase et Decimal
- [ ] Démontrer chaque exemple en ouvrant l'écran concerné

## 5. Composants Angular — 4 pts
- [x] Plus de quatre composants Angular
- [x] Pages dédiées aux fonctionnalités
- [x] Composants déclarés dans leurs FeatureModules
- [ ] Expliquer le rôle et le cycle de vie d'un composant pendant la soutenance

## 6. Composants imbriqués — 4 pts
- [x] Page annonces → filtre → grille → carte → badge/actions
- [x] Page réservations → carte → badge/actions
- [x] `@Input()` pour transmettre données et options
- [x] `@Output()` / `EventEmitter` pour remonter les actions
- [x] `ng-content` dans `CardComponent`, réutilisé sur l'accueil
- [ ] Montrer en direct le trajet d'un événement enfant vers le parent

## 7. Services Angular partagés — 5 pts
- [x] `AuthService` — connexion/inscription
- [x] `FoodListingService` — CRUD HTTP des annonces via JSON Server
- [x] `ReservationService` — réservation, transitions et appels HTTP JSON Server
- [x] `NotificationService` — notification / marquage lu
- [x] `ReviewService` — avis après collecte
- [x] `DashboardService` — statistiques dérivées
- [x] `OpenFoodFactsService` — recherche API publique
- [ ] Ajouter tests dédiés aux services
- [ ] Expliquer l'injection de dépendances et la portée `providedIn: 'root'`

## 8. Formulaires + validation — 5 pts
- [x] Connexion avec Reactive Forms et validators
- [x] Inscription avec Reactive Forms
- [x] Création / modification annonce
- [x] Validation prix réduit ≤ prix initial
- [x] Quantité entière positive et validation métier
- [x] Formulaire d'avis avec note et commentaire
- [x] Filtre avec `[(ngModel)]`
- [x] NGX-Mask sur téléphone
- [ ] Ajouter des messages d'erreur champ par champ plus détaillés
- [ ] Tester tous les cas limites dans l'interface

## 9. Routing — 3 pts
- [x] Angular Router
- [x] Modules fonctionnels lazy-loaded avec `loadChildren`
- [x] AuthGuard
- [x] RoleGuard sur `/admin`
- [x] Routes login, register, listings, dashboard, reservations, profile, admin, home, not-found
- [ ] Ajouter route détail `/listings/:id` si exigée dans le scénario final
- [ ] Tester accès direct aux routes protégées après rechargement

## 10. Services HTTP — 3 pts
- [x] HttpClient GET Open Food Facts
- [x] Service API dédié
- [x] NgRx Effect pour le chargement asynchrone
- [x] États de chargement et d'erreur de recherche
- [x] ErrorInterceptor et LoadingInterceptor
- [x] Aucune API CRUD externe, conformément à la contrainte frontend-only
- [ ] Tester API indisponible / limite de requêtes / réponse vide
- [ ] Expliquer pourquoi Open Food Facts n'est pas la base des annonces FoodLoop

## 11. Questions du cours et du code — 5 pts
- [ ] Composants, modules et Data Binding
- [ ] Directives et pipes
- [ ] `@Input`, `@Output`, `EventEmitter`, `ng-content`
- [ ] Services, DI et singleton
- [ ] Reactive Forms, validators et `ngModel`
- [ ] Observable, RxJS et Signals
- [ ] NgRx Actions, Reducers, Selectors et Effects
- [ ] Routing, Guards et Lazy Loading
- [ ] HttpClient et Interceptors
- [ ] SSR, hydratation et limites du rendu serveur
- [ ] Chaque développeuse sait expliquer les choix et limites du projet

## Technologies complémentaires prévues dans le cours
- [x] Angular Material : `MatTooltipModule` dans `SharedModule`, utilisé dans les actions d'annonce
- [x] NGX-Toastr : configuré dans `AppModule`, utilisé pour retours utilisateur
- [x] NGX-Mask : directive partagée, utilisée pour téléphone
- [x] SSR via `@angular/ssr`, `main.server.ts`, `server.ts`
- [x] Hydratation Angular avec cache HTTP de transfert intégré pour les requêtes compatibles
- [ ] Vérifier le rendu SSR sur navigateur et corriger les différences éventuelles

## Résultat

Le projet couvre une grande partie des notions et possède une base de tests, mais **les points de tests fonctionnels, l'accessibilité responsive et la préparation orale restent à valider par exécution réelle**. Ne cochez pas les cases restantes avant de les avoir vérifiées.
