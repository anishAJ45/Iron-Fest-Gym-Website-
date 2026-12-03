const express = require("express");
const router = express.Router();
const { requireAuth } = require("../middleware/auth");
const { requireAdmin } = require("../middleware/requireAdmin");
const c = require("../controllers/adminStats.controller");

router.use(requireAuth, requireAdmin);

// Dashboard
router.get("/stats", c.getDashboardStats);

// User management
router.get("/users", c.listUsers);
router.get("/users/:id", c.getUser);
router.patch("/users/:id/toggle-active", c.toggleUserActive);

// Plan management
router.get("/plans", c.listAdminPlans);
router.post("/plans", c.createAdminPlan);
router.patch("/plans/:id", c.updateAdminPlan);
router.patch("/plans/:id/toggle-active", c.togglePlanActive);
router.delete("/plans/:id", c.deleteAdminPlan);

// Member management (gym members, not website users)
router.get("/members", c.listAdminMembers);
router.get("/members/upcoming-expirations", c.getUpcomingExpirations);

// Admin / staff management
router.get("/admins", c.listAdmins);
router.post("/admins/invite", c.inviteAdmin);
router.patch("/admins/:id/toggle-active", c.toggleAdminActive);
router.delete("/admins/:id", c.deleteAdmin);

// Enquiry management
router.get("/enquiries", c.listAdminEnquiries);
router.get("/enquiries/:id", c.getAdminEnquiry);
router.patch("/enquiries/:id/status", c.updateEnquiryStatus);
router.patch("/enquiries/:id/notes", c.updateEnquiryNotes);

module.exports = router;
