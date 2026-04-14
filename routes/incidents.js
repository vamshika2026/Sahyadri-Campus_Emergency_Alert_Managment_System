const express  = require("express");
const router   = express.Router();
const Incident = require("../models/Incident");
const { protect } = require("../middleware/auth");

// Report an incident
router.post("/", protect, async (req, res) => {
  try {
    const incident = await Incident.create({ ...req.body, reported_by: req.user._id });
    res.status(201).json(incident);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Get all incidents
router.get("/", protect, async (req, res) => {
  const incidents = await Incident.find()
    .populate("reported_by", "name email")
    .populate("location.zone_id", "zone_name")
    .sort({ reported_at: -1 });
  res.json(incidents);
});

// Update incident status
router.put("/:id", protect, async (req, res) => {
  const incident = await Incident.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json(incident);
});

module.exports = router;