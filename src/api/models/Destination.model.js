module.exports = mongoose => {
  const Schema = mongoose.Schema;

  let DestinationSchema = new Schema({
    nom: {
      type: String,
      required: [true, 'Le nom de la destination est obligatoire'],
      trim: true
    },
    pays: {
      type: String,
      required: [true, 'Le pays est obligatoire'],
      trim: true
    },
    description: {
      type: String,
      trim: true,
      default: ''
    },
    image: {
      type: String,
      default: ''
    }
  }, {
    timestamps: true
  });

  const Destination = mongoose.model('Destination', DestinationSchema);
  return Destination;
}