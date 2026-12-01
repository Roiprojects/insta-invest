import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { hashPassword, setSessionCookie } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const { fullName, email, phone, password } = await request.json();

    if (!fullName || !password || (!email && !phone)) {
      return NextResponse.json(
        { error: "Full name, password, and at least email or phone are required" },
        { status: 400 }
      );
    }

    const cleanEmail = email ? email.trim().toLowerCase() : null;
    const cleanPhone = phone ? phone.trim() : null;

    // Check existing
    const existing = await db.user.findFirst({
      where: {
        OR: [
          ...(cleanEmail ? [{ email: cleanEmail }] : []),
          ...(cleanPhone ? [{ phone: cleanPhone }] : []),
        ],
      },
    });

    if (existing) {
      return NextResponse.json(
        { error: "An account with this email or phone already exists" },
        { status: 400 }
      );
    }

    const passwordHash = await hashPassword(password);

    const newUser = await db.user.create({
      data: {
        fullName,
        email: cleanEmail,
        phone: cleanPhone,
        passwordHash,
        role: "USER",
      },
    });

    await setSessionCookie({
      userId: newUser.id,
      email: newUser.email,
      phone: newUser.phone,
      role: newUser.role,
      fullName: newUser.fullName,
    });

    return NextResponse.json({
      success: true,
      user: {
        id: newUser.id,
        email: newUser.email,
        phone: newUser.phone,
        fullName: newUser.fullName,
        role: newUser.role,
      },
    });
  } catch (err: unknown) {
    console.error("Register error:", err);
    return NextResponse.json(
      { error: "Failed to register user account" },
      { status: 500 }
    );
  }
}
