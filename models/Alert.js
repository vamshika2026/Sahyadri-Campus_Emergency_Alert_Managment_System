const mongoose = require("mongoose");

const alertSchema = new mongoose.Schema({
  alert_type: {
    type: String,
    enum: ["fire","flood","medical","security","earthquake","drill"],
    required: true
  },
  severity: {
    type: String,
    enum: ["low","medium","high","critical"],
    required: true
  },
  title:   { type: String, required: true },
  message: { type: String, required: true },
  affected_zones:     [{ type: mongoose.Schema.Types.ObjectId, ref: "Zone" }],
  status: {
    type: String,
    enum: ["draft","active","resolved","cancelled"],
    default: "draft"
  },
  created_by:         { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  incident_id:        { type: mongoose.Schema.Types.ObjectId, ref: "Incident" },
  broadcast_channels: [{ type: String }],
  instructions:       [{ type: String }],
  issued_at:   { type: Date },
  resolved_at: { type: Date },
  created_at:  { type: Date, default: Date.now }
});

// Index for fast queries
alertSchema.index({ status: 1, issued_at: -1 });
alertSchema.index({ severity: 1 });

module.exports = mongoose.model("Alert", alertSchema);