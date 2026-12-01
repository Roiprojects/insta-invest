import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const deposits = await db.depositRequest.findMany({
    where: { userId: session.userId },
    take: 50,
  });

  const upiSetting = await db.systemSetting.findUnique({
    where: { key: "COMPANY_UPI_ID" },
  });
  const bankSetting = await db.systemSetting.findUnique({
    where: { key: "COMPANY_BANK_DETAILS" },
  });

  let bankDetails = null;
  try {
    if (bankSetting?.value) {
      bankDetails = JSON.parse(bankSetting.value);
    }
  } catch {
    bankDetails = null;
  }

  return NextResponse.json({
    deposits: deposits.map((d: any) => ({
      ...d,
      amount: Number(d.amount),
    })),
    companyPayment: {
      upiId: upiSetting?.value || "instainvest@okhdfcbank",
      bankDetails,
    },
  });
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { amount, utrNumber, proofImageUrl, paymentMethod } = await request.json();

    const numAmount = Number(amount);
    if (!numAmount || numAmount <= 0) {
      return NextResponse.json({ error: "Invalid deposit amount" }, { status: 400 });
    }

    if (!utrNumber || utrNumber.trim().length < 6) {
      return NextResponse.json(
        { error: "A valid UTR / Transaction Reference number is required" },
        { status: 400 }
      );
    }

    const cleanUtr = utrNumber.trim().toUpperCase();

    // Check uniqueness
    const existing = await db.depositRequest.findUnique({
      where: { utrNumber: cleanUtr },
    });

    if (existing) {
      return NextResponse.json(
        { error: "This UTR / Reference number has already been submitted." },
        { status: 400 }
      );
    }

    const deposit = await db.depositRequest.create({
      data: {
        userId: session.userId,
        amount: numAmount,
        utrNumber: cleanUtr,
        proofImageUrl: proofImageUrl || "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=400&q=80",
        paymentMethod: paymentMethod || "UPI",
      },
    });

    return NextResponse.json({
      success: true,
      deposit: {
        ...deposit,
        amount: Number(deposit.amount),
      },
    });
  } catch (err: unknown) {
    console.error("Deposit error:", err);
    return NextResponse.json(
      { error: "Failed to submit deposit proof" },
      { status: 500 }
    );
  }
}
