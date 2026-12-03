const bcrypt = require("bcrypt");
const prisma = require("../config/db");
const { signAccessToken, signRefreshToken, verifyRefreshToken } = require("../utils/jwt");

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function sanitizeUser(user) {
  return {
    id: user.id,
    name: user.name,
    username: user.username,
    email: user.email,
    phone: user.phone,
    gymName: user.gymName,
    role: user.role === "VISITOR" ? "USER" : user.role,
    approvalStatus: user.approvalStatus,
    isActive: user.isActive,
    mustChangePassword: Boolean(user.mustChangePassword),
    createdAt: user.createdAt,
  };
}

// Public User signup - always creates a USER. Never trusts a role supplied by the frontend.
async function register(req, res) {
  try {
    const { name, email, phone, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ error: "Name, email and password are required" });
    }
    const normalizedEmail = email.trim().toLowerCase();
    if (!EMAIL_REGEX.test(normalizedEmail)) {
      return res.status(400).json({ error: "Please enter a valid email address" });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: "Password must be at least 6 characters" });
    }

    const existing = await prisma.user.findUnique({ where: { email: normalizedEmail } });
    if (existing) {
      return res.status(409).json({ error: "Email already registered" });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: {
        name: name.trim(),
        email: normalizedEmail,
        phone: phone ? phone.trim() : null,
        passwordHash,
        role: "USER",
        approvalStatus: "NOT_REQUIRED",
        isActive: true,
      },
    });

    const accessToken = signAccessToken(user);
    const refreshToken = signRefreshToken(user);

    res.status(201).json({
      user: sanitizeUser(user),
      accessToken,
      refreshToken,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Something went wrong" });
  }
}

// Public Owner registration - creates a PENDING Owner account awaiting Admin approval.
// Does NOT issue tokens or allow login until an Admin approves the application.
async function registerOwner(req, res) {
  try {
    const { name, email, phone, gymName, notes, password } = req.body;
    if (!name || !email || !phone || !password) {
      return res.status(400).json({
        error: "Full name, email, phone number and password are required",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    if (!EMAIL_REGEX.test(normalizedEmail)) {
      return res.status(400).json({ error: "Please enter a valid email address" });
    }
    if (phone.trim().length < 7) {
      return res.status(400).json({ error: "Please enter a valid phone number" });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: "Password must be at least 6 characters" });
    }

    const existing = await prisma.user.findUnique({ where: { email: normalizedEmail } });
    if (existing) {
      return res.status(409).json({ error: "An account with this email already exists" });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const ownerApplication = await prisma.user.create({
      data: {
        name: name.trim(),
        email: normalizedEmail,
        phone: phone.trim(),
        gymName: gymName ? gymName.trim() : null,
        notes: notes ? notes.trim() : null,
        passwordHash,
        role: "OWNER",
        approvalStatus: "PENDING",
        isActive: false,
      },
    });

    res.status(201).json({
      message:
        "Your Owner registration has been submitted successfully. Your account is currently awaiting Admin approval. You will be able to log in once your application is approved.",
      application: sanitizeUser(ownerApplication),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to submit owner registration" });
  }
}

// Shared login for USER, OWNER, ADMIN, and SUPER_ADMIN. Validates actual backend role & approval status.
async function login(req, res) {
  try {
    const { email, username, password, selectedRole } = req.body;
    const rawIdentifier = email || username;
    if (!rawIdentifier || !password) {
      return res.status(400).json({ error: "Username/email and password are required" });
    }

    const identifier = rawIdentifier.trim().toLowerCase();
    const user = await prisma.user.findFirst({
      where: {
        OR: [{ email: identifier }, { username: identifier }],
      },
    });
    if (!user) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    const effectiveRole = user.role === "VISITOR" ? "USER" : user.role;

    // Validate selectedRole against the actual role stored in the database
    if (selectedRole) {
      const requested = selectedRole.toUpperCase();
      if (!["USER", "OWNER", "ADMIN", "SUPER_ADMIN"].includes(requested)) {
        return res.status(400).json({ error: "Invalid login role selected" });
      }
      const isAdminMatch =
        requested === "ADMIN" &&
        (effectiveRole === "ADMIN" || effectiveRole === "SUPER_ADMIN");
      if (!isAdminMatch && effectiveRole !== requested) {
        const labelMap = {
          USER: "User",
          OWNER: "Owner",
          ADMIN: "Admin",
          SUPER_ADMIN: "Super Admin",
        };
        return res.status(403).json({
          error: `This account is registered as ${labelMap[effectiveRole]}, not ${labelMap[requested]}. Please select the correct login role.`,
        });
      }
    }

    // Owner approval and active checks
    if (effectiveRole === "OWNER") {
      if (user.approvalStatus === "PENDING") {
        return res.status(403).json({
          error:
            "Your Owner account is currently awaiting Admin approval. You will be able to log in once your application is approved.",
          approvalStatus: "PENDING",
        });
      }
      if (user.approvalStatus === "REJECTED") {
        return res.status(403).json({
          error: user.rejectionReason
            ? `Your Owner application was rejected. Reason: ${user.rejectionReason}`
            : "Your Owner application was rejected by the Admin.",
          approvalStatus: "REJECTED",
        });
      }
      if (!user.isActive) {
        return res.status(403).json({
          error: "Your Owner account has been deactivated. Please contact the Admin.",
        });
      }
    } else if (!user.isActive) {
      return res.status(403).json({
        error: "Your account has been deactivated. Please contact support.",
      });
    }

    const accessToken = signAccessToken({ ...user, role: effectiveRole });
    const refreshToken = signRefreshToken(user);

    res.json({
      user: sanitizeUser(user),
      accessToken,
      refreshToken,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Something went wrong" });
  }
}

// Exchanges a valid refresh token for a new access token.
async function refresh(req, res) {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      return res.status(400).json({ error: "refreshToken is required" });
    }

    const payload = verifyRefreshToken(refreshToken);
    const user = await prisma.user.findUnique({ where: { id: payload.userId } });
    if (!user || !user.isActive) {
      return res.status(401).json({ error: "Invalid refresh token" });
    }
    if (user.role === "OWNER" && user.approvalStatus !== "APPROVED") {
      return res.status(403).json({ error: "Owner account is not approved" });
    }

    const effectiveRole = user.role === "VISITOR" ? "USER" : user.role;
    const accessToken = signAccessToken({ ...user, role: effectiveRole });
    res.json({ accessToken });
  } catch (err) {
    res.status(401).json({ error: "Invalid or expired refresh token" });
  }
}

async function me(req, res) {
  try {
    const user = await prisma.user.findUnique({ where: { id: req.user.userId } });
    if (!user) return res.status(404).json({ error: "User not found" });
    res.json({ user: sanitizeUser(user) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch profile" });
  }
}

async function changePassword(req, res) {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ error: "Current password and new password are required" });
    }
    if (newPassword.length < 8) {
      return res.status(400).json({ error: "New password must be at least 8 characters" });
    }

    const user = await prisma.user.findUnique({ where: { id: req.user.userId } });
    if (!user) return res.status(404).json({ error: "User not found" });

    const valid = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: "Current password is incorrect" });
    }

    const passwordHash = await bcrypt.hash(newPassword, 10);
    const updated = await prisma.user.update({
      where: { id: user.id },
      data: { passwordHash, mustChangePassword: false },
    });

    res.json({ message: "Password updated successfully", user: sanitizeUser(updated) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to change password" });
  }
}

module.exports = { register, registerOwner, login, refresh, me, changePassword };
