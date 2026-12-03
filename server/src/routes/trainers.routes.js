const express = require("express");
const router = express.Router();
const { requireAuth } = require("../middleware/auth");
const { requireOwner } = require("../middleware/requireOwner");
const {
  listTrainers,
  createTrainer,
  updateTrainer,
  deleteTrainer,
} = require("../controllers/trainers.controller");

// Public - anyone visiting the site can see trainers.
router.get("/", listTrainers);

// Owner-only writes.
router.post("/", requireAuth, requireOwner, createTrainer);
router.patch("/:id", requireAuth, requireOwner, updateTrainer);
router.delete("/:id", requireAuth, requireOwner, deleteTrainer);

module.exports = router;
