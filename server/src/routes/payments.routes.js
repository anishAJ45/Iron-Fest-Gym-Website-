const express = require("express");
const router = express.Router();
const { requireAuth } = require("../middleware/auth");
const { requireOwner } = require("../middleware/requireOwner");
const { createOrder } = require("../controllers/payments.controller");

// Owner-only: generate a payment order for a member's due fee.
router.post("/create-order", requireAuth, requireOwner, createOrder);

// NOTE: /api/payments/webhook is deliberately NOT defined here - it's wired
// up directly in index.js with express.raw() instead of express.json(),
// because Razorpay's signature check needs the raw request body.

module.exports = router;
