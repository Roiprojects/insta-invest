import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const [user, wallet, kycDocs, bankAccounts, investments, deposits, withdrawals, ledger, notifications, tickets] =
      await Promise.all([
        db.user.findFirst({ where: { id: session.userId } }),
        db.wallet.findUnique({ where: { userId: session.userId } }),
        db.kycDocument.findMany({ where: { userId: session.userId } }),
        db.bankAccount.findMany({ where: { userId: session.userId } }),
        db.investment.findMany({ where: { userId: session.userId } }),
        db.depositRequest.findMany({ where: { userId: session.userId } }),
        db.withdrawalRequest.findMany({ where: { userId: session.userId } }),
        db.ledgerEntry.findMany({ where: { userId: session.userId } }),
        db.notification.findMany({ where: { userId: session.userId } }),
        db.supportTicket.findMany({ where: { userId: session.userId } }),
      ]);

    return NextResponse.json({
      user,
      wallet: {
        balance: wallet ? Number(wallet.balance) : 0,
        reserved: wallet ? Number(wallet.reserved) : 0,
        totalEarnings: wallet ? Number(wallet.totalEarnings || 0) : 0,
      },
      kycDocs,
      bankAccounts,
      investments: investments.map((i: any) => ({
        ...i,
        principalAmount: Number(i.principalAmount),
        dailyRate: Number(i.dailyRate),
        accruedEarnings: Number(i.accruedEarnings || 0),
      })),
      deposits: deposits.map((d: any) => ({
        ...d,
        amount: Number(d.amount),
      })),
      withdrawals: withdrawals.map((w: any) => ({
        ...w,
        amount: Number(w.amount),
      })),
      ledger: ledger.map((l: any) => ({
        ...l,
        amount: Number(l.amount),
        balanceBefore: Number(l.balanceBefore),
        balanceAfter: Number(l.balanceAfter),
      })),
      notifications,
      tickets,
    });
  } catch (err: unknown) {
    console.error("Profile hub error:", err);
    return NextResponse.json({ error: "Failed to load profile hub data" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { action, ...payload } = body;

    if (action === "ADD_BANK") {
      const { bankName, accountNumber, ifscCode, ifsc, accountHolderName, accountType } = payload;
      const cleanBank = (bankName || "").toString().trim();
      const cleanAcc = (accountNumber || "").toString().trim();
      const finalIfsc = (ifscCode || ifsc || "").toString().trim().toUpperCase();
      if (cleanBank.length < 3) {
        return NextResponse.json({ error: "Please enter a valid bank name (min 3 characters)." }, { status: 400 });
      }
      if (!/^\d{9,18}$/.test(cleanAcc)) {
        return NextResponse.json({ error: "Account number must be 9 to 18 digits." }, { status: 400 });
      }
      if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(finalIfsc)) {
        return NextResponse.json({ error: "Invalid Indian IFSC code format (e.g. HDFC0000060)." }, { status: 400 });
      }
      const newBank = await db.bankAccount.create({
        data: {
          userId: session.userId,
          bankName: cleanBank,
          accountNumber: cleanAcc,
          ifscCode: finalIfsc,
          ifsc: finalIfsc,
          accountHolderName: accountHolderName || session.fullName,
          accountType: accountType || "SAVINGS",
          isVerified: true,
          isPrimary: false,
        },
      });
      return NextResponse.json({ success: true, bankAccount: newBank });
    }

    if (action === "SUBMIT_KYC") {
      const { documentType, documentNumber, documentUrl } = payload;
      if (!documentType || !documentNumber) {
        return NextResponse.json({ error: "Document type and number are required" }, { status: 400 });
      }
      const kyc = await db.kycDocument.create({
        data: {
          userId: session.userId,
          documentType,
          documentNumber,
          documentUrl: documentUrl || "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=400&q=80",
          status: "APPROVED",
        },
      });
      await db.user.update({
        where: { id: session.userId },
        data: { kycStatus: "APPROVED" },
      });
      return NextResponse.json({ success: true, kyc });
    }

    if (action === "CREATE_TICKET") {
      const { subject, message, priority } = payload;
      const cleanSub = (subject || "").toString().trim();
      const cleanMsg = (message || "").toString().trim();
      if (cleanSub.length < 5) {
        return NextResponse.json({ error: "Subject must be at least 5 characters long." }, { status: 400 });
      }
      if (cleanMsg.length < 15) {
        return NextResponse.json({ error: "Description must be at least 15 characters long." }, { status: 400 });
      }
      const ticket = await db.supportTicket.create({
        data: {
          userId: session.userId,
          subject: cleanSub,
          message: cleanMsg,
          priority: priority || "MEDIUM",
          status: "OPEN",
        },
      });
      return NextResponse.json({ success: true, ticket });
    }

    if (action === "UPDATE_PROFILE") {
      const { fullName, phone } = payload;
      const updated = await db.user.update({
        where: { id: session.userId },
        data: {
          ...(fullName ? { fullName } : {}),
          ...(phone ? { phone } : {}),
        },
      });
      return NextResponse.json({ success: true, user: updated });
    }

    return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  } catch (err: unknown) {
    console.error("Profile hub action error:", err);
    return NextResponse.json({ error: "Action processing failed" }, { status: 500 });
  }
}
