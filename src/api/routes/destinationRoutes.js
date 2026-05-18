const express = require('express');
const router = express.Router();
const destinationController = require('../controllers/destinationController');

// GET    /api/destinations       — Récupérer toutes les destinations
router.get('/', destinationController.getAllDestinations);

// GET    /api/destinations/:id   — Récupérer une destination par ID
router.get('/:id', destinationController.getDestinationById);

// POST   /api/destinations       — Créer une destination
router.post('/', destinationController.createDestination);

// PUT    /api/destinations/:id   — Mettre à jour une destination
router.put('/:id', destinationController.updateDestination);

// DELETE /api/destinations/:id   — Supprimer une destination
router.delete('/:id', destinationController.deleteDestination);

module.exports = router;