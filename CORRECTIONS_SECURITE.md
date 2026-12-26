# Corrections de sécurité — ImmoTeranga

Chaque point : le problème, la correction, **où** elle se trouve (fichier, méthode, lignes de cette version), comment la tester et une phrase pour l'oral.
Les numéros de ligne valent pour les fichiers livrés ; ils bougent si vous modifiez ensuite les fichiers.

## 1. Inscription possible avec le rôle administrateur
- **Problème :** le formulaire d'inscription accepte le champ `role`, y compris `ADMIN`.
- **Correction :** refus explicite (403) si `role == ADMIN`. Le compte administrateur est créé hors inscription (`ProdDataInitializer`, ou directement en base).
- **Où :** `backend/src/main/java/sn/immoteranga/application/service/impl/AuthApplicationServiceImpl.java` → méthode `inscription`, l. 33-34.
- **Test :** `POST /api/auth/inscription` avec `"role":"ADMIN"` → **403**. Avec `CLIENT` → 201.
- **À l'oral :** « Le serveur ne fait pas confiance au formulaire : le rôle ADMIN est interdit à l'inscription, quel que soit ce qu'envoie le client. »

## 2. Modification du profil d'un autre utilisateur
- **Problème :** n'importe quel utilisateur connecté pouvait modifier le profil, changer le mot de passe et lire les coordonnées d'un autre compte en changeant l'`id` dans l'URL.
- **Correction :** vérification que l'`id` demandé est celui de l'utilisateur du jeton (ou ADMIN pour modifier / consulter). Le changement de mot de passe est réservé au propriétaire du compte. `GET /{id}` ne renvoie à un tiers que les informations publiques (nom, prénom, rôle, agence), sans e-mail, téléphone ni adresse.
- **Où :** `backend/src/main/java/sn/immoteranga/infrastructure/rest/UtilisateurController.java` → `getById` (l. 39), `update` (l. 53), `updatePassword` (l. 65) et la méthode d'aide `estSoiOuAdmin` (l. 99).
- **Test :** connecté en CLIENT, `PUT /api/utilisateurs/<id d'un autre>` → **403** ; `PUT /api/utilisateurs/<mon id>` → 200.
- **À l'oral :** « Le contrôle se fait côté serveur à partir du jeton, pas à partir de l'identifiant envoyé dans l'URL. »

## 3. Consultation publique d'annonces non validées
- **Problème :** `GET /api/annonces/public/{id}` renvoyait l'annonce quel que soit son statut (EN_ATTENTE ou REJETEE). La recherche et la liste publiques filtraient déjà sur VALIDEE.
- **Correction :** une annonce non validée n'est visible que par son propriétaire et l'administrateur (token présent) ; pour les autres : **404**. Le bouton « Voir » de la modération continue donc de fonctionner.
- **Où :** `backend/src/main/java/sn/immoteranga/infrastructure/rest/AnnonceController.java` → `getPublicAnnonce` (l. 54), `getById` (l. 90) et la méthode `annonceVisible` (l. 140).
- **Test :** sans jeton, `GET /api/annonces/public/<id d'une annonce EN_ATTENTE>` → **404** ; avec le jeton de son propriétaire ou de l'admin → 200.

## 4. Clé de signature JWT enregistrée dans le code source
- **Problème :** la clé était écrite en clair dans `application.yml`, dans un dépôt public.
- **Correction :** la clé vient de la variable d'environnement `JWT_SECRET` (obligatoire, sans valeur par défaut). `docker-compose.yml` la lit dans le fichier `.env` (ignoré par Git ; modèle : `.env.example`). En développement (profil `dev`), `application-dev.yml` fournit une clé réservée au développement.
- **Où :** `backend/src/main/resources/application.yml` l. 22 ; `backend/src/main/resources/application-dev.yml` l. 20 ; `docker-compose.yml` l. 34. Le code qui la lit (`JwtTokenProvider`) n'a pas changé.
- **À faire absolument :** l'ancienne clé est dans l'historique Git public. Considérez-la comme compromise : générez-en une nouvelle (`openssl rand -base64 64`) et ne réutilisez jamais l'ancienne.
- **Test :** lancer le backend en profil prod sans `JWT_SECRET` → échec au démarrage (comportement voulu).

## 5. Désactivation incomplète des comptes
- **Problème :** un compte désactivé ne pouvait plus se connecter, mais un jeton déjà émis restait valable jusqu'à 24 h.
- **Correction :** le filtre JWT n'authentifie la requête que si `userDetails.isEnabled()`. Un compte désactivé perd donc l'accès immédiatement.
- **Où :** `backend/src/main/java/sn/immoteranga/infrastructure/security/JwtAuthenticationFilter.java` → `doFilterInternal`, l. 38-43.
- **Test :** connecté en CLIENT (jeton conservé), l'admin appelle `PUT /api/utilisateurs/<id>/toggle-actif`, puis le CLIENT rappelle une route protégée avec son ancien jeton → refusé (403).

