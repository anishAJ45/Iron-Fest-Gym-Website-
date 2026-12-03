const express = require("express");
const router = express.Router();
const { requireAuth } = require("../middleware/auth");
const { requireAdmin } = require("../middleware/requireAdmin");
const {
  listOwners,
  getOwner,
  approveOwner,
  rejectOwner,
  toggleOwnerActive,
} = require("../controllers/admin.controller");

// All Admin endpoints require authenticated ADMIN role
router.use(requireAuth, requireAdmin);

router.get("/owners", listOwners);
router.get("/owners/:id", getOwner);
router.patch("/owners/:id/approve", approveOwner);
router.patch("/owners/:id/reject", rejectOwner);
router.patch("/owners/:id/toggle-active", toggleOwnerActive);

module.exports = router;
