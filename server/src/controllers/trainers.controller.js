const prisma = require("../config/db");

async function listTrainers(req, res) {
  const trainers = await prisma.trainer.findMany({ include: { workouts: true } });
  res.json(trainers);
}

async function createTrainer(req, res) {
  const { name, specialty, bio, photoUrl } = req.body;
  if (!name || !specialty) {
    return res.status(400).json({ error: "name and specialty are required" });
  }
  const trainer = await prisma.trainer.create({ data: { name, specialty, bio, photoUrl } });
  res.status(201).json(trainer);
}

async function updateTrainer(req, res) {
  const { name, specialty, bio, photoUrl } = req.body;
  const trainer = await prisma.trainer.update({
    where: { id: req.params.id },
    data: { name, specialty, bio, photoUrl },
  });
  res.json(trainer);
}

async function deleteTrainer(req, res) {
  await prisma.trainer.delete({ where: { id: req.params.id } });
  res.status(204).send();
}

module.exports = { listTrainers, createTrainer, updateTrainer, deleteTrainer };
