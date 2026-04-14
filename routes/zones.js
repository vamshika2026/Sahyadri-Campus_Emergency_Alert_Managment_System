const express = require("express");
const router  = express.Router();
const Zone    = require("../models/Zone");
const { protect, adminOnly } = require("../middleware/auth");

// Get all zones
router.get("/", protect, async (req, res) => {
  const zones = await Zone.find({ is_active: true });
  res.json(zones);
});

// Create zone (admin only)
router.post("/", protect, adminOnly, async (req, res) => {
  try {
    const zone = await Zone.create(req.body);
    res.status(201).json(zone);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Update zone
router.put("/:id", protect, adminOnly, async (req, res) => {
  try {
    const zone = await Zone.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(zone);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Delete (soft)
router.delete("/:id", protect, adminOnly, async (req, res) => {
  await Zone.findByIdAndUpdate(req.params.id, { is_active: false });
  res.json({ message: "Zone deactivated" });
});

module.exports = router;