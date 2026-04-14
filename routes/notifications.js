const express      = require("express");
const router       = express.Router();
const Notification = require("../models/Notification");
const { protect }  = require("../middleware/auth");

// Get my notifications
router.get("/my", protect, async (req, res) => {
  const notifs = await Notification.find({ user_id: req.user._id })
    .populate("alert_id", "title alert_type severity")
    .sort({ sent_at: -1 });
  res.json(notifs);
});

// Mark as read
router.put("/:id/read", protect, async (req, res) => {
  const notif = await Notification.findByIdAndUpdate(
    req.params.id,
    { status: "read", read_at: new Date() },
    { new: true }
  );
  res.json(notif);
});

// Aggregation: delivery stats for an alert
router.get("/stats/:alertId", protect, async (req, res) => {
  const stats = await Notification.aggregate([
    { $match: { alert_id: require("mongoose").Types.ObjectId.createFromHexString(req.params.alertId) } },
    { $group: { _id: "$status", count: { $sum: 1 } } }
  ]);
  res.json(stats);
});

module.exports = router;