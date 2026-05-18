module.exports = mongoose => {
  const Schema = mongoose.Schema;

  const reservationSchema = new Schema({
    voyage: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Voyage',
      required: [true, 'Le voyage est obligatoire']
    },
    nomClient: {
      type: String,
      required: [true, 'Le nom du client est obligatoire'],
      trim: true
    },
    email: {
      type: String,
      required: [true, 'L\'email est obligatoire'],
      match: [/^\S+@\S+\.\S+$/, 'Veuillez fournir une adresse email valide']
    },
    telephone: {
      type: String,
      required: [true, 'Le téléphone est obligatoire']
    },
    placesReservees: {
      type: Number,
      required: [true, 'Le nombre de places est obligatoire'],
      min: [1, 'Il faut réserver au moins 1 place']
    },
    statut: {
      type: String,
      enum: ['En attente', 'Confirmée', 'Annulée'],
      default: 'Confirmée'
    }
  }, {
    timestamps: true
  });

  return mongoose.model('Reservation', reservationSchema);
};
