import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { hashPassword } from "@/lib/auth";

export async function GET() {
  const session = await getSession();
  if (!session || session.role !== "SUPER_ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  const admins = await db.user.findMany({
    where: {
      role: { in: ["ADMIN", "SUPER_ADMIN"] },
    },
  });

  return NextResponse.json({
    admins: admins.map((a: any) => ({
      id: a.id,
      fullName: a.fullName,
      email: a.email,
      phone: a.phone,
      role: a.role,
      isActive: a.isActive,
      createdAt: a.createdAt,
    })),
  });
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session || session.role !== "SUPER_ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  try {
    const { fullName, email, phone, password, role } = await request.json();

    if (!fullName || !email || !password) {
      return NextResponse.json({ error: "Full name, email, and password required" }, { status: 400 });
    }

    const assignedRole = role === "SUPER_ADMIN" ? "SUPER_ADMIN" : "ADMIN";
    const passwordHash = await hashPassword(password);

    const newAdmin = await db.user.create({
      data: {
        fullName,
        email: email.trim().toLowerCase(),
        phone: phone ? phone.trim() : null,
        passwordHash,
        role: assignedRole,
      },
    });

    await db.auditLog.create({
      data: {
        actorId: session.userId,
        action: "CREATE_ADMIN",
        targetEntity: "users",
        targetId: newAdmin.id,
        metadata: JSON.stringify({ email: newAdmin.email, role: newAdmin.role }),
      },
    });

    return NextResponse.json({ success: true, admin: newAdmin });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to create administrator";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
