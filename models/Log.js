const mongoose = require("mongoose");

const logSchema = new mongoose.Schema({
  event_type: { type: String, required: true },
  actor_id:   { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  target_id:  { type: mongoose.Schema.Types.ObjectId },
  target_collection: { type: String },
  details:    { type: mongoose.Schema.Types.Mixed },
  timestamp:  { type: Date, default: Date.now }
});

logSchema.index({ timestamp: -1 });

module.exports = mongoose.model("Log", logSchema);