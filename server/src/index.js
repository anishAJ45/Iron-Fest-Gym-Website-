require("dotenv").config();
const express = require("express");
const cors = require("cors");

const authRoutes = require("./routes/auth.routes");
const adminRoutes = require("./routes/admin.routes");
const adminStatsRoutes = require("./routes/adminStats.routes");
const memberRoutes = require("./routes/members.routes");
const trainerRoutes = require("./routes/trainers.routes");
const workoutRoutes = require("./routes/workouts.routes");
const planRoutes = require("./routes/plans.routes");
const paymentRoutes = require("./routes/payments.routes");
const enquiriesRoutes = require("./routes/enquiries.routes");
const { handleWebhook } = require("./controllers/payments.controller");

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));

// IMPORTANT: the Razorpay webhook needs the raw request body to verify the
// signature, so it must be wired up BEFORE express.json() with express.raw().
app.post(
  "/api/payments/webhook",
  express.raw({ type: "application/json" }),
  handleWebhook
);

app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/admin", adminStatsRoutes);
app.use("/api/members", memberRoutes);
app.use("/api/trainers", trainerRoutes);
app.use("/api/workouts", workoutRoutes);
app.use("/api/plans", planRoutes);
app.use("/api/enquiries", enquiriesRoutes);
// createOrder lives on this router too; webhook above is handled separately
// to keep its raw-body middleware isolated.
app.use("/api/payments", paymentRoutes);

app.get("/api/health", (req, res) => res.json({ ok: true }));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
