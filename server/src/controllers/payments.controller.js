const prisma = require("../config/db");

// Offline/manual payment helpers using the Prisma Payment table.
// Online payment gateway integration (Razorpay) is not used in this application.
async function listPayments(req, res) {
  try {
    const payments = await prisma.payment.findMany({
      include: { member: { include: { plan: true } } },
      orderBy: { dueDate: "asc" },
    });
    res.json(payments);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Something went wrong" });
  }
}

async function markPaymentPaid(req, res) {
  try {
    const { paymentId } = req.body;
    if (!paymentId) return res.status(400).json({ error: "paymentId is required" });

    const payment = await prisma.payment.findUnique({ where: { id: paymentId } });
    if (!payment) return res.status(404).json({ error: "Payment not found" });

    const updated = await prisma.payment.update({
      where: { id: payment.id },
      data: { status: "PAID", paidAt: new Date() },
    });

    await prisma.member.update({
      where: { id: payment.memberId },
      data: { status: "ACTIVE" },
    });

    res.json(updated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Something went wrong" });
  }
}

module.exports = { listPayments, markPaymentPaid };
