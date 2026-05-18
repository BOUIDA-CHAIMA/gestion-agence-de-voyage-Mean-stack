const db = require('../../database/db.config');
const Reservation = db.reservation;
const Voyage = db.voyage;

exports.createReservation = async (req, res) => {
  try {
    const { voyage, nomClient, email, telephone, placesReservees } = req.body;

    // Vérifier si le voyage existe
    const voyageDoc = await Voyage.findById(voyage);
    if (!voyageDoc) {
      return res.status(404).json({ message: 'Voyage non trouvé' });
    }

    // Vérifier la disponibilité
    if (voyageDoc.places < placesReservees) {
      return res.status(400).json({ message: `Désolé, il ne reste que ${voyageDoc.places} places disponibles` });
    }

    // Créer la réservation
    const reservation = new Reservation({
      voyage, nomClient, email, telephone, placesReservees
    });
    await reservation.save();

    // Mettre à jour le nombre de places restantes dans le voyage
    voyageDoc.places -= placesReservees;
    await voyageDoc.save();

    res.status(201).json({ message: 'Réservation effectuée avec succès', reservation });
  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({ message: 'Données invalides', error: error.message });
    }
    res.status(500).json({ message: 'Erreur lors de la réservation', error: error.message });
  }
};

exports.getReservations = async (req, res) => {
  try {
    const reservations = await Reservation.find()
      .populate('voyage')
      .sort({ createdAt: -1 });
    res.status(200).json(reservations);
  } catch (error) {
    res.status(500).json({ message: 'Erreur lors de la récupération des réservations', error: error.message });
  }
};
