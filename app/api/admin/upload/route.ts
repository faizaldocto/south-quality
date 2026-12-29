import { NextResponse } from "next/server";
import fs from "node:fs/promises";
import path from "node:path";
import { auth } from "@/lib/auth";

const ALLOWED_ROLES = ["SUPER_ADMIN", "OWNER", "MANAGER", "CONTENT_MANAGER"];
const MAX_SIZE_BYTES = 8 * 1024 * 1024; // 8 MB

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user || !ALLOWED_ROLES.includes(session.user.role)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const formData = await request.formData();
  const file = formData.get("file");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file provided" }, { status: 400 });
  }

  if (!file.type.startsWith("image/")) {
    return NextResponse.json({ error: "Only image files are allowed" }, { status: 400 });
  }

  if (file.size > MAX_SIZE_BYTES) {
    return NextResponse.json({ error: "File size must be under 8 MB" }, { status: 400 });
  }

  const ext = path.extname(file.name) || ".jpg";
  const baseName = path
    .basename(file.name, ext)
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, "-")
    .slice(0, 50);
  const filename = `${Date.now()}-${baseName || "product"}${ext}`;

  const uploadDir = path.resolve(process.cwd(), "public/uploads/products");
  await fs.mkdir(uploadDir, { recursive: true });

  const buffer = Buffer.from(await file.arrayBuffer());
  await fs.writeFile(path.join(uploadDir, filename), buffer);

  return NextResponse.json({ url: `/uploads/products/${filename}` });
}

