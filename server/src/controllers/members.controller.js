const prisma = require("../config/db");

// Owner manually keys in a new member's details (the "digital admission form").
// This does NOT touch the Users/login table at all - members don't get accounts.
async function createMember(req, res) {
  try {
    const { name, phone, email, planId } = req.body;
    if (!name || !phone || !planId) {
      return res.status(400).json({ error: "name, phone and planId are required" });
    }

    const plan = await prisma.plan.findUnique({ where: { id: planId } });
    if (!plan) {
      return res.status(404).json({ error: "Plan not found" });
    }

    const member = await prisma.member.create({
      data: { name, phone, email, planId },
    });

    // Immediately create the first payment record as PENDING so it shows
    // up in the dues/defaulters view until the owner marks it paid (or
    // the payment webhook does).
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + plan.durationDays);

    await prisma.payment.create({
      data: {
        memberId: member.id,
        amount: plan.price,
        status: "PENDING",
        dueDate,
      },
    });

    res.status(201).json(member);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Something went wrong" });
  }
}

// Full member list with plan + latest payment status, filterable.
async function listMembers(req, res) {
  try {
    const { status, planId } = req.query;

    const members = await prisma.member.findMany({
      where: {
        ...(status ? { status } : {}),
        ...(planId ? { planId } : {}),
      },
      include: {
        plan: true,
        payments: { orderBy: { createdAt: "desc" }, take: 1 },
      },
      orderBy: { joinDate: "desc" },
    });

    res.json(members);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Something went wrong" });
  }
}

// Members whose most recent payment is PENDING/OVERDUE and past due date.
async function listDefaulters(req, res) {
  try {
    const overduePayments = await prisma.payment.findMany({
      where: {
        status: { in: ["PENDING", "OVERDUE"] },
        dueDate: { lt: new Date() },
      },
      include: { member: { include: { plan: true } } },
      orderBy: { dueDate: "asc" },
    });

    res.json(overduePayments);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Something went wrong" });
  }
}

async function getMember(req, res) {
  try {
    const member = await prisma.member.findUnique({
      where: { id: req.params.id },
      include: { plan: true, payments: { orderBy: { createdAt: "desc" } } },
    });
    if (!member) return res.status(404).json({ error: "Member not found" });
    res.json(member);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Something went wrong" });
  }
}

async function updateMember(req, res) {
  try {
    const { name, phone, email, planId, status } = req.body;
    const member = await prisma.member.update({
      where: { id: req.params.id },
      data: { name, phone, email, planId, status },
    });
    res.json(member);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Something went wrong" });
  }
}

module.exports = {
  createMember,
  listMembers,
  listDefaulters,
  getMember,
  updateMember,
};
