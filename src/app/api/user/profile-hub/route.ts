import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { db, ensureSessionUser } from "@/lib/db";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { user, wallet } = await ensureSessionUser(session);

    const [kycDocs, bankAccounts, investments, deposits, withdrawals, ledger, notifications, tickets] =
      await Promise.all([
        db.kycDocument.findMany({ where: { userId: user.id } }),
        db.bankAccount.findMany({ where: { userId: user.id } }),
        db.investment.findMany({ where: { userId: user.id } }),
        db.depositRequest.findMany({ where: { userId: user.id } }),
        db.withdrawalRequest.findMany({ where: { userId: user.id } }),
        db.ledgerEntry.findMany({ where: { userId: user.id } }),
        db.notification.findMany({ where: { userId: user.id } }),
        db.supportTicket.findMany({ where: { userId: user.id } }),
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
    await ensureSessionUser(session);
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
      const { documentType, documentNumber, fullName, documentUrl } = payload;
      const cleanType = (documentType || "").toString().trim().toUpperCase();
      const cleanNumber = (documentNumber || "").toString().trim().toUpperCase().replace(/\s+/g, "");
      const cleanName = (fullName || "").toString().trim();

      const allowedTypes = ["PAN", "AADHAAR", "PASSPORT", "DRIVING_LICENSE"];
      if (!allowedTypes.includes(cleanType)) {
        return NextResponse.json(
          { error: "Please select a valid document type (PAN, Aadhaar, Passport, or Driving License)." },
          { status: 400 }
        );
      }

      if (cleanName && cleanName.length < 3) {
        return NextResponse.json(
          { error: "Full name on ID must be at least 3 characters." },
          { status: 400 }
        );
      }

      if (cleanType === "PAN" && !/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(cleanNumber)) {
        return NextResponse.json(
          { error: "Invalid PAN format. Must be 10 characters (e.g. ABCDE1234F)." },
          { status: 400 }
        );
      }
      if (cleanType === "AADHAAR" && !/^\d{12}$/.test(cleanNumber)) {
        return NextResponse.json(
          { error: "Invalid Aadhaar number. Must be exactly 12 digits." },
          { status: 400 }
        );
      }
      if (cleanType === "PASSPORT" && !/^[A-Z][0-9]{7}$/.test(cleanNumber)) {
        return NextResponse.json(
          { error: "Invalid Indian Passport number (1 letter + 7 digits, e.g. Z1234567)." },
          { status: 400 }
        );
      }
      if (cleanType === "DRIVING_LICENSE" && !/^[A-Z0-9-]{10,20}$/.test(cleanNumber)) {
        return NextResponse.json(
          { error: "Invalid Driving License number (10–20 alphanumeric characters)." },
          { status: 400 }
        );
      }

      const cleanDocUrl = typeof documentUrl === "string" ? documentUrl.trim() : "";
      const isValidImg =
        /^data:image\/(png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/.test(cleanDocUrl) ||
        /^https:\/\/.+/.test(cleanDocUrl);
      if (!cleanDocUrl || !isValidImg) {
        return NextResponse.json(
          { error: "Please upload a clear photo of your ID document (PNG, JPG, or WEBP)." },
          { status: 400 }
        );
      }

      const kyc = await db.kycDocument.create({
        data: {
          userId: session.userId,
          documentType: cleanType,
          documentNumber: cleanNumber,
          fullName: cleanName || session.fullName,
          documentUrl: cleanDocUrl,
          status: "UNDER_REVIEW",
        },
      });
      await db.user.update({
        where: { id: session.userId },
        data: {
          kycStatus: "UNDER_REVIEW",
          ...(cleanName ? { fullName: cleanName } : {}),
        },
      });
      await db.notification.create({
        data: {
          userId: session.userId,
          title: "KYC Documents Submitted",
          message: `Your ${cleanType} (${cleanNumber}) has been submitted for verification.`,
          type: "INFO",
        },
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
