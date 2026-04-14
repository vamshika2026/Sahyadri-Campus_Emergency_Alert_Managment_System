const mongoose = require("mongoose");

const zoneSchema = new mongoose.Schema({
  zone_name: { type: String, required: true },
  zone_code: { type: String, required: true, unique: true },
  buildings: [{ type: String }],
  coordinates: {
    type:        { type: String, default: "Polygon" },
    coordinates: { type: Array }
  },
  capacity: { type: Number },
  emergency_contacts: [{
    name:  String,
    phone: String,
    role:  String
  }],
  is_active: { type: Boolean, default: true }
});

module.exports = mongoose.model("Zone", zoneSchema);