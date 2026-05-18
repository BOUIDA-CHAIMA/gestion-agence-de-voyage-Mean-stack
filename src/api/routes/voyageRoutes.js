const express = require('express');
const router = express.Router();
const voyageController = require('../controllers/voyageController');

// GET    /api/voyages       — Récupérer tous les voyages
router.get('/', voyageController.getAllVoyages);

// GET    /api/voyages/:id   — Récupérer un voyage par ID
router.get('/:id', voyageController.getVoyageById);

// POST   /api/voyages       — Créer un voyage
router.post('/', voyageController.createVoyage);

// PUT    /api/voyages/:id   — Mettre à jour un voyage
router.put('/:id', voyageController.updateVoyage);

// DELETE /api/voyages/:id   — Supprimer un voyage
router.delete('/:id', voyageController.deleteVoyage);

module.exports = router;