## 6. Consultation des demandes de visite d'un autre propriétaire
- **Problème :** `GET /api/visites/annonce/{annonceId}` renvoyait les demandes de n'importe quelle annonce à tout propriétaire/agence.
- **Correction :** vérification que l'annonce appartient à l'utilisateur connecté (ou ADMIN), sinon **403**.
- **Où :** `backend/src/main/java/sn/immoteranga/infrastructure/rest/VisiteController.java` → `getByAnnonce` (l. 80) ; `backend/src/main/java/sn/immoteranga/application/service/impl/VisiteApplicationServiceImpl.java` → nouvelle méthode `getByAnnonceId(annonceId, utilisateurId, admin)` (l. 75).
- **Test :** propriétaire B appelle `/api/visites/annonce/<annonce de A>` → **403**.

## 7. Risque d'injection HTML dans la carte
- **Problème :** l'ancienne version construisait le popup Leaflet avec une chaîne HTML contenant le titre et la ville (XSS stocké possible).
- **Correction :** le popup est construit avec des éléments DOM et `textContent` (le texte n'est jamais interprété comme du HTML). L'URL de l'image n'est acceptée que si elle commence par `http://` ou `https://`.
- **Où :** `frontend/src/app/features/map/map.component.ts` → `buildPopupElement` (l. 274), test de l'URL l. 281. La page détail était déjà sûre (`textContent`).
- **Attention :** cette correction existait seulement dans votre dossier local (non commitée). Le dépôt public contient encore l'ancienne version tant que vous n'avez pas fait `git add` / `commit` / `push`.
- **Test :** créer une annonce avec le titre `<img src=x onerror=alert(1)>` : le popup affiche le texte tel quel, sans exécuter de code.

## 8. Autres problèmes de configuration
| Problème | Correction | Où |
|---|---|---|
| Route de debug publique `GET /api/auth/hash` | supprimée | `AuthController` |
| Console H2 ouverte à tous | accessible seulement si `spring.h2.console.enabled=true` (profil dev) | `backend/src/main/java/sn/immoteranga/infrastructure/security/SecurityConfig.java` l. 61 ; `backend/src/main/resources/application-dev.yml` : `web-allow-others: false` |
| CORS : toutes les origines + cookies | origines listées dans `app.cors.allowed-origins` (par défaut `http://localhost:4200`), en-têtes limités, `allowCredentials=false` (le jeton passe par l'en-tête `Authorization`) | `backend/src/main/java/sn/immoteranga/infrastructure/security/SecurityConfig.java` l. 108-111 ; `backend/src/main/java/sn/immoteranga/infrastructure/config/WebConfig.java` l. 17 |
| Mots de passe MySQL (root/root, immoteranga123) écrits dans `docker-compose.yml` ; port 3306 ouvert à tous | variables du fichier `.env` obligatoires ; port limité à `127.0.0.1` | `docker-compose.yml` |
| Compte MySQL root sans mot de passe par défaut | `DB_USERNAME` / `DB_PASSWORD` | `backend/src/main/resources/application.yml` l. 4-5 |
| Mot de passe admin par défaut et comptes de démo en `password123` en profil prod | `ADMIN_PASSWORD` et `DEMO_PASSWORD` obligatoires (variables d'environnement) | `backend/src/main/java/sn/immoteranga/infrastructure/config/ProdDataInitializer.java` l. 105 et 117 |
| Swagger public en production | désactivé par défaut (`SWAGGER_ENABLED=false`), activé en profil dev | `backend/src/main/resources/application.yml` (bloc `springdoc`) ; `backend/src/main/resources/application-dev.yml` |

## Ce qui reste volontairement tel quel (à pouvoir expliquer)
- Le jeton est gardé dans le `localStorage` (plus exposé à une attaque XSS qu'un cookie HttpOnly) : limite déjà indiquée au § 5.4 du mémoire.
- Un jeton n'est pas révoquable avant son expiration (24 h), sauf si le compte est désactivé (point 5).
- `ddl-auto: update` : pratique pour un projet étudiant ; en vraie production on utiliserait des migrations (Flyway).
- Les erreurs « métier » restent des `RuntimeException` (réponse 500) à certains endroits ; les nouveaux refus d'accès renvoient bien 403 / 404.
- Les e-mails et téléphones des propriétaires apparaissent encore dans les annonces publiques (`AnnonceDto`) : à masquer si vous voulez aller plus loin.
- Latitude et longitude : bornes serveur/angular (`-90..90`, `-180..180`) et obligation de fournir les deux ensemble.

## Cohérence avec le mémoire (à corriger côté Word)
- **Spring Boot :** le `pom.xml` indique la version **4.1.1** ; le § 4.1 du mémoire peut mentionner « Spring Boot 4.1 » ou préciser **4.1.1** pour être exact.
- **Initialiseurs de données :** `DataInitializer` = profil **dev**, `ProdDataInitializer` = profil **prod** (annexe H.2 et H.4 à corriger).
- **Algorithme JWT :** la clé fait plus de 512 bits, donc la signature est très probablement **HS512**, pas HMAC-SHA256 comme écrit au § 3.6 et dans le glossaire. Collez un jeton sur jwt.io et lisez `alg`.
- **Clé JWT / mots de passe :** le mémoire peut préciser qu'ils sont désormais fournis par variables d'environnement.
