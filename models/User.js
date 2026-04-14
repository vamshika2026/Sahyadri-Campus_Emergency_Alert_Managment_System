const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  name:     { type: String, required: true },
  email:    { type: String, required: true, unique: true },
  password: { type: String, required: true },
  phone:    { type: String },
  role:     { type: String, enum: ["student","staff","admin","security"], default: "student" },
  department: { type: String },
  zone_ids: [{ type: mongoose.Schema.Types.ObjectId, ref: "Zone" }],
  notification_prefs: {
    sms:   { type: Boolean, default: true },
    email: { type: Boolean, default: true },
    push:  { type: Boolean, default: false }
  },
  fcm_token:  { type: String },
  is_active:  { type: Boolean, default: true },
  created_at: { type: Date, default: Date.now }
});

module.exports = mongoose.model("User", userSchema);