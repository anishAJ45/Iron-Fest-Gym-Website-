const prisma = require("../config/db");

// ─── Dashboard Stats ─────────────────────────────────────────────────────────
async function getDashboardStats(req, res) {
  try {
    const now = new Date();
    const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1);

    const [
      totalUsers,
      activeMembers,
      expiredMembers,
      totalPlans,
      activePlans,
      totalEnquiries,
      newEnquiries,
      recentUsers,
      recentEnquiries,
      allActiveMembers,
      userRegistrationsByMonth,
    ] = await Promise.all([
      prisma.user.count({ where: { role: { in: ["USER", "VISITOR"] } } }),
      prisma.member.count({ where: { status: "ACTIVE" } }),
      prisma.member.count({ where: { status: "EXPIRED" } }),
      prisma.plan.count(),
      prisma.plan.count({ where: { isActive: true } }),
      prisma.enquiry.count(),
      prisma.enquiry.count({ where: { status: "NEW" } }),
      prisma.user.findMany({
        where: { role: { in: ["USER", "VISITOR"] } },
        orderBy: { createdAt: "desc" },
        take: 5,
        select: { id: true, name: true, email: true, phone: true, createdAt: true, isActive: true },
      }),
      prisma.enquiry.findMany({
        orderBy: { createdAt: "desc" },
        take: 5,
        select: { id: true, name: true, email: true, subject: true, status: true, createdAt: true },
      }),
      prisma.member.findMany({
        where: { status: "ACTIVE" },
        include: { plan: { select: { durationDays: true, name: true } } },
      }),
      prisma.user.findMany({
        where: {
          role: { in: ["USER", "VISITOR"] },
          createdAt: { gte: sixMonthsAgo },
        },
        select: { createdAt: true },
        orderBy: { createdAt: "asc" },
      }),
    ]);

    // Compute upcoming expirations (next 30 days)
    const upcomingExpirations = allActiveMembers
      .map((m) => {
        const expiry = new Date(m.joinDate.getTime() + m.plan.durationDays * 24 * 60 * 60 * 1000);
        return { ...m, expiryDate: expiry };
      })
      .filter((m) => m.expiryDate <= thirtyDaysFromNow && m.expiryDate >= now)
      .sort((a, b) => a.expiryDate - b.expiryDate)
      .slice(0, 10)
      .map((m) => ({
        id: m.id,
        name: m.name,
        phone: m.phone,
        planName: m.plan.name,
        joinDate: m.joinDate,
        expiryDate: m.expiryDate,
      }));

    // Build monthly registrations chart (last 6 months)
    const monthlyMap = {};
    for (let i = 0; i < 6; i++) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      monthlyMap[key] = 0;
    }
    userRegistrationsByMonth.forEach((u) => {
      const d = new Date(u.createdAt);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      if (key in monthlyMap) monthlyMap[key]++;
    });
    const registrationChart = Object.entries(monthlyMap)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([month, count]) => ({ month, count }));

    res.json({
      stats: {
        totalUsers,
        activeMembers,
        expiredMembers,
        totalPlans,
        activePlans,
        totalEnquiries,
        newEnquiries,
      },
      recentUsers,
      recentEnquiries,
      upcomingExpirations,
      registrationChart,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch dashboard stats" });
  }
}

// ─── User Management ─────────────────────────────────────────────────────────
async function listUsers(req, res) {
  try {
    const { search, status, page = 1, limit = 10 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const where = { role: { in: ["USER", "VISITOR"] } };

    if (status === "active") where.isActive = true;
    if (status === "inactive") where.isActive = false;

    if (search && search.trim()) {
      const q = search.trim();
      where.OR = [
        { name: { contains: q, mode: "insensitive" } },
        { email: { contains: q, mode: "insensitive" } },
        { phone: { contains: q, mode: "insensitive" } },
      ];
    }

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        skip,
        take: parseInt(limit),
        orderBy: { createdAt: "desc" },
        select: {
          id: true, name: true, email: true, phone: true,
          role: true, isActive: true, createdAt: true,
        },
      }),
      prisma.user.count({ where }),
    ]);

    res.json({ users, total, page: parseInt(page), limit: parseInt(limit) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch users" });
  }
}

async function getUser(req, res) {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.params.id },
      select: {
        id: true, name: true, email: true, phone: true,
        role: true, isActive: true, createdAt: true,
      },
    });
    if (!user) return res.status(404).json({ error: "User not found" });

    // Look up associated member record by email
    const member = user.email
      ? await prisma.member.findFirst({
          where: { email: user.email },
          include: { plan: true },
        })
      : null;

    res.json({ user, member });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch user" });
  }
}

async function toggleUserActive(req, res) {
  try {
    const user = await prisma.user.findUnique({ where: { id: req.params.id } });
    if (!user) return res.status(404).json({ error: "User not found" });
    if (!["USER", "VISITOR"].includes(user.role)) {
      return res.status(403).json({ error: "Cannot toggle status for this role" });
    }
    const nextActive = typeof req.body.isActive === "boolean" ? req.body.isActive : !user.isActive;
    const updated = await prisma.user.update({
      where: { id: user.id },
      data: { isActive: nextActive },
      select: { id: true, name: true, isActive: true },
    });
    res.json({ message: `User ${nextActive ? "activated" : "deactivated"}`, user: updated });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to toggle user status" });
  }
}

// ─── Membership / Plan Management ────────────────────────────────────────────
async function listAdminPlans(req, res) {
  try {
    const plans = await prisma.plan.findMany({
      orderBy: { name: "asc" },
      include: { _count: { select: { members: true } } },
    });
    res.json({ plans });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch plans" });
  }
}

async function createAdminPlan(req, res) {
  try {
    const { name, price, annualPrice, durationDays, features } = req.body;
    if (!name || !price || !durationDays) {
      return res.status(400).json({ error: "name, price, and durationDays are required" });
    }
    const plan = await prisma.plan.create({
      data: {
        name: name.trim(),
        price: parseInt(price),
        annualPrice: annualPrice ? parseInt(annualPrice) : null,
        durationDays: parseInt(durationDays),
        features: Array.isArray(features) ? features.map((f) => f.trim()).filter(Boolean) : [],
        isActive: true,
      },
    });
    res.status(201).json({ plan });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to create plan" });
  }
}

async function updateAdminPlan(req, res) {
  try {
    const { name, price, annualPrice, durationDays, features } = req.body;
    const existing = await prisma.plan.findUnique({ where: { id: req.params.id } });
    if (!existing) return res.status(404).json({ error: "Plan not found" });
    const plan = await prisma.plan.update({
      where: { id: req.params.id },
      data: {
        ...(name && { name: name.trim() }),
        ...(price !== undefined && { price: parseInt(price) }),
        ...(annualPrice !== undefined && { annualPrice: annualPrice ? parseInt(annualPrice) : null }),
        ...(durationDays !== undefined && { durationDays: parseInt(durationDays) }),
        ...(Array.isArray(features) && { features: features.map((f) => f.trim()).filter(Boolean) }),
      },
    });
    res.json({ plan });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to update plan" });
  }
}

async function togglePlanActive(req, res) {
  try {
    const existing = await prisma.plan.findUnique({ where: { id: req.params.id } });
    if (!existing) return res.status(404).json({ error: "Plan not found" });
    const nextActive = typeof req.body.isActive === "boolean" ? req.body.isActive : !existing.isActive;
    const plan = await prisma.plan.update({
      where: { id: req.params.id },
      data: { isActive: nextActive },
    });
    res.json({ plan, message: `Plan ${nextActive ? "activated" : "deactivated"}` });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to toggle plan status" });
  }
}

async function deleteAdminPlan(req, res) {
  try {
    const memberCount = await prisma.member.count({ where: { planId: req.params.id } });
    if (memberCount > 0) {
      return res.status(400).json({ error: `Cannot delete plan — ${memberCount} member(s) are linked to it. Deactivate it instead.` });
    }
    await prisma.plan.delete({ where: { id: req.params.id } });
    res.json({ message: "Plan deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to delete plan" });
  }
}

async function listAdminMembers(req, res) {
  try {
    const { status, search, page = 1, limit = 10 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const where = {};
    if (status && status !== "ALL") where.status = status;
    if (search && search.trim()) {
      const q = search.trim();
      where.OR = [
        { name: { contains: q, mode: "insensitive" } },
        { phone: { contains: q, mode: "insensitive" } },
        { email: { contains: q, mode: "insensitive" } },
      ];
    }
    const [members, total] = await Promise.all([
      prisma.member.findMany({
        where,
        skip,
        take: parseInt(limit),
        orderBy: { createdAt: "desc" },
        include: { plan: { select: { name: true, durationDays: true, price: true } } },
      }),
      prisma.member.count({ where }),
    ]);
    res.json({ members, total, page: parseInt(page), limit: parseInt(limit) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch members" });
  }
}

async function getUpcomingExpirations(req, res) {
  try {
    const now = new Date();
    const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    const activeMembers = await prisma.member.findMany({
      where: { status: "ACTIVE" },
      include: { plan: { select: { durationDays: true, name: true } } },
    });
    const expiring = activeMembers
      .map((m) => {
        const expiry = new Date(m.joinDate.getTime() + m.plan.durationDays * 24 * 60 * 60 * 1000);
        return { ...m, expiryDate: expiry };
      })
      .filter((m) => m.expiryDate <= thirtyDaysFromNow && m.expiryDate >= now)
      .sort((a, b) => a.expiryDate - b.expiryDate)
      .map((m) => ({
        id: m.id, name: m.name, phone: m.phone,
        planName: m.plan.name, joinDate: m.joinDate, expiryDate: m.expiryDate,
      }));
    res.json({ members: expiring });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch upcoming expirations" });
  }
}

// ─── Staff / Admin Management ─────────────────────────────────────────────────
async function listAdmins(req, res) {
  try {
    const admins = await prisma.user.findMany({
      where: { role: { in: ["ADMIN", "SUPER_ADMIN"] } },
      orderBy: { createdAt: "asc" },
      select: {
        id: true, name: true, username: true, email: true, phone: true,
        role: true, isActive: true, mustChangePassword: true, createdAt: true,
      },
    });
    res.json({ admins });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch admins" });
  }
}

async function inviteAdmin(req, res) {
  try {
    // Only SUPER_ADMIN can invite admins
    if (req.user.role !== "SUPER_ADMIN") {
      return res.status(403).json({ error: "Only Super Admin can invite new admins" });
    }
    const { name, email, password, phone, username } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ error: "name, email, and password are required" });
    }
    const existing = await prisma.user.findFirst({
      where: { OR: [{ email }, ...(username ? [{ username }] : [])] },
    });
    if (existing) return res.status(409).json({ error: "Email or username already in use" });

    const bcrypt = require("bcrypt");
    const hash = await bcrypt.hash(password, 12);
    const admin = await prisma.user.create({
      data: {
        name: name.trim(),
        email: email.toLowerCase().trim(),
        phone: phone || null,
        username: username ? username.trim() : null,
        passwordHash: hash,
        role: "ADMIN",
        approvalStatus: "NOT_REQUIRED",
        isActive: true,
        mustChangePassword: true,
      },
      select: {
        id: true, name: true, email: true, role: true,
        isActive: true, mustChangePassword: true, createdAt: true,
      },
    });
    res.status(201).json({ admin, message: "Admin account created successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to invite admin" });
  }
}

async function toggleAdminActive(req, res) {
  try {
    if (req.user.role !== "SUPER_ADMIN") {
      return res.status(403).json({ error: "Only Super Admin can change admin status" });
    }
    const admin = await prisma.user.findUnique({ where: { id: req.params.id } });
    if (!admin) return res.status(404).json({ error: "Admin not found" });
    if (admin.role === "SUPER_ADMIN") {
      return res.status(403).json({ error: "Cannot deactivate Super Admin account" });
    }
    const nextActive = typeof req.body.isActive === "boolean" ? req.body.isActive : !admin.isActive;
    const updated = await prisma.user.update({
      where: { id: admin.id },
      data: { isActive: nextActive },
      select: { id: true, name: true, isActive: true },
    });
    res.json({ admin: updated, message: `Admin ${nextActive ? "activated" : "deactivated"}` });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to toggle admin status" });
  }
}

async function deleteAdmin(req, res) {
  try {
    if (req.user.role !== "SUPER_ADMIN") {
      return res.status(403).json({ error: "Only Super Admin can delete admin accounts" });
    }
    const admin = await prisma.user.findUnique({ where: { id: req.params.id } });
    if (!admin) return res.status(404).json({ error: "Admin not found" });
    if (admin.role === "SUPER_ADMIN") {
      return res.status(403).json({ error: "Cannot delete Super Admin account" });
    }
    await prisma.user.delete({ where: { id: admin.id } });
    res.json({ message: "Admin account deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to delete admin" });
  }
}

// ─── Enquiry Management ───────────────────────────────────────────────────────
async function listAdminEnquiries(req, res) {
  try {
    const { search, status, page = 1, limit = 10 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const where = {};
    if (status && status !== "ALL") where.status = status;
    if (search && search.trim()) {
      const q = search.trim();
      where.OR = [
        { name: { contains: q, mode: "insensitive" } },
        { email: { contains: q, mode: "insensitive" } },
        { phone: { contains: q, mode: "insensitive" } },
      ];
    }
    const [enquiries, total] = await Promise.all([
      prisma.enquiry.findMany({
        where,
        skip,
        take: parseInt(limit),
        orderBy: { createdAt: "desc" },
      }),
      prisma.enquiry.count({ where }),
    ]);
    res.json({ enquiries, total, page: parseInt(page), limit: parseInt(limit) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch enquiries" });
  }
}

async function getAdminEnquiry(req, res) {
  try {
    const enquiry = await prisma.enquiry.findUnique({ where: { id: req.params.id } });
    if (!enquiry) return res.status(404).json({ error: "Enquiry not found" });
    res.json({ enquiry });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch enquiry" });
  }
}

async function updateEnquiryStatus(req, res) {
  try {
    const { status } = req.body;
    const valid = ["NEW", "CONTACTED", "FOLLOW_UP", "CONVERTED", "CLOSED"];
    if (!valid.includes(status)) {
      return res.status(400).json({ error: "Invalid status value" });
    }
    const enquiry = await prisma.enquiry.update({
      where: { id: req.params.id },
      data: { status, updatedAt: new Date() },
    });
    res.json({ enquiry });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to update enquiry status" });
  }
}

async function updateEnquiryNotes(req, res) {
  try {
    const { internalNotes } = req.body;
    const enquiry = await prisma.enquiry.update({
      where: { id: req.params.id },
      data: { internalNotes: internalNotes || null, updatedAt: new Date() },
    });
    res.json({ enquiry });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to update enquiry notes" });
  }
}

module.exports = {
  getDashboardStats,
  listUsers, getUser, toggleUserActive,
  listAdminPlans, createAdminPlan, updateAdminPlan, togglePlanActive, deleteAdminPlan,
  listAdminMembers, getUpcomingExpirations,
  listAdmins, inviteAdmin, toggleAdminActive, deleteAdmin,
  listAdminEnquiries, getAdminEnquiry, updateEnquiryStatus, updateEnquiryNotes,
};
