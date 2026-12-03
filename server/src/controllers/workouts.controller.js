const prisma = require("../config/db");

async function listWorkouts(req, res) {
  const workouts = await prisma.workout.findMany({ include: { trainer: true } });
  res.json(workouts);
}

async function createWorkout(req, res) {
  const { name, description, timing, trainerId } = req.body;
  if (!name || !timing) {
    return res.status(400).json({ error: "name and timing are required" });
  }
  const workout = await prisma.workout.create({
    data: { name, description, timing, trainerId },
  });
  res.status(201).json(workout);
}

async function updateWorkout(req, res) {
  const { name, description, timing, trainerId } = req.body;
  const workout = await prisma.workout.update({
    where: { id: req.params.id },
    data: { name, description, timing, trainerId },
  });
  res.json(workout);
}

async function deleteWorkout(req, res) {
  await prisma.workout.delete({ where: { id: req.params.id } });
  res.status(204).send();
}

module.exports = { listWorkouts, createWorkout, updateWorkout, deleteWorkout };
