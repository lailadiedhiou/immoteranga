# ImmoTeranga

Plateforme web de gestion et de modération d'annonces immobilières au Sénégal (mémoire de Licence 3, IPG/ISTI).

## Technologies
- **Backend** : Java 21, Spring Boot 4.1.1, Spring Security (JWT), Spring Data JPA, architecture hexagonale (`domain`, `application`, `infrastructure`)
- **Base de données** : MySQL 8.0 (environnement cible) ; H2 en mémoire pour le développement
- **Frontend** : Angular 22, TypeScript, Angular Material, Leaflet
- **Déploiement** : Docker et Docker Compose (MySQL, backend, frontend servi par Nginx)

## Lancer en développement (H2)
```bash
cd backend
mvn spring-boot:run -Dspring-boot.run.profiles=dev     # http://localhost:8080 (Swagger : /swagger-ui.html)

cd frontend
bun install && bun start                                # http://localhost:4200
```

## Lancer avec Docker Compose
```bash
cp .env.example .env        # puis remplacer toutes les valeurs (mots de passe, JWT_SECRET)
docker compose up --build -d
```
Les secrets (mots de passe, clé JWT) ne sont jamais écrits dans le code : ils viennent du fichier `.env`.

## Sécurité
Voir `CORRECTIONS_SECURITE.md`.
