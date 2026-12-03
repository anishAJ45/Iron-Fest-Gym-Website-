const prisma = require("../config/db");

// Must run AFTER requireAuth. Protects Admin & Super Admin API routes on the backend.
async function requireAdmin(req, res, next) {
  if (!req.user || !["ADMIN", "SUPER_ADMIN"].includes(req.user.role)) {
    return res.status(403).json({ error: "Admin access required" });
  }

  try {
    const admin = await prisma.user.findUnique({
      where: { id: req.user.userId },
      select: { role: true, isActive: true },
    });

    if (!admin || !["ADMIN", "SUPER_ADMIN"].includes(admin.role) || !admin.isActive) {
      return res.status(403).json({ error: "Active Admin access required" });
    }
    next();
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Authorization check failed" });
  }
}

module.exports = { requireAdmin };
