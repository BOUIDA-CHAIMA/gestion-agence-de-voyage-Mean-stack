const config = require('../config/config');
const mongoose = require('mongoose');

const db = {};

mongoose.Promise = global.Promise;
mongoose.set('strictQuery', false);

db.mongoose = mongoose;
db.url = config.DB_URL;
db.destination = require("../api/models/Destination.model")(mongoose);
db.voyage = require('../api/models/Voyage.model')(mongoose);
db.reservation = require('../api/models/Reservation.model')(mongoose);
db.user = require('../api/models/User')(mongoose);

module.exports = db;