const prisma = require("../config/db");

const ownerSelect = {
  id: true,
  name: true,
  email: true,
  phone: true,
  gymName: true,
  notes: true,
  role: true,
  approvalStatus: true,
  rejectionReason: true,
  isActive: true,
  reviewedAt: true,
  reviewedBy: true,
  createdAt: true,
  updatedAt: true,
};

// GET /api/admin/owners?status=PENDING|APPROVED|REJECTED|ALL
async function listOwners(req, res) {
  try {
    const { status, search } = req.query;
    const where = { role: "OWNER" };

    if (status && status !== "ALL") {
      if (!["PENDING", "APPROVED", "REJECTED"].includes(status)) {
        return res.status(400).json({ error: "Invalid status filter" });
      }
      where.approvalStatus = status;
    }

    if (search && search.trim()) {
      const q = search.trim();
      where.OR = [
        { name: { contains: q, mode: "insensitive" } },
        { email: { contains: q, mode: "insensitive" } },
        { phone: { contains: q, mode: "insensitive" } },
        { gymName: { contains: q, mode: "insensitive" } },
      ];
    }

    const [owners, pendingCount, approvedCount, rejectedCount, activeCount] =
      await Promise.all([
        prisma.user.findMany({
          where,
          select: ownerSelect,
          orderBy: { createdAt: "desc" },
        }),
        prisma.user.count({ where: { role: "OWNER", approvalStatus: "PENDING" } }),
        prisma.user.count({ where: { role: "OWNER", approvalStatus: "APPROVED" } }),
        prisma.user.count({ where: { role: "OWNER", approvalStatus: "REJECTED" } }),
        prisma.user.count({
          where: { role: "OWNER", approvalStatus: "APPROVED", isActive: true },
        }),
      ]);

    res.json({
      owners,
      counts: {
        pending: pendingCount,
        approved: approvedCount,
        rejected: rejectedCount,
        active: activeCount,
        total: pendingCount + approvedCount + rejectedCount,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch owner applications" });
  }
}

// GET /api/admin/owners/:id
async function getOwner(req, res) {
  try {
    const owner = await prisma.user.findFirst({
      where: { id: req.params.id, role: "OWNER" },
      select: ownerSelect,
    });
    if (!owner) {
      return res.status(404).json({ error: "Owner application not found" });
    }
    res.json({ owner });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch owner details" });
  }
}

// PATCH /api/admin/owners/:id/approve
async function approveOwner(req, res) {
  try {
    const existing = await prisma.user.findFirst({
      where: { id: req.params.id, role: "OWNER" },
    });
    if (!existing) {
      return res.status(404).json({ error: "Owner application not found" });
    }

    const owner = await prisma.user.update({
      where: { id: existing.id },
      data: {
        approvalStatus: "APPROVED",
        isActive: true,
        rejectionReason: null,
        reviewedAt: new Date(),
        reviewedBy: req.user.userId,
      },
      select: ownerSelect,
    });

    res.json({ message: "Owner application approved", owner });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to approve owner application" });
  }
}

// PATCH /api/admin/owners/:id/reject
async function rejectOwner(req, res) {
  try {
    const { rejectionReason } = req.body;
    if (!rejectionReason || !rejectionReason.trim()) {
      return res.status(400).json({ error: "A rejection reason is required" });
    }

    const existing = await prisma.user.findFirst({
      where: { id: req.params.id, role: "OWNER" },
    });
    if (!existing) {
      return res.status(404).json({ error: "Owner application not found" });
    }

    const owner = await prisma.user.update({
      where: { id: existing.id },
      data: {
        approvalStatus: "REJECTED",
        isActive: false,
        rejectionReason: rejectionReason.trim(),
        reviewedAt: new Date(),
        reviewedBy: req.user.userId,
      },
      select: ownerSelect,
    });

    res.json({ message: "Owner application rejected", owner });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to reject owner application" });
  }
}

// PATCH /api/admin/owners/:id/toggle-active
async function toggleOwnerActive(req, res) {
  try {
    const existing = await prisma.user.findFirst({
      where: { id: req.params.id, role: "OWNER" },
    });
    if (!existing) {
      return res.status(404).json({ error: "Owner account not found" });
    }
    if (existing.approvalStatus !== "APPROVED") {
      return res.status(400).json({
        error: "Only approved Owner accounts can be activated or deactivated",
      });
    }

    const nextActive =
      typeof req.body.isActive === "boolean" ? req.body.isActive : !existing.isActive;

    const owner = await prisma.user.update({
      where: { id: existing.id },
      data: {
        isActive: nextActive,
        reviewedAt: new Date(),
        reviewedBy: req.user.userId,
      },
      select: ownerSelect,
    });

    res.json({
      message: `Owner account ${nextActive ? "activated" : "deactivated"}`,
      owner,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to update owner status" });
  }
}

module.exports = {
  listOwners,
  getOwner,
  approveOwner,
  rejectOwner,
  toggleOwnerActive,
};
