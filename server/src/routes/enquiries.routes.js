const express = require("express");
const { createEnquiry, listEnquiries, deleteEnquiry } = require("../controllers/enquiries.controller");
const { requireAuth } = require("../middleware/auth");
const { requireOwner } = require("../middleware/requireOwner");

const router = express.Router();

// Public route to submit enquiry
router.post("/", createEnquiry);

// Owner-only routes to view/manage enquiries
router.get("/", requireAuth, requireOwner, listEnquiries);
router.delete("/:id", requireAuth, requireOwner, deleteEnquiry);

module.exports = router;
