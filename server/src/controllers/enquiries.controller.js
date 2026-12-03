const prisma = require("../config/db");

// POST /api/enquiries (Public)
async function createEnquiry(req, res) {
  try {
    const { name, email, phone, subject, message } = req.body;

    if (!name || !email || !message) {
      return res.status(400).json({ error: "Name, email, and message are required fields." });
    }

    const enquiry = await prisma.enquiry.create({
      data: {
        name,
        email,
        phone: phone || null,
        subject: subject || "General Inquiry",
        message,
      },
    });

    return res.status(201).json({ success: true, enquiry });
  } catch (error) {
    console.error("Error creating enquiry:", error);
    return res.status(500).json({ error: "Failed to submit enquiry. Please try again later." });
  }
}

// GET /api/enquiries (Owner-only)
async function listEnquiries(req, res) {
  try {
    const enquiries = await prisma.enquiry.findMany({
      orderBy: { createdAt: "desc" },
    });
    return res.json(enquiries);
  } catch (error) {
    console.error("Error listing enquiries:", error);
    return res.status(500).json({ error: "Failed to fetch enquiries." });
  }
}

// DELETE /api/enquiries/:id (Owner-only)
async function deleteEnquiry(req, res) {
  try {
    await prisma.enquiry.delete({
      where: { id: req.params.id },
    });
    return res.status(204).send();
  } catch (error) {
    console.error("Error deleting enquiry:", error);
    return res.status(500).json({ error: "Failed to delete enquiry." });
  }
}

module.exports = { createEnquiry, listEnquiries, deleteEnquiry };
