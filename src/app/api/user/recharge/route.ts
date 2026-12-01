import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Get active payment methods configured by Super Admin
  const paymentMethods = await db.paymentMethod.findMany();
  const upiMethod = paymentMethods.find((m: any) => m.isActive && m.type === "UPI") || {
    id: "pm-default",
    name: "Authorized UPI QR",
    type: "UPI",
    upiId: "instaintrest@icici",
    accountName: "Insta Intrest Capital Pvt. Ltd.",
    qrCodeUrl: "https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=upi://pay?pa=instaintrest@icici&pn=InstaIntrestCapital&cu=INR",
    instructions: "Scan using any UPI app (GPay, PhonePe, Paytm), pay exact amount, and submit the 12-digit UTR.",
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
    const { amount, utrNumber, proofImageUrl } = await request.json();

    const numAmount = Number(amount);
    if (!numAmount || isNaN(numAmount) || numAmount < 500 || numAmount > 500000) {
      return NextResponse.json({ error: "Recharge amount must be between ₹500 and ₹5,00,000." }, { status: 400 });
    }

    const cleanUtr = utrNumber ? utrNumber.toString().trim().toUpperCase() : "";
    if (!/^[A-Z0-9-]{8,22}$/.test(cleanUtr)) {
      return NextResponse.json(
        { error: "Please enter a valid 12-digit UTR / Bank Transaction Reference (8–22 alphanumeric characters)." },
        { status: 400 }
      );
    }

    // Duplicate UTR check
    const existing = await db.depositRequest.findUnique({
      where: { utrNumber: cleanUtr },
    });

    if (existing) {
      return NextResponse.json(
        { error: "This UTR / Transaction reference has already been submitted for verification." },
        { status: 400 }
      );
    }

    const recharge = await db.depositRequest.create({
      data: {
        userId: session.userId,
        amount: numAmount,
        utrNumber: cleanUtr,
        proofImageUrl: proofImageUrl || "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=400&q=80",
        paymentMethod: "UPI_QR",
        status: "PENDING",
      },
    });

    // Notify user
    await db.notification.create({
      data: {
        userId: session.userId,
        title: "Recharge Submitted for Review",
        message: `Your recharge request of ₹${numAmount.toLocaleString("en-IN")} with UTR ${cleanUtr} has been submitted. Our compliance desk will verify and credit your wallet.`,
        type: "PAYMENT",
      },
    });

    return NextResponse.json({
      success: true,
      recharge: {
        ...recharge,
        amount: Number(recharge.amount),
      },
      message: "Payment proof submitted successfully. Funds will be credited after admin verification.",
    });
  } catch (err: unknown) {
    console.error("Recharge submission error:", err);
    return NextResponse.json({ error: "Failed to submit recharge proof." }, { status: 500 });
  }
}
