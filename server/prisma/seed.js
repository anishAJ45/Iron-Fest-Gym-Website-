const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcrypt");

const prisma = new PrismaClient();

async function main() {
  // 1. Seed initial Super Admin account (temporary dev credentials — change before production)
  const superAdminUsername = "superadmin";
  const superAdminEmail = process.env.SEED_SUPERADMIN_EMAIL || "superadmin@ironforge.com";
  const superAdminPassword = process.env.SEED_SUPERADMIN_PASSWORD || "Admin@12345";

  const existingSuperAdmin = await prisma.user.findFirst({
    where: {
      OR: [{ username: superAdminUsername }, { email: superAdminEmail }],
    },
  });

  if (!existingSuperAdmin) {
    const passwordHash = await bcrypt.hash(superAdminPassword, 10);
    await prisma.user.create({
      data: {
        name: "Super Admin",
        username: superAdminUsername,
        email: superAdminEmail,
        passwordHash,
        role: "SUPER_ADMIN",
        approvalStatus: "NOT_REQUIRED",
        isActive: true,
        mustChangePassword: true,
      },
    });
    console.log(`Super Admin account created: ${superAdminUsername} (role: SUPER_ADMIN)`);
  } else {
    console.log("Super Admin account already exists, skipping.");
  }

  // 2. Seed Admin account
  const adminEmail = process.env.SEED_ADMIN_EMAIL || "admin@ironforge.com";
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || "Admin@123!";

  const existingAdmin = await prisma.user.findUnique({ where: { email: adminEmail } });
  if (!existingAdmin) {
    const passwordHash = await bcrypt.hash(adminPassword, 10);
    await prisma.user.create({
      data: {
        name: "Platform Admin",
        email: adminEmail,
        passwordHash,
        role: "ADMIN",
        approvalStatus: "NOT_REQUIRED",
        isActive: true,
      },
    });
    console.log(`Admin account created: ${adminEmail} / ${adminPassword}`);
  } else {
    console.log("Admin account already exists, skipping.");
  }

  // 2. Seed / ensure existing Owner account is APPROVED & active
  const ownerEmail = "owner@yourgym.com";
  const ownerPassword = "ChangeMe123!"; // change immediately after first login

  const existingOwner = await prisma.user.findUnique({ where: { email: ownerEmail } });
  if (!existingOwner) {
    const passwordHash = await bcrypt.hash(ownerPassword, 10);
    await prisma.user.create({
      data: {
        name: "Gym Owner",
        email: ownerEmail,
        phone: "+91 98765 43210",
        gymName: "IronForge Flagship",
        passwordHash,
        role: "OWNER",
        approvalStatus: "APPROVED",
        isActive: true,
      },
    });
    console.log(`Owner account created: ${ownerEmail} / ${ownerPassword}`);
  } else if (existingOwner.role === "OWNER" && existingOwner.approvalStatus !== "APPROVED") {
    await prisma.user.update({
      where: { id: existingOwner.id },
      data: { approvalStatus: "APPROVED", isActive: true },
    });
    console.log("Existing Owner account updated to APPROVED.");
  } else {
    console.log("Owner account already exists, skipping.");
  }

  // 3. Seed plans with features and annualPrice
  const planCount = await prisma.plan.count();
  if (planCount === 0) {
    await prisma.plan.create({
      data: {
        name: "Standard",
        price: 199900,
        annualPrice: 1919000,
        durationDays: 30,
        features: [
          "Full Gym & Cardio Floor Access",
          "Locker & Shower Facility",
          "1 Free Personal Trainer Session",
          "Standard Workout Plan App Access",
        ],
      },
    });

    await prisma.plan.create({
      data: {
        name: "Pro Performance",
        price: 349900,
        annualPrice: 3359000,
        durationDays: 30,
        features: [
          "24/7 Unlimited Gym Access",
          "All Specialized Group Classes",
          "Dedicated Personal Trainer & Nutrition Coach",
          "Sauna & Steam Bath Privilege",
          "Bi-weekly InBody Composition Analysis",
        ],
      },
    });

    await prisma.plan.create({
      data: {
        name: "VIP Elite",
        price: 599900,
        annualPrice: 5759000,
        durationDays: 30,
        features: [
          "All Pro Performance Features Included",
          "Unlimited 1-on-1 Personal Training",
          "Custom Meal & Supplement Protocols",
          "VIP Private Locker & Laundry Service",
          "Guest Pass Privileges (2 Passes / Mo)",
        ],
      },
    });

    console.log("Plans created.");
  }

  // 4. Seed trainers if empty
  const trainerCount = await prisma.trainer.count();
  if (trainerCount === 0) {
    await prisma.trainer.createMany({
      data: [
        {
          name: "Saun Hawk",
          specialty: "Gym Trainer",
          bio: "Saun specializes in heavy compound lifting, muscular hypertrophy, and full body transformations. 8+ years experience.",
          photoUrl: "https://images.unsplash.com/photo-1567013127542-490d757e51fc?w=600&auto=format&fit=crop&q=80",
        },
        {
          name: "Salina Michael",
          specialty: "Dietician",
          bio: "Salina designs tailored macro nutrition plans and sustainable eating strategies for muscle gain and weight management.",
          photoUrl: "https://images.unsplash.com/photo-1548690312-e3b507d8c110?w=600&auto=format&fit=crop&q=80",
        },
        {
          name: "Hamid Taib",
          specialty: "Fitness Trainer",
          bio: "Hamid brings high intensity athletic conditioning and functional movement training to help build raw stamina and speed.",
          photoUrl: "https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?w=600&auto=format&fit=crop&q=80",
        },
      ],
    });
    console.log("Trainers created.");
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
