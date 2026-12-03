const express = require("express");
const router = express.Router();
const { requireAuth } = require("../middleware/auth");
const { requireOwner } = require("../middleware/requireOwner");
const {
  listWorkouts,
  createWorkout,
  updateWorkout,
  deleteWorkout,
} = require("../controllers/workouts.controller");

router.get("/", listWorkouts);

router.post("/", requireAuth, requireOwner, createWorkout);
router.patch("/:id", requireAuth, requireOwner, updateWorkout);
router.delete("/:id", requireAuth, requireOwner, deleteWorkout);

module.exports = router;
