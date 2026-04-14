const mongoose = require("mongoose");

const incidentSchema = new mongoose.Schema({
  reported_by: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  incident_type: {
    type: String,
    enum: ["fire","medical","suspicious_activity","structural","other"],
    required: true
  },
  description: { type: String, required: true },
  location: {
    zone_id:  { type: mongoose.Schema.Types.ObjectId, ref: "Zone" },
    building: String,
    floor:    String,
    room:     String
  },
  media_urls:      [{ type: String }],
  linked_alert_id: { type: mongoose.Schema.Types.ObjectId, ref: "Alert" },
  status: {
    type: String,
    enum: ["open","under_review","escalated","closed"],
    default: "open"
  },
  reported_at: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Incident", incidentSchema);