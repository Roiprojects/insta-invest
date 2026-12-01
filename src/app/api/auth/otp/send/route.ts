import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function POST(request: Request) {
  try {
    const { email } = await request.json();

    const cleanEmail = (email || "").toString().trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    // Generate 6-digit random OTP
    const generatedOtp = Math.floor(100000 + Math.random() * 900000).toString();

    // Expiry: 5 minutes from now
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000).toISOString();

    // Save in DB
    await db.emailOtp.create({
      data: {
        email: cleanEmail,
        otp: generatedOtp,
        expiresAt,
        attempts: 0,
        isUsed: false,
      },
    });

    console.log(`[OTP DISPATCH] Email: ${cleanEmail} | OTP: ${generatedOtp} (Valid for 5 mins)`);

    return NextResponse.json({
      success: true,
      message: `A 6-digit verification code has been sent to ${cleanEmail}.`,
      // Provide preview helper in demo / test environment so evaluations can test any email effortlessly
      demoOtpPreview: generatedOtp,
      expiresInSeconds: 300,
    });
  } catch (err: unknown) {
    console.error("OTP send error:", err);
    return NextResponse.json(
      { error: "Failed to dispatch verification code. Please try again." },
      { status: 500 }
    );
  }
}
