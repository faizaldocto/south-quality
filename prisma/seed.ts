import "dotenv/config";
import { PrismaClient, UserRole } from "@prisma/client";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import bcrypt from "bcryptjs";

const adapter = new PrismaMariaDb(process.env.DATABASE_URL!);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("🌱 Seeding database...");

  // ── Super Admin ──
  const hashedPassword = await bcrypt.hash(process.env.ADMIN_PASSWORD || "ChangeMe@123!", 12);

  const admin = await prisma.user.upsert({
    where: { email: process.env.ADMIN_EMAIL || "admin@southqualitycane.com" },
    update: {},
    create: {
      name: "Super Admin",
      email: process.env.ADMIN_EMAIL || "admin@southqualitycane.com",
      password: hashedPassword,
      role: UserRole.SUPER_ADMIN,
      isActive: true,
    },
  });
  console.log(`✅ Admin created: ${admin.email}`);

  // ── Payment settings ──
  const paymentMethods = [
    { method: "GOOGLE_PAY", displayName: "Google Pay", isEnabled: true, sortOrder: 1 },
    { method: "PHONE_PE", displayName: "PhonePe", isEnabled: true, sortOrder: 2 },
    { method: "NET_BANKING", displayName: "Net Banking", isEnabled: true, sortOrder: 3 },
    { method: "CASH_ON_DELIVERY", displayName: "Cash on Delivery", isEnabled: true, sortOrder: 4, minAmount: 0, maxAmount: 25000 },
    { method: "BANK_TRANSFER", displayName: "Bank Transfer", isEnabled: false, sortOrder: 5 },
    { method: "RAZORPAY", displayName: "Online Payment (Razorpay)", isEnabled: false, sortOrder: 6 },
  ] as const;

  for (const pm of paymentMethods) {
    await prisma.paymentSetting.upsert({
      where: { method: pm.method },
      update: {},
      create: pm,
    });
  }
  console.log("✅ Payment methods configured");

  // ── Default courier ──
  await prisma.courier.upsert({
    where: { code: "ST_COURIER" },
    update: {},
    create: {
      name: "ST Courier",
      code: "ST_COURIER",
      isActive: true,
      isDefault: true,
      supportsCOD: true,
      notes: "Primary courier for South India deliveries",
    },
  });
  console.log("✅ Default courier (ST Courier) created");

  // ── Categories ──
  const categories = [
    { name: "Cane Sofa Sets", slug: "sofa-sets", description: "Handcrafted cane sofa sets for living rooms", sortOrder: 1 },
    { name: "Swings & Jhulas", slug: "swings", description: "Cane swings with and without metal stands", sortOrder: 2 },
    { name: "Easy Chairs", slug: "easy-chairs", description: "Comfortable cane easy chairs", sortOrder: 3 },
    { name: "Baby Cradles", slug: "baby-cradles", description: "Traditional cane baby cradles and thotil stands", sortOrder: 4 },
    { name: "Moodas & Stools", slug: "moodas", description: "Handwoven cane moodas and stools", sortOrder: 5 },
    { name: "Laundry Baskets", slug: "laundry-baskets", description: "Natural cane laundry baskets", sortOrder: 6 },
    { name: "Other Furniture", slug: "other", description: "Other cane and bamboo furniture", sortOrder: 7 },
  ];

  for (const cat of categories) {
    await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {},
      create: { ...cat, isActive: true },
    });
  }
  console.log("✅ Categories created");

  // ── Site settings ──
  const settings = [
    {
      key: "store.name",
      value: "South Quality Cane Furniture",
      group: "general",
      label: "Store Name",
    },
    {
      key: "store.phone",
      value: "+91 97511 41124",
      group: "general",
      label: "Contact Phone",
    },
    {
      key: "store.whatsapp",
      value: "919751141124",
      group: "general",
      label: "WhatsApp Number",
    },
    {
      key: "store.address",
      value: "NH 32, Thulasenthira Puram, Near Sirkazhi / Mayiladuthurai, Tamil Nadu, India",
      group: "general",
      label: "Business Address",
    },
    {
      key: "store.mode",
      value: "active",
      group: "general",
      label: "Store Mode (active/offline/maintenance)",
    },
    {
      key: "checkout.guestAllowed",
      value: true,
      group: "checkout",
      label: "Allow Guest Checkout",
    },
    {
      key: "checkout.minOrderAmount",
      value: 0,
      group: "checkout",
      label: "Minimum Order Amount (INR)",
    },
    {
      key: "shipping.freeShippingAbove",
      value: 5000,
      group: "shipping",
      label: "Free Shipping Threshold (INR)",
    },
    {
      key: "shipping.defaultDays",
      value: 5,
      group: "shipping",
      label: "Default Delivery Days",
    },
  ];

  for (const setting of settings) {
    await prisma.siteSetting.upsert({
      where: { key: setting.key },
      update: {},
      create: { key: setting.key, value: setting.value, group: setting.group, label: setting.label },
    });
  }
  console.log("✅ Site settings initialized");

  // ── Sample delivery zone ──
  await prisma.deliveryZone.create({
    data: {
      name: "Tamil Nadu & South India",
      states: ["Tamil Nadu", "Puducherry", "Kerala", "Karnataka", "Andhra Pradesh", "Telangana"],
      baseCharge: 0,
      freeShippingAbove: 5000,
      estimatedDays: 5,
      codAvailable: true,
      codMaxAmount: 25000,
      isActive: true,
    },
  }).catch(() => {}); // Ignore if already exists

  console.log("✅ Delivery zone created");
  console.log("\n🎉 Seed complete!");
  console.log(`📧 Admin login: ${process.env.ADMIN_EMAIL || "admin@southqualitycane.com"}`);
  console.log("🔒 Set a secure password via ADMIN_PASSWORD env var before running seed in production.");
}

main()
  .catch((e) => {
    console.error("Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
