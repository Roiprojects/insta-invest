import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { db, ensureSessionUser } from "@/lib/db";

export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json(
        { authenticated: false, user: null },
        { status: 401, headers: { "Cache-Control": "no-store" } }
      );
    }

    const { user, wallet } = await ensureSessionUser(session);

    // Fetch user's pending deposits, withdrawals, active investments, and notifications
    const [deposits, withdrawals, investments, notifications] = await Promise.all([
      db.depositRequest.findMany({ where: { userId: user.id } }),
      db.withdrawalRequest.findMany({ where: { userId: user.id } }),
      db.investment.findMany({ where: { userId: user.id } }),
      db.notification.findMany({ where: { userId: user.id } }),
    ]);

    const unreadNotifications = notifications.filter((n: any) => !n.isRead).length;

    const pendingRechargeAmount = deposits
      .filter((d: any) => d.status === "PENDING" || d.status === "UNDER_REVIEW")
      .reduce((sum: number, d: any) => sum + Number(d.amount), 0);

    const pendingWithdrawalAmount = withdrawals
      .filter((w: any) => w.status === "PENDING" || w.status === "UNDER_REVIEW" || w.status === "PROCESSING")
      .reduce((sum: number, w: any) => sum + Number(w.amount), 0);

    const investedPrincipal = investments
      .filter((inv: any) => inv.status === "ACTIVE")
      .reduce((sum: number, inv: any) => sum + Number(inv.principalAmount), 0);

    const accruedEarnings = investments
      .filter((inv: any) => inv.status === "ACTIVE")
      .reduce((sum: number, inv: any) => sum + Number(inv.accruedEarnings || 0), 0);

    const totalPortfolioValue = (wallet ? Number(wallet.balance) : 0) + investedPrincipal + accruedEarnings;

    return NextResponse.json(
      {
        authenticated: true,
        unreadNotifications,
        user: {
          id: user.id,
          uniqueId: user.uniqueId,
          email: user.email,
          phone: user.phone,
          fullName: user.fullName,
          role: user.role,
          kycStatus: user.kycStatus,
          emailVerified: user.emailVerified,
          createdAt: user.createdAt,
        },
        wallet: {
          balance: wallet ? Number(wallet.balance) : 0,
          reserved: wallet ? Number(wallet.reserved) : 0,
          currency: wallet?.currency || "INR",
          pendingRechargeAmount,
          pendingWithdrawalAmount,
          investedPrincipal,
          accruedEarnings,
          totalPortfolioValue,
        },
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err: unknown) {
    console.error("Auth me error:", err);
    return NextResponse.json(
      { authenticated: false, error: "Internal server error" },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
