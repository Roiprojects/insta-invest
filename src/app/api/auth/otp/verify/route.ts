import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { setSessionCookie } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const { email, otp } = await request.json();

    if (!email || !otp) {
      return NextResponse.json(
        { error: "Email and 6-digit OTP code are required." },
        { status: 400 }
      );
    }

    const cleanEmail = (email || "").toString().trim().toLowerCase();
    const cleanOtp = (otp || "").toString().trim();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    if (!/^\d{6}$/.test(cleanOtp)) {
      return NextResponse.json(
        { error: "Please enter a valid 6-digit numeric OTP code." },
        { status: 400 }
      );
    }

    // Find latest valid OTP record for this email
    const record = await db.emailOtp.findFirst({
      where: {
        email: cleanEmail,
        isUsed: false,
      },
    });

    if (!record) {
      return NextResponse.json(
        { error: "No pending verification code found. Please request a new OTP." },
        { status: 400 }
      );
    }

    // Check expiry
    const now = new Date();
    if (new Date(record.expiresAt) < now) {
      return NextResponse.json(
        { error: "Verification code has expired. Please request a new one." },
        { status: 400 }
      );
    }

    // Rate limit check
    if (record.attempts >= 5) {
      return NextResponse.json(
        { error: "Too many failed attempts. For security, please request a fresh code." },
        { status: 429 }
      );
    }

    // Verify code
    if (record.otp !== cleanOtp) {
      // Increment attempt
      await db.emailOtp.update({
        where: { id: record.id },
        data: { attempts: record.attempts + 1 },
      });
      return NextResponse.json(
        { error: `Invalid code entered. ${4 - record.attempts} attempts remaining.` },
        { status: 400 }
      );
    }

    // Mark as used
    await db.emailOtp.update({
      where: { id: record.id },
      data: { isUsed: true },
    });

    // Check if user already exists
    let user = await db.user.findFirst({
      where: { email: cleanEmail },
    });

    let isNewUser = false;

    if (!user) {
      isNewUser = true;
      const randomNum = Math.floor(1000 + Math.random() * 9000);
      const generatedUniqueId = `II-${randomNum}`;
      const defaultName = cleanEmail.split("@")[0].replace(/[^a-zA-Z0-9]/g, " ");
      const capitalizedName = defaultName
        .split(" ")
        .map((w: string) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(" ") || "Valued Investor";

      user = await db.user.create({
        data: {
          uniqueId: generatedUniqueId,
          email: cleanEmail,
          fullName: capitalizedName,
          role: "USER",
          emailVerified: true,
          isActive: true,
          isSuspended: false,
          kycStatus: "PENDING",
        },
      });

      // Create linked wallet
      await db.wallet.create({
        data: {
          userId: user.id,
          balance: 0,
          reserved: 0,
          currency: "INR",
        },
      });
    } else {
      if (user.isSuspended || !user.isActive) {
        return NextResponse.json(
          { error: "Your account is temporarily restricted. Please reach out to customer support." },
          { status: 403 }
        );
      }

      // Mark email as verified if not yet
      if (!user.emailVerified) {
        await db.user.update({
          where: { id: user.id },
          data: { emailVerified: true },
        });
      }
    }

    // Set persistent secure session cookie
    await setSessionCookie({
      userId: user.id,
      email: user.email,
      phone: user.phone || null,
      role: user.role,
      fullName: user.fullName,
    });

    // Determine redirect destination (default is /news for users)
    let redirectUrl = "/news";
    if (user.role === "SUPER_ADMIN") {
      redirectUrl = "/super-admin";
    } else if (user.role === "ADMIN") {
      redirectUrl = "/admin";
    }

    return NextResponse.json({
      success: true,
      isNewUser,
      user: {
        id: user.id,
        uniqueId: user.uniqueId,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
      },
      redirectUrl,
    });
  } catch (err: unknown) {
    console.error("OTP verify error:", err);
    return NextResponse.json(
      { error: "Authentication system error. Please try again." },
      { status: 500 }
    );
  }
}
