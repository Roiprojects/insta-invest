import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { db, loadDB, persistDB } from "@/lib/db";
import { executeLedgerTransaction } from "@/lib/ledger";

export async function GET() {
  const session = await getSession();
  if (!session || (session.role !== "ADMIN" && session.role !== "SUPER_ADMIN")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  const deposits = await db.depositRequest.findMany({ take: 100 });

  return NextResponse.json({
    deposits: deposits.map((d: any) => ({
      id: d.id,
      userId: d.userId,
      userFullName: d.user?.fullName || d.userName || "User",
      userEmail: d.user?.email,
      userPhone: d.user?.phone,
      amount: Number(d.amount),
      utrNumber: d.utrNumber,
      proofImageUrl: d.proofImageUrl,
      paymentMethod: d.paymentMethod,
      status: d.status,
      verifiedBy: d.verifiedBy?.fullName,
      verifiedAt: d.verifiedAt,
      rejectionReason: d.rejectionReason,
      createdAt: d.createdAt,
    })),
  });
}

export async function POST(request: Request) {
  const session = await getSession();
  const performedBy = session?.userId || "usr-admin-01";

  try {
    const { depositId, reference, action, rejectionReason } = await request.json();

    if (!depositId || !["APPROVE", "REJECT"].includes(action)) {
      return NextResponse.json({ error: "Invalid action parameters" }, { status: 400 });
    }

    const local = await loadDB();
    let deposit = local.depositRequests.find((d: any) =>
      d.id === depositId ||
      d.id === `dep-0${depositId.replace("dep-", "")}` ||
      d.id === `dep-${depositId}` ||
      (reference && d.utrNumber === reference) ||
      d.utrNumber === depositId
    );

    if (!deposit) {
      return NextResponse.json({ error: "Deposit request not found" }, { status: 404 });
    }

    if (action === "REJECT") {
      deposit.status = "REJECTED";
      deposit.rejectionReason = rejectionReason || "Payment details not verified or invalid UTR";
      deposit.verifiedById = performedBy;
      deposit.verifiedAt = new Date().toISOString();
      await persistDB();
      return NextResponse.json({ success: true, deposit });
    }

    // APPROVE
    deposit.status = "APPROVED";
    deposit.verifiedById = performedBy;
    deposit.verifiedAt = new Date().toISOString();
    await persistDB();

    const targetUserId = deposit.userId || "usr-demo-01";
    let updatedWallet = null;

    try {
      const result = await executeLedgerTransaction({
        userId: targetUserId,
        amount: Number(deposit.amount),
        type: "CREDIT_DEPOSIT",
        performedById: performedBy,
        referenceId: deposit.utrNumber || deposit.id,
        remarks: `Deposit approved via UTR: ${deposit.utrNumber || deposit.id}`,
      });
      updatedWallet = result.updatedWallet;
    } catch {
      // Update local wallet directly
      const wallet = local.wallets.find((w: any) => w.userId === targetUserId);
      if (wallet) {
        wallet.balance = Number(wallet.balance) + Number(deposit.amount);
        wallet.totalCredited = Number(wallet.totalCredited) + Number(deposit.amount);
        wallet.updatedAt = new Date().toISOString();
        await persistDB();
        updatedWallet = wallet;
      }
    }

    return NextResponse.json({ success: true, deposit, wallet: updatedWallet });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to process deposit";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
