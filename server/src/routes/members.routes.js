const express = require("express");
const router = express.Router();
const { requireAuth } = require("../middleware/auth");
const { requireOwner } = require("../middleware/requireOwner");
const {
  createMember,
  listMembers,
  listDefaulters,
  getMember,
  updateMember,
} = require("../controllers/members.controller");

// Every route here is owner-only - members themselves never log in,
// so there's no "self" access case to worry about.
router.use(requireAuth, requireOwner);

router.get("/", listMembers);
router.get("/defaulters", listDefaulters);
router.get("/:id", getMember);
router.post("/", createMember); // the admission form submits here
router.patch("/:id", updateMember);

module.exports = router;
