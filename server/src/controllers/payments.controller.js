const crypto = require("crypto");
const prisma = require("../config/db");
const razorpay = require("../config/razorpay");

// Owner triggers this to (re)generate a Razorpay order for a member's
// pending payment - e.g. when collecting a renewal fee.
async function createOrder(req, res) {
  try {
    const { paymentId } = req.body;
    if (!paymentId) return res.status(400).json({ error: "paymentId is required" });

    const payment = await prisma.payment.findUnique({ where: { id: paymentId } });
    if (!payment) return res.status(404).json({ error: "Payment not found" });

    const order = await razorpay.orders.create({
      amount: payment.amount, // already in paise
      currency: "INR",
      receipt: payment.id,
    });

    await prisma.payment.update({
      where: { id: payment.id },
      data: { gatewayOrderId: order.id },
    });

    res.json({ order, keyId: process.env.RAZORPAY_KEY_ID });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Something went wrong" });
  }
}

// Razorpay calls this directly (server-to-server), NOT the browser.
// This is the source of truth for "did the payment actually succeed" -
// never trust a frontend "success" callback alone.
async function handleWebhook(req, res) {
  try {
    const signature = req.headers["x-razorpay-signature"];
    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_WEBHOOK_SECRET)
      .update(req.body) // raw body buffer, see index.js route wiring
      .digest("hex");

    if (signature !== expectedSignature) {
      return res.status(400).json({ error: "Invalid webhook signature" });
    }

    const event = JSON.parse(req.body.toString());

    if (event.event === "payment.captured") {
      const orderId = event.payload.payment.entity.order_id;
      const paymentEntityId = event.payload.payment.entity.id;

      const payment = await prisma.payment.findFirst({
        where: { gatewayOrderId: orderId },
      });

      if (payment) {
        await prisma.payment.update({
          where: { id: payment.id },
          data: {
            status: "PAID",
            gatewayPaymentId: paymentEntityId,
            paidAt: new Date(),
          },
        });

        await prisma.member.update({
          where: { id: payment.memberId },
          data: { status: "ACTIVE" },
        });
      }
    }

    // Always 200 quickly so Razorpay doesn't retry unnecessarily.
    res.status(200).json({ received: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Webhook handling failed" });
  }
}

module.exports = { createOrder, handleWebhook };
