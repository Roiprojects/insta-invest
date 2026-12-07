import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { db, ensureSessionUser } from "@/lib/db";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await ensureSessionUser(session);

  // Get active payment methods configured by Super Admin
  const paymentMethods = await db.paymentMethod.findMany();
  const upiMethod = paymentMethods.find((m: any) => m.isActive && m.type === "UPI") || {
    id: "pm-default",
    name: "Authorized UPI QR",
    type: "UPI",
    upiId: "instaintrest@okhdfcbank",
    accountName: "Insta Interest Private Limited",
    qrCodeUrl: "https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=upi://pay?pa=instaintrest@okhdfcbank&pn=InstaInterest&cu=INR",
    instructions: "Scan using any UPI app (GPay, PhonePe, Paytm), pay exact amount, attach your payment screenshot, and enter the exact 12-digit UTR.",
    minAmount: 500,
    maxAmount: 500000,
  };

  const recharges = await db.depositRequest.findMany({
    where: { userId: session.userId },
  });

  return NextResponse.json({
    paymentMethod: upiMethod,
    recharges: recharges.map((r: any) => ({
      ...r,
      amount: Number(r.amount),
    })),
  });
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    await ensureSessionUser(session);

    const { amount, utrNumber, proofImageUrl } = await request.json();

    const numAmount = Number(amount);
    if (!Number.isFinite(numAmount) || numAmount < 500 || numAmount > 500000) {
      return NextResponse.json(
        { error: "Recharge amount must be between ₹500 and ₹5,00,000." },
        { status: 400 }
      );
    }

    // Strict exact 12-digit numeric UTR validation
    const cleanUtr = utrNumber ? utrNumber.toString().trim() : "";
    if (!/^\d{12}$/.test(cleanUtr)) {
      return NextResponse.json(
        { error: "UTR number must be exactly 12 numeric digits." },
        { status: 400 }
      );
    }

    // Require payment screenshot attachment (compressed base64 data URL or https URL)
    const cleanProof = typeof proofImageUrl === "string" ? proofImageUrl.trim() : "";
    const isValidDataImg = /^data:image\/(png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/.test(cleanProof);
    const isValidHttpsImg = /^https:\/\/.+/.test(cleanProof);

    if (!cleanProof || (!isValidDataImg && !isValidHttpsImg)) {
      return NextResponse.json(
        { error: "Please attach a valid payment confirmation screenshot (PNG, JPG, or WEBP)." },
        { status: 400 }
      );
    }

    if (cleanProof.length > 2_500_000) {
      return NextResponse.json(
        { error: "Screenshot file is too large. Please upload an image under 2 MB." },
        { status: 400 }
      );
    }

    // Duplicate UTR check
    const existing = await db.depositRequest.findUnique({
      where: { utrNumber: cleanUtr },
    });

    if (existing) {
      return NextResponse.json(
        { error: "This 12-digit UTR has already been submitted for verification." },
        { status: 400 }
      );
    }

    const recharge = await db.depositRequest.create({
      data: {
        userId: session.userId,
        amount: numAmount,
        utrNumber: cleanUtr,
        proofImageUrl: cleanProof,
        paymentMethod: "UPI_QR",
        status: "PENDING",
      },
    });

    // Notify user
    await db.notification.create({
      data: {
        userId: session.userId,
        title: "Recharge Submitted for Review",
        message: `Your recharge request of ₹${numAmount.toLocaleString("en-IN")} with UTR ${cleanUtr} and payment screenshot has been submitted for verification.`,
        type: "PAYMENT",
      },
    });

    return NextResponse.json({
      success: true,
      recharge: {
        ...recharge,
        amount: Number(recharge.amount),
      },
      message: "Payment screenshot & 12-digit UTR submitted. Funds will be credited after admin verification.",
    });
  } catch (err: unknown) {
    console.error("Recharge submission error:", err);
    return NextResponse.json({ error: "Failed to submit recharge proof." }, { status: 500 });
  }
}
