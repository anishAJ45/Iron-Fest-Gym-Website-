const prisma = require("../config/db");

async function listPlans(req, res) {
  const plans = await prisma.plan.findMany();
  res.json(plans);
}

async function createPlan(req, res) {
  const { name, price, durationDays } = req.body;
  if (!name || price == null || !durationDays) {
    return res.status(400).json({ error: "name, price and durationDays are required" });
  }
  const plan = await prisma.plan.create({ data: { name, price, durationDays } });
  res.status(201).json(plan);
}

async function updatePlan(req, res) {
  const { name, price, durationDays } = req.body;
  const plan = await prisma.plan.update({
    where: { id: req.params.id },
    data: { name, price, durationDays },
  });
  res.json(plan);
}

async function deletePlan(req, res) {
  await prisma.plan.delete({ where: { id: req.params.id } });
  res.status(204).send();
}

module.exports = { listPlans, createPlan, updatePlan, deletePlan };
