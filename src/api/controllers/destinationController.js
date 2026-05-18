const db = require('../../database/db.config');
const Destination = db.destination; // ✅ Le vrai modèle Mongoose

// GET /api/destinations — Liste complète (sans ?page=) ou paginée (?page=&limit=), recherche optionnelle
exports.getAllDestinations = async (req, res) => {
  try {
    const { search, page: reqPage, limit: reqLimit } = req.query;
    let filter = {};

    if (search) {
      filter.nom = { $regex: search, $options: 'i' };
    }

    const wantsPaged = reqPage !== undefined && reqPage !== '';

    if (!wantsPaged) {
      const destinations = await Destination.find(filter).sort({ createdAt: -1 });
      return res.status(200).json(destinations);
    }

    const page = Math.max(1, parseInt(reqPage, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(reqLimit, 10) || 4));
    const skip = (page - 1) * limit;

    const total = await Destination.countDocuments(filter);
    const destinations = await Destination.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    res.status(200).json({
      destinations,
      total,
      page,
      totalPages: Math.ceil(total / limit) || 1
    });
  } catch (error) {
    res.status(500).json({ message: 'Erreur lors de la récupération des destinations', error: error.message });
  }
};

// GET /api/destinations/:id — Récupérer une destination par ID
exports.getDestinationById = async (req, res) => {
  try {
    const { id } = req.params;
    
    if (!db.mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'ID de destination invalide' });
    }

    const destination = await Destination.findById(id);
    if (!destination) {
      return res.status(404).json({ message: 'Destination non trouvée' });
    }
    res.status(200).json(destination);
  } catch (error) {
    res.status(500).json({ message: 'Erreur lors de la récupération de la destination', error: error.message });
  }
};

// POST /api/destinations — Créer une nouvelle destination
exports.createDestination = async (req, res) => {
  try {
    const { nom, pays, description, image } = req.body;

    if (!nom || !pays) {
      return res.status(400).json({ message: 'Les champs "nom" et "pays" sont obligatoires' });
    }

    const destination = new Destination({ nom, pays, description, image });
    const savedDestination = await destination.save();
    res.status(201).json(savedDestination);
  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({ message: 'Données invalides', error: error.message });
    }
    res.status(500).json({ message: 'Erreur lors de la création de la destination', error: error.message });
  }
};

// PUT /api/destinations/:id — Mettre à jour une destination
exports.updateDestination = async (req, res) => {
  try {
    const { id } = req.params;
    
    if (!db.mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'ID de destination invalide' });
    }

    const destination = await Destination.findByIdAndUpdate(
      id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!destination) {
      return res.status(404).json({ message: 'Destination non trouvée' });
    }
    res.status(200).json(destination);
  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({ message: 'Données invalides', error: error.message });
    }
    res.status(500).json({ message: 'Erreur lors de la mise à jour de la destination', error: error.message });
  }
};

// DELETE /api/destinations/:id — Supprimer une destination
exports.deleteDestination = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Valider que c'est un MongoDB ObjectId
    if (!db.mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'ID de destination invalide' });
    }

    const destination = await Destination.findByIdAndDelete(id);
    if (!destination) {
      return res.status(404).json({ message: 'Destination non trouvée' });
    }
    res.status(200).json({ message: 'Destination supprimée avec succès' });
  } catch (error) {
    res.status(500).json({ message: 'Erreur lors de la suppression de la destination', error: error.message });
  }
};