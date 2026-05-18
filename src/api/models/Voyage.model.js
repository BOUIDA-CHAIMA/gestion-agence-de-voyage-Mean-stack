module.exports = (mongoose) => {
  const Schema = mongoose.Schema;

  let voyageSchema = new Schema({
    titre: {
      type: String,
      required: [true, 'Le titre du voyage est obligatoire'],
      trim: true
    },
    description: {
      type: String,
      trim: true,
      default: ''
    },
    destination: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Destination',
      required: [true, 'La destination est obligatoire']
    },
    dateDepart: {
      type: Date,
      required: [true, 'La date de départ est obligatoire']
    },
    dateRetour: {
      type: Date,
      required: [true, 'La date de retour est obligatoire']
    },
    prix: {
      type: Number,
      required: [true, 'Le prix est obligatoire'],
      min: [0, 'Le prix ne peut pas être négatif']
    },
    places: {
      type: Number,
      required: [true, 'Le nombre de places est obligatoire'],
      min: [1, 'Il faut au moins 1 place']
    },
    duree: {
      type: Number,
      default : 0,
    },
    image: {
      type: String,
      default: ''
    }
  }, {
    timestamps: true
  });

  const Voyage = mongoose.model('Voyage', voyageSchema);
  return Voyage;
}