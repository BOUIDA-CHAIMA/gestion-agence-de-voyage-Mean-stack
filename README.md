# Agence de Voyage — Application MEAN Stack

Application de gestion de voyages et destinations touristiques réalisée avec MongoDB, Express, Angular 17 et Node.js.

## Technologies

- **Backend** : Node.js, Express, Mongoose, dotenv, Multer,JWT
- **Frontend** : Angular 17, Material , SweetAlert2
- **Base de données** : MongoDB

## Lancement

### Backend
```bash
cd backend
npm install
npm run dev
npx nodemon indew.js
```

### Frontend
```bash
cd frontend
npm install
ng serve
```

### Initialiser les données
```bash
cd backend
node index.js
```

## API Endpoints

###Destinations
- `GET /api/destinations` — Liste (filtres: search, continent)
- `GET /api/destinations/:id` — Détail
- `POST /api/destinations` — Créer
- `PUT /api/destinations/:id` — Modifier
- `DELETE /api/destinations/:id` — Supprimer

##Voyages
- `GET /api/voyages` — Liste (filtres: search, destination, prixMin, prixMax, type, sort, page, limit)
- `GET /api/voyages/:id` — Détail (populate destination)
- `POST /api/voyages` — Créer
- `PUT /api/voyages/:id` — Modifier
- `DELETE /api/voyages/:id` — Supprimer
- `POST /api/voyages/:id/reserver` — Réserver

## Fonctionnalités

-  CRUD complet Voyages et Destinations
-  Association Voyage ↔ Destination (populate Mongoose)
-  Recherche par nom
-  Filtrage par destination, prix, type
-  Tri par prix et durée
-  Pagination
-  Upload d'images (Multer)
-  Réservation simple
-  Authentification admin (JWT)
-  SweetAlert2 pour confirmations
-  Angular Material
