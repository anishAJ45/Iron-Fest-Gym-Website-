const express = require("express");
const router = express.Router();
const {
  register,
  registerOwner,
  login,
  refresh,
  me,
  changePassword,
} = require("../controllers/auth.controller");
const { requireAuth } = require("../middleware/auth");

router.post("/register", register);
router.post("/register-owner", registerOwner);
router.post("/login", login);
router.post("/refresh", refresh);
router.get("/me", requireAuth, me);
router.patch("/change-password", requireAuth, changePassword);

module.exports = router;
