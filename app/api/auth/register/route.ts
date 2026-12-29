import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { isValidPhoneNumber } from "react-phone-number-input";
import { db } from "@/lib/db";
import { sendEmail } from "@/lib/notifications/mailer";

export async function POST(request: Request) {
  const body = await request.json();
  const name = String(body.name || "").trim();
  const email = String(body.email || "").trim().toLowerCase();
  const phone = String(body.phone || "").trim();
  const password = String(body.password || "");
  const city = body.city ? String(body.city).trim() : null;
  const state = body.state ? String(body.state).trim() : null;
  const pincode = body.pincode ? String(body.pincode).trim() : null;
  const interest = body.interest ? String(body.interest).trim() : null;

  if (!name || !email || password.length < 6) {
    return NextResponse.json(
      { error: "Name, valid email, and password (6+ characters) are required." },
      { status: 400 }
    );
  }

  if (!phone || !isValidPhoneNumber(phone)) {
    return NextResponse.json(
      { error: "Please enter a valid mobile number with country code." },
      { status: 400 }
    );
  }

  const existing = await db.user.findUnique({ where: { email } });
  if (existing) {
    return NextResponse.json(
      { error: "An account with this email already exists." },
      { status: 409 }
    );
  }

  const existingPhone = await db.user.findUnique({ where: { phone } });
  if (existingPhone) {
    return NextResponse.json(
      { error: "An account with this mobile number already exists." },
      { status: 409 }
    );
  }

  const hashedPassword = await bcrypt.hash(password, 12);

  const user = await db.user.create({
    data: {
      name,
      email,
      phone,
      password: hashedPassword,
      role: "CUSTOMER",
      isActive: true,
      emailVerified: new Date(),
      customerProfile: {
        create: {
          preferences: {
            ...(city ? { city } : {}),
            ...(state ? { state } : {}),
            ...(pincode ? { pincode } : {}),
            ...(interest ? { interest } : {}),
          },
        },
      },
    },
    select: { id: true, name: true, email: true, phone: true },
  });

  const mailResult = await sendEmail({
    to: email,
    subject: "Welcome to South Quality Cane Furniture",
    html: `
      <h2>Welcome, ${name}!</h2>
      <p>Your account at <strong>South Quality Cane Furniture</strong> has been created successfully.</p>
      <p>Registered Mobile: <strong>${phone}</strong></p>
      <p>You can now sign in anytime to place orders, attach payment screenshots, and track your deliveries.</p>
      <p>Need help? Chat with us on WhatsApp at +91 97511 41124.</p>
    `,
  });

  return NextResponse.json({
    ok: true,
    user,
    emailSent: mailResult.ok,
    emailPreviewUrl: mailResult.previewUrl,
  });
}
