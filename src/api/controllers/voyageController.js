const db = require('../../database/db.config');
const Voyage = db.voyage; 

const calculateDuration = (dateDepart, dateRetour) => {
  const depart = new Date(dateDepart);
  const retour = new Date(dateRetour);
  const diffMs = retour.getTime() - depart.getTime();
  return diffMs > 0 ? Math.ceil(diffMs / (1000 * 60 * 60 * 24)) : 0;
};

// GET /api/voyages — Récupérer tous les voyages (avec filtres, recherche, tri, et pagination)
exports.getAllVoyages = async (req, res) => {
  try {
    const { search, destination,date, sort, page: reqPage, limit: reqLimit } = req.query;
    let filter = {};

    if (search) {
  filter.$or = [
    { titre: { $regex: search, $options: 'i' } },
    { description: { $regex: search, $options: 'i' } },
    ];
  }
    if (date) {
          const d = new Date(date);
          if (Number.isNaN(d.getTime())) {
              return res.status(400).json({ message: 'Date invalide' });
          }
          const nextDay = new Date(d);
          nextDay.setUTCDate(nextDay.getUTCDate() + 1);
          filter.dateDepart = { $gte: d, $lt: nextDay };
    }

    if (destination) {
      const { Types } = require('mongoose');
      if (!Types.ObjectId.isValid(destination)) {
        return res.status(400).json({ message: 'ID de destination invalide' });
      }
      filter.destination = new Types.ObjectId(destination);
    }

    let sortOption = { createdAt: -1 };
    if (sort === 'prix_asc') sortOption = { prix: 1 };
    if (sort === 'prix_desc') sortOption = { prix: -1 };
    if (sort === 'date_asc') sortOption = { dateDepart: 1 };
    if (sort === 'date_desc') sortOption = { dateDepart: -1 };
    if (sort === 'duree_asc') sortOption = { duree: 1 };
    if (sort === 'duree_desc') sortOption = { duree: -1 };

   const page = Math.max(1, parseInt(reqPage, 10) || 1);
   const limit = Math.min(50, Math.max(1, parseInt(reqLimit, 10) || 4));
    const skip = (page - 1) * limit;

    const total = await Voyage.countDocuments(filter);

    const voyages = await Voyage.find(filter)
      .populate('destination')
      .sort(sortOption)
      .skip(skip)
      .limit(limit);

    res.status(200).json({
      voyages,
      total,
      page,
      totalPages: Math.ceil(total / limit)
    });
  } catch (error) {
    res.status(500).json({ message: 'Erreur lors de la récupération des voyages', error: error.message });
  }
};

// GET /api/voyages/:id — Récupérer un voyage par ID
exports.getVoyageById = async (req, res) => {
  try {
    const voyage = await Voyage.findById(req.params.id).populate('destination');
    if (!voyage) {
      return res.status(404).json({ message: 'Voyage non trouvé' });
    }
    res.status(200).json(voyage);
  } catch (error) {
    if (error.kind === 'ObjectId') {
      return res.status(400).json({ message: 'ID de voyage invalide' });
    }
    res.status(500).json({ message: 'Erreur lors de la récupération du voyage', error: error.message });
  }
};

// POST /api/voyages — Créer un nouveau voyage
exports.createVoyage = async (req, res) => {
  try {
    const { titre, description, destination, dateDepart, dateRetour, prix, places, image } = req.body;

    if (!titre || !destination || !dateDepart || !dateRetour || prix === undefined || !places) {
      return res.status(400).json({
        message: 'Les champs titre, destination, dateDepart, dateRetour, prix et places sont obligatoires'
      });
    }

    if (new Date(dateRetour) <= new Date(dateDepart)) {
      return res.status(400).json({
        message: 'La date de retour doit être postérieure à la date de départ'
      });
    }

    const duree = calculateDuration(dateDepart, dateRetour);
    const voyage = new Voyage({ titre, description, destination, dateDepart, dateRetour, prix, places, duree, image });
    const savedVoyage = await voyage.save();

    const populatedVoyage = await Voyage.findById(savedVoyage._id).populate('destination');
    res.status(201).json(populatedVoyage);
  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({ message: 'Données invalides', error: error.message });
    }
    res.status(500).json({ message: 'Erreur lors de la création du voyage', error: error.message });
  }
};

// PUT /api/voyages/:id — Mettre à jour un voyage
exports.updateVoyage = async (req, res) => {
  try {
    let { dateDepart, dateRetour } = req.body;
    if (dateDepart && dateRetour) {
      if (new Date(dateRetour) <= new Date(dateDepart)) {
        return res.status(400).json({
          message: 'La date de retour doit être postérieure à la date de départ'
        });
      }
      req.body.duree = calculateDuration(dateDepart, dateRetour);
    } else if (dateDepart || dateRetour) {
      const existingVoyage = await Voyage.findById(req.params.id);
      if (!existingVoyage) {
        return res.status(404).json({ message: 'Voyage non trouvé' });
      }
      const depart = dateDepart ? new Date(dateDepart) : existingVoyage.dateDepart;
      const retour = dateRetour ? new Date(dateRetour) : existingVoyage.dateRetour;
      if (retour <= depart) {
        return res.status(400).json({
          message: 'La date de retour doit être postérieure à la date de départ'
        });
      }
      req.body.duree = calculateDuration(depart, retour);
    }

    const voyage = await Voyage.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('destination');

    if (!voyage) {
      return res.status(404).json({ message: 'Voyage non trouvé' });
    }
    res.status(200).json(voyage);
  } catch (error) {
    if (error.kind === 'ObjectId') {
      return res.status(400).json({ message: 'ID de voyage invalide' });
    }
    if (error.name === 'ValidationError') {
      return res.status(400).json({ message: 'Données invalides', error: error.message });
    }
    res.status(500).json({ message: 'Erreur lors de la mise à jour du voyage', error: error.message });
  }
};

// DELETE /api/voyages/:id — Supprimer un voyage
exports.deleteVoyage = async (req, res) => {
  try {
    const voyage = await Voyage.findByIdAndDelete(req.params.id);
    if (!voyage) {
      return res.status(404).json({ message: 'Voyage non trouvé' });
    }
    res.status(200).json({ message: 'Voyage supprimé avec succès' });
  } catch (error) {
    if (error.kind === 'ObjectId') {
      return res.status(400).json({ message: 'ID de voyage invalide' });
    }
    res.status(500).json({ message: 'Erreur lors de la suppression du voyage', error: error.message });
  }
};