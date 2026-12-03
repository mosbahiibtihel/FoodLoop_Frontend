# FoodLoop

Application Angular de lutte contre le gaspillage alimentaire : commerces, offres, commandes à retirer, tableaux d’impact et administration.

## Démarrer

Pré requis : Node.js 20 et npm.

```powershell
npm install
npm run start:all
```

Puis ouvrir `http://localhost:4200`. Angular utilise le port 4200 et l’API locale le port 3000. Si le port 3000 est déjà occupé, arrêtez l’ancien JSON Server avant `npm run start:all`.

`npm run seed` régénère toute la base de démo et remplace les données actuelles. Évitez de l’exécuter si vous voulez conserver des inscriptions, réservations ou offres existantes. `npm run refresh:offers` réactive pour 24 heures une offre fictive par commerce sans stock épuisé; il ne réinitialise pas les autres collections.

## Comptes de démonstration

La connexion vérifie l’email et le mot de passe à l’API. Les rôles sont attribués par le serveur et ne sont plus sélectionnés à la connexion. Les comptes fournis sont :

| Rôle | Email |
| --- | --- |
| Administrateur | `admin@foodloop.tn` |
| Commerçant | `merchant@foodloop.tn` |
| Citoyen | `citizen@foodloop.tn` |
| Association | `association@foodloop.tn` |

Mot de passe commun aux quatre comptes de démo : `FoodLoop2026!`. Les mots de passe sont stockés sous forme de dérivés scrypt dans `db.json`, et ne sont pas renvoyés par la ressource `/users`. Les nouvelles inscriptions sont enregistrées par `/auth/register`; elles ne peuvent pas créer de compte administrateur.

Ce mécanisme est conçu pour l’exercice local avec JSON Server, pas pour un déploiement public : les API CRUD de démonstration n’ont pas un contrôle d’accès de production. Ne réutilisez aucun vrai mot de passe.

## Parcours de l’application

- **Restaurants** : le bouton Détails ouvre `/restaurants/:id` et ne montre que les offres actives de ce restaurant.
- **Commande** : le détail d’un surplus (`/listings/:id`) contient un formulaire de quantité, nom, téléphone et heure de retrait. Le total est calculé; le paiement se fait au retrait, aucun paiement en ligne n’est simulé. Les réservations passent à l’état en attente, diminuent le stock et apparaissent dans le suivi.
- **Carte** : `/map` affiche les commerces ayant du stock disponible, une bulle par restaurant, avec les offres et dates limites. Le fond OpenStreetMap nécessite Internet; les marqueurs restent consultables dans la liste si le fond ne charge pas. L’attribution OpenStreetMap est affichée.
- **Dashboard** : KPI calculés, comparaison mensuelle, impact par ville/catégorie/commerçant, alertes et Copilot de règles explicables.
- **Analyste IA** : le bouton d’analyse utilise un fournisseur compatible avec l’API OpenAI s’il est configuré côté serveur. Sans fournisseur, les alertes et recommandations à règles continuent de fonctionner et l’interface explique la configuration manquante.
- **Demo Center** : connexion avec `admin@foodloop.tn`, puis menu Demo Center. La simulation NgRx utilise les services réels et ajoute les résultats de démonstration dans `db.json` à chaque lancement.
- **Admin** : CRUD des utilisateurs, restaurants, annonces, réservations, avis et notifications.

### Activer l’analyse générative

Configurez ces variables dans le terminal qui démarre l’API; ne les placez pas dans Angular ni dans le dépôt :

```powershell
$env:FOODLOOP_AI_ENDPOINT = 'https://votre-fournisseur/v1/chat/completions'
$env:FOODLOOP_AI_MODEL = 'nom-du-modele'
$env:FOODLOOP_AI_API_KEY = 'votre-cle'
npm run api
```

L’endpoint reçoit seulement des indicateurs agrégés (portions, tendances, catégories et signaux), pas de noms ou d’emails. Sans ces variables, l’API retourne une explication claire et le Copilot déterministe reste utilisable.

### Utiliser le Copilot local sans API payante

Ollama est déjà compatible avec le serveur FoodLoop. Installez Ollama, téléchargez un modèle (ex. `ollama run qwen2.5:3b`), puis démarrez FoodLoop avec :

```powershell
npm run start:local-ai
```

Ce script configure l’endpoint local `http://127.0.0.1:11434/v1/chat/completions`, le modèle `qwen2.5:3b` et une clé factice ignorée par Ollama. Le modèle s’exécute sur votre ordinateur : pas de facturation par requête, mais il utilise ses ressources. Vérifiez qu’Ollama tourne avant de cliquer sur « Analyser les données ».

## Architecture et commandes

- Angular 17, modules fonctionnels lazy-loaded, Reactive Forms, Router, Tailwind, RxJS et Signals.
- NgRx Store et Effects pour l’état des offres, réservations, notifications et simulation.
- JSON Server initialisé dans `scripts/api-server.mjs`; routes d’authentification, autorisation, réservations, IA et administration séparées dans `scripts/api/`.
- Base de données de démonstration explicitement fictive dans `db.json`. Les coordonnées déjà présentes sont estimées au centre-ville, pas des GPS réels. Remplacez latitude/longitude et `coordinateAccuracy` par `exact` seulement quand le commerçant a fourni sa position réelle.

```powershell
npm run build
npm run test:ci
npm run format
npm run format:check
```

Les tests unitaires couvrent l’authentification API côté composant/service, la réservation, la carte, les calculs d’impact et la simulation. Ils ne remplacent pas des tests end-to-end automatisés des clics dans l’interface.
