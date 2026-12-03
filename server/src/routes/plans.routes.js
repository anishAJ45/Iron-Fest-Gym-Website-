const express = require("express");
const router = express.Router();
const { requireAuth } = require("../middleware/auth");
const { requireOwner } = require("../middleware/requireOwner");
const {
  listPlans,
  createPlan,
  updatePlan,
  deletePlan,
} = require("../controllers/plans.controller");

router.get("/", listPlans);

router.post("/", requireAuth, requireOwner, createPlan);
router.patch("/:id", requireAuth, requireOwner, updatePlan);
router.delete("/:id", requireAuth, requireOwner, deletePlan);

module.exports = router;
