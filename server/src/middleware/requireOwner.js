const prisma = require("../config/db");

// Must run AFTER requireAuth. Protects Owner API routes on the backend.
async function requireOwner(req, res, next) {
  if (!req.user || req.user.role !== "OWNER") {
    return res.status(403).json({ error: "Owner access required" });
  }

  try {
    const owner = await prisma.user.findUnique({
      where: { id: req.user.userId },
      select: { role: true, approvalStatus: true, isActive: true },
    });

    if (!owner || owner.role !== "OWNER" || owner.approvalStatus !== "APPROVED" || !owner.isActive) {
      return res.status(403).json({ error: "Approved and active Owner access required" });
    }
    next();
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Authorization check failed" });
  }
}

module.exports = { requireOwner };
