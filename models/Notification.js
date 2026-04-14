const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema({
  alert_id: { type: mongoose.Schema.Types.ObjectId, ref: "Alert", required: true },
  user_id:  { type: mongoose.Schema.Types.ObjectId, ref: "User",  required: true },
  channel:  { type: String, enum: ["sms","email","push"], required: true },
  status:   { type: String, enum: ["pending","sent","delivered","read","failed"], default: "pending" },
  sent_at:      { type: Date },
  delivered_at: { type: Date },
  read_at:      { type: Date },
  retry_count:  { type: Number, default: 0 }
});

notificationSchema.index({ alert_id: 1, user_id: 1 });

module.exports = mongoose.model("Notification", notificationSchema);