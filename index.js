const express = require('express');
const cors = require('cors');
const database = require('./src/database/db.config');
require('dotenv').config();

const app = express();

app.use(cors());

// IMPORTANT: Routes d'upload AVANT express.json() pour éviter les conflits
const uploadRoutes = require('./src/api/routes/uploadRoutes');
app.use('/api/upload', uploadRoutes);

// Puis les body parsers
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const path = require('path');
const fs = require('fs');

// Dossier principal (nouvelles uploads après le fix)
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}
app.use('/uploads', express.static(uploadsDir));
console.log(' Dossier uploads servi depuis:', uploadsDir);

// Dossier fallback (anciennes uploads avant le fix de chemin)
const srcUploadsDir = path.join(__dirname, 'src', 'uploads');
if (fs.existsSync(srcUploadsDir)) {
  app.use('/uploads', express.static(srcUploadsDir));
  console.log(' Fallback uploads servi depuis:', srcUploadsDir);
}

// Import des autres routes
const destinationRoutes = require('./src/api/routes/destinationRoutes');
const voyageRoutes = require('./src/api/routes/voyageRoutes');
const reservationRoutes = require('./src/api/routes/reservationRoutes');
const authRoutes = require('./src/api/routes/authRoutes');
app.use('/api/destinations', destinationRoutes);
app.use('/api/voyages', voyageRoutes);
app.use('/api/reservations', reservationRoutes);
app.use('/api/auth', authRoutes);

database.mongoose.connect(database.url).then(() => {
    console.log('Successfully connect to MongoDB.');
}).catch(err => {
    console.error('Connection error', err);
});

app.get('/', (req, res) => {
    res.send({ message: 'Bienvenue sur l\'API PolytechBooking — Agence de Voyage' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});