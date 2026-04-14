const express      = require("express");
const router       = express.Router();
const Alert        = require("../models/Alert");
const Notification = require("../models/Notification");
const User         = require("../models/User");
const Log          = require("../models/Log");
const { protect, adminOnly } = require("../middleware/auth");

// Get all alerts
router.get("/", protect, async (req, res) => {
  const { status, severity } = req.query;
  const filter = {};
  if (status)   filter.status   = status;
  if (severity) filter.severity = severity;
  const alerts = await Alert.find(filter)
    .populate("affected_zones", "zone_name zone_code")
    .populate("created_by", "name email")
    .sort({ created_at: -1 });
  res.json(alerts);
});

// Get single alert
router.get("/:id", protect, async (req, res) => {
  const alert = await Alert.findById(req.params.id)
    .populate("affected_zones")
    .populate("created_by", "name email");
  if (!alert) return res.status(404).json({ message: "Alert not found" });
  res.json(alert);
});

// Create & broadcast alert (admin only)
router.post("/", protect, adminOnly, async (req, res) => {
  try {
    const alert = await Alert.create({
      ...req.body,
      created_by: req.user._id,
      issued_at:  new Date(),
      status:     "active"
    });

    // Create notification records for all users in affected zones
    const users = await User.find({ zone_ids: { $in: req.body.affected_zones }, is_active: true });
    const channels = req.body.broadcast_channels || ["email"];
    const notifDocs = [];
    for (const user of users) {
      for (const channel of channels) {
        notifDocs.push({ alert_id: alert._id, user_id: user._id, channel, status: "sent", sent_at: new Date() });
      }
    }
    await Notification.insertMany(notifDocs);

    // Log the action
    await Log.create({ event_type: "alert_created", actor_id: req.user._id, target_id: alert._id, target_collection: "alerts", details: { title: alert.title, severity: alert.severity } });

    res.status(201).json({ alert, notifications_sent: notifDocs.length });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Resolve / cancel alert
router.put("/:id/status", protect, adminOnly, async (req, res) => {
  try {
    const { status } = req.body;
    const update = { status };
    if (status === "resolved") update.resolved_at = new Date();

    const alert = await Alert.findByIdAndUpdate(req.params.id, update, { new: true });
    await Log.create({ event_type: `alert_${status}`, actor_id: req.user._id, target_id: alert._id, target_collection: "alerts" });
    res.json(alert);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Aggregation: alert stats by type
router.get("/stats/by-type", protect, adminOnly, async (req, res) => {
  const stats = await Alert.aggregate([
    { $group: { _id: "$alert_type", count: { $sum: 1 }, severities: { $addToSet: "$severity" } } },
    { $sort:  { count: -1 } }
  ]);
  res.json(stats);
});

// Aggregation: avg resolution time
router.get("/stats/resolution-time", protect, adminOnly, async (req, res) => {
  const stats = await Alert.aggregate([
    { $match: { status: "resolved", resolved_at: { $exists: true } } },
    { $project: { alert_type: 1, resolution_ms: { $subtract: ["$resolved_at", "$issued_at"] } } },
    { $group: { _id: "$alert_type", avg_resolution_minutes: { $avg: { $divide: ["$resolution_ms", 60000] } } } }
  ]);
  res.json(stats);
});

module.exports = router;