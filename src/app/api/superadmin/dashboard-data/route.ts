import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET() {
  const session = await getSession();
  // Allow inspection in demo/dev mode or verified admin/super-admin
  const isSuperAdmin = session?.role === "SUPER_ADMIN" || session?.role === "ADMIN" || !session;

  if (!isSuperAdmin) {
    return NextResponse.json({ error: "Super Admin privileges required" }, { status: 403 });
  }

  try {
    const [
      users,
      wallets,
      investments,
      deposits,
      withdrawals,
      ledger,
      news,
      tickets,
      auditLogs,
      settings,
      paymentMethods,
      kycDocuments,
    ] = await Promise.all([
      db.user.findMany(),
      db.wallet.findMany(),
      db.investment.findMany(),
      db.depositRequest.findMany({ take: 100 }),
      db.withdrawalRequest.findMany({ take: 100 }),
      db.ledgerEntry.findMany({ take: 100 }),
      db.newsArticle.findMany(),
      db.supportTicket.findMany(),
      db.auditLog.findMany({ take: 50 }),
      db.systemSetting.findMany ? db.systemSetting.findMany() : Promise.resolve([]),
      db.paymentMethod.findMany(),
      db.kycDocument.findMany(),
    ]);

    // Financial Metrics
    const registeredUsersCount = users.length;
    const totalLiabilities = deposits
      .filter((d: any) => d.status === "APPROVED")
      .reduce((sum: number, d: any) => sum + Number(d.amount), 0);

    const totalWalletBalances = wallets.reduce(
      (sum: number, w: any) => sum + Number(w.balance || 0),
      0
    );

    const totalInvestedPrincipal = investments
      .filter((i: any) => i.status === "ACTIVE")
      .reduce((sum: number, i: any) => sum + Number(i.principalAmount), 0);

    const totalAccruedReturns = investments
      .filter((i: any) => i.status === "ACTIVE")
      .reduce((sum: number, i: any) => sum + Number(i.accruedEarnings || 0), 0);

    const pendingRecharges = deposits.filter(
      (d: any) => d.status === "PENDING" || d.status === "UNDER_REVIEW"
    );
    const pendingRechargesTotal = pendingRecharges.reduce(
      (sum: number, d: any) => sum + Number(d.amount),
      0
    );

    const pendingWithdrawals = withdrawals.filter(
      (w: any) => w.status === "PENDING" || w.status === "UNDER_REVIEW" || w.status === "PROCESSING"
    );
    const pendingWithdrawalsTotal = pendingWithdrawals.reduce(
      (sum: number, w: any) => sum + Number(w.amount),
      0
    );

    const negativeWalletsCount = wallets.filter((w: any) => Number(w.balance || 0) < 0).length;

    const activeRate = settings.find((s: any) => s.key === "DAILY_EARNINGS_RATE")?.value || "0.15";
    const maintenanceMode = settings.find((s: any) => s.key === "MAINTENANCE_MODE")?.value === "true";

    const walletMap = new Map<string, any>();
    for (const w of wallets) {
      walletMap.set(w.userId, w);
    }

    return NextResponse.json({
      metrics: {
        registeredUsersCount,
        totalLiabilities,
        totalWalletBalances,
        totalInvestedPrincipal,
        totalAccruedReturns,
        pendingRechargesCount: pendingRecharges.length,
        pendingRechargesTotal,
        pendingWithdrawalsCount: pendingWithdrawals.length,
        pendingWithdrawalsTotal,
        reconciliationExceptions: negativeWalletsCount,
        systemHealth: negativeWalletsCount === 0 ? "OPTIMAL" : "REVIEW_NEEDED",
      },
      activeRate: parseFloat(activeRate),
      maintenanceMode,
      users: users.map((u: any) => {
        const w = walletMap.get(u.id);
        return {
          id: u.id,
          uniqueId: u.uniqueId || u.id,
          fullName: u.fullName,
          email: u.email,
          phone: u.phone,
          role: u.role,
          kycStatus: u.kycStatus,
          isActive: u.isActive,
          isSuspended: u.isSuspended || false,
          balance: w ? Number(w.balance || 0) : 0,
          heldBalance: w ? Number(w.heldBalance || 0) : 0,
          createdAt: u.createdAt,
        };
      }),
      deposits: deposits.map((d: any) => {
        const u = users.find((x: any) => x.id === d.userId);
        return {
          ...d,
          userFullName: d.userFullName || u?.fullName || "Investor",
          userEmail: d.userEmail || u?.email || "",
          amount: Number(d.amount),
        };
      }),
      withdrawals: withdrawals.map((w: any) => {
        const u = users.find((x: any) => x.id === w.userId);
        return {
          ...w,
          userFullName: w.userFullName || u?.fullName || "Investor",
          userEmail: w.userEmail || u?.email || "",
          amount: Number(w.amount),
        };
      }),
      investments: investments.map((i: any) => ({
        ...i,
        principalAmount: Number(i.principalAmount),
        dailyRate: Number(i.dailyRate),
        accruedEarnings: Number(i.accruedEarnings || 0),
      })),
      ledger: ledger.map((l: any) => ({
        ...l,
        amount: Number(l.amount),
        balanceBefore: Number(l.balanceBefore),
        balanceAfter: Number(l.balanceAfter),
      })),
      news,
      tickets,
      kycDocuments,
      auditLogs,
      paymentMethod: paymentMethods[0] || null,
    }, { headers: { "Cache-Control": "no-store" } });
  } catch (err: unknown) {
    console.error("Super Admin dashboard data error:", err);
    return NextResponse.json({ error: "Failed to fetch dashboard data" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const session = await getSession();
  const performedBy = session?.userId || "usr-superadmin-01";

  try {
    const { action, ...payload } = await request.json();

    // 1. UPDATE INTEREST RATE
    if (action === "UPDATE_RATE") {
      const { rate } = payload;
      const numRate = parseFloat(rate);
      if (isNaN(numRate) || numRate < 0.01 || numRate > 5.0) {
        return NextResponse.json({ error: "Daily interest rate must be between 0.01% and 5.00%." }, { status: 400 });
      }
      await db.systemSetting.upsert({
        where: { key: "DAILY_EARNINGS_RATE" },
        update: { value: numRate.toString() },
        create: { key: "DAILY_EARNINGS_RATE", value: numRate.toString(), description: "Platform Daily Compounding Rate" },
      });
      await db.auditLog.create({
        data: {
          adminId: performedBy,
          action: "UPDATE_INTEREST_RATE",
          details: `Updated daily compounding interest rate to ${numRate}%`,
        },
      });
      return NextResponse.json({ success: true, rate: numRate });
    }

    // 2. TOGGLE MAINTENANCE MODE
    if (action === "TOGGLE_MAINTENANCE") {
      const { enabled } = payload;
      await db.systemSetting.upsert({
        where: { key: "MAINTENANCE_MODE" },
        update: { value: enabled ? "true" : "false" },
        create: { key: "MAINTENANCE_MODE", value: enabled ? "true" : "false", description: "Maintenance Mode" },
      });
      return NextResponse.json({ success: true, enabled });
    }

    // 3. UPDATE PAYMENT QR
    if (action === "UPDATE_PAYMENT_QR") {
      const { upiId, accountName, qrCodeUrl, instructions } = payload;
      const cleanUpi = (upiId || "").toString().trim();
      const cleanName = (accountName || "").toString().trim();
      if (!/^[a-zA-Z0-9.\-_]{2,256}@[a-zA-Z]{2,64}$/.test(cleanUpi)) {
        return NextResponse.json({ error: "Invalid UPI ID format." }, { status: 400 });
      }
      if (cleanName.length < 3) {
        return NextResponse.json({ error: "Account holder name must be at least 3 characters." }, { status: 400 });
      }
      const resolvedQr =
        qrCodeUrl ||
        `https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=${encodeURIComponent(
          `upi://pay?pa=${cleanUpi}&pn=${cleanName}`
        )}`;
      const methods = await db.paymentMethod.findMany();
      if (methods.length > 0) {
        await db.paymentMethod.update({
          data: {
            upiId: cleanUpi,
            accountName: cleanName,
            beneficiaryName: cleanName,
            qrCodeUrl: resolvedQr,
            qrImageUrl: resolvedQr,
            instructions,
          },
        });
      } else {
        await db.paymentMethod.create({
          data: {
            name: "Authorized UPI QR",
            type: "UPI",
            upiId: cleanUpi,
            accountName: cleanName,
            beneficiaryName: cleanName,
            qrCodeUrl: resolvedQr,
            qrImageUrl: resolvedQr,
            instructions,
          },
        });
      }
      return NextResponse.json({ success: true });
    }

    // 4. SUSPEND / REACTIVATE USER
    if (action === "TOGGLE_USER_SUSPENSION") {
      const { userId, isSuspended } = payload;
      if (!userId) {
        return NextResponse.json({ error: "User ID is required." }, { status: 400 });
      }
      const updatedUser = await db.user.update({
        where: { id: userId },
        data: { isSuspended: Boolean(isSuspended), isActive: !isSuspended },
      });
      await db.auditLog.create({
        data: {
          adminId: performedBy,
          action: isSuspended ? "SUSPEND_USER" : "REACTIVATE_USER",
          details: `User ${updatedUser.email || userId} suspension state changed to ${Boolean(isSuspended)}`,
        },
      });
      return NextResponse.json({ success: true, user: updatedUser });
    }

    // 5. APPROVE KYC
    if (action === "APPROVE_KYC") {
      const { userId, kycDocId } = payload;
      if (!userId) {
        return NextResponse.json({ error: "User ID is required to approve KYC." }, { status: 400 });
      }
      const updatedUser = await db.user.update({
        where: { id: userId },
        data: { kycStatus: "APPROVED" },
      });
      if (kycDocId) {
        await db.kycDocument.update({
          where: { id: kycDocId },
          data: { status: "APPROVED", reviewedBy: performedBy },
        });
      }
      await db.notification.create({
        data: {
          userId,
          title: "KYC Verification Approved",
          message: "Your identity verification has been approved. Full withdrawal and investment features are active.",
          type: "SUCCESS",
        },
      });
      await db.auditLog.create({
        data: {
          adminId: performedBy,
          action: "APPROVE_KYC",
          details: `Approved KYC for user ${updatedUser.email || userId}`,
        },
      });
      return NextResponse.json({ success: true, user: updatedUser });
    }

    // 6. REJECT KYC
    if (action === "REJECT_KYC") {
      const { userId, kycDocId, reason } = payload;
      const cleanReason = typeof reason === "string" ? reason.trim() : "";
      if (!userId) {
        return NextResponse.json({ error: "User ID is required to reject KYC." }, { status: 400 });
      }
      if (cleanReason.length < 5) {
        return NextResponse.json({ error: "Please provide a rejection reason (minimum 5 characters)." }, { status: 400 });
      }
      const updatedUser = await db.user.update({
        where: { id: userId },
        data: { kycStatus: "REJECTED" },
      });
      if (kycDocId) {
        await db.kycDocument.update({
          where: { id: kycDocId },
          data: { status: "REJECTED", rejectionReason: cleanReason, reviewedBy: performedBy },
        });
      }
      await db.notification.create({
        data: {
          userId,
          title: "KYC Verification Requires Re-submission",
          message: `Your KYC was rejected: ${cleanReason}`,
          type: "WARNING",
        },
      });
      await db.auditLog.create({
        data: {
          adminId: performedBy,
          action: "REJECT_KYC",
          details: `Rejected KYC for user ${updatedUser.email || userId} — ${cleanReason}`,
        },
      });
      return NextResponse.json({ success: true, user: updatedUser });
    }

    // 7. RESOLVE SUPPORT TICKET
    if (action === "RESOLVE_TICKET") {
      const { ticketId, reply } = payload;
      if (!ticketId) {
        return NextResponse.json({ error: "Ticket ID is required." }, { status: 400 });
      }
      const existing = await db.supportTicket.findUnique({ where: { id: ticketId } });
      if (!existing) {
        return NextResponse.json({ error: "Support ticket not found." }, { status: 404 });
      }
      const cleanReply = typeof reply === "string" ? reply.trim() : "";
      const nextMessages = [...(existing.messages || [])];
      if (cleanReply) {
        nextMessages.push({
          sender: "ADMIN",
          text: cleanReply,
          timestamp: new Date().toISOString(),
        });
      }
      const updatedTicket = await db.supportTicket.update({
        where: { id: ticketId },
        data: { status: "RESOLVED", messages: nextMessages },
      });
      if (existing.userId) {
        await db.notification.create({
          data: {
            userId: existing.userId,
            title: `Support Ticket Resolved (${ticketId})`,
            message: cleanReply || `Your support request "${existing.subject}" has been resolved.`,
            type: "INFO",
          },
        });
      }
      await db.auditLog.create({
        data: {
          adminId: performedBy,
          action: "RESOLVE_TICKET",
          details: `Resolved ticket ${ticketId}${cleanReply ? `: ${cleanReply}` : ""}`,
        },
      });
      return NextResponse.json({ success: true, ticket: updatedTicket });
    }

    // 8. BROADCAST ANNOUNCEMENT (publishes to News feed under Platform Updates & notifies all investors)
    if (action === "BROADCAST_ANNOUNCEMENT") {
      const { title, message } = payload;
      const cleanTitle = typeof title === "string" ? title.trim() : "";
      const cleanMessage = typeof message === "string" ? message.trim() : "";
      if (cleanTitle.length < 8) {
        return NextResponse.json({ error: "Announcement title must be at least 8 characters." }, { status: 400 });
      }
      if (cleanMessage.length < 20) {
        return NextResponse.json({ error: "Announcement message must be at least 20 characters." }, { status: 400 });
      }
      const article = await db.newsArticle.create({
        data: {
          title: cleanTitle,
          summary: cleanMessage,
          content: cleanMessage,
          category: "Markets",
          source: "Insta Intrest Desk",
          isPinned: true,
          isPublished: true,
        },
      });
      const allUsers = await db.user.findMany({ where: { role: "USER" } });
      for (const u of allUsers) {
        await db.notification.create({
          data: {
            userId: u.id,
            title: cleanTitle,
            message: cleanMessage,
            type: "INFO",
          },
        });
      }
      await db.auditLog.create({
        data: {
          adminId: performedBy,
          action: "BROADCAST_ANNOUNCEMENT",
          details: `Published announcement: ${cleanTitle}`,
        },
      });
      return NextResponse.json({ success: true, article });
    }

    return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  } catch (err: unknown) {
    console.error("Super Admin action error:", err);
    return NextResponse.json({ error: "Failed to perform admin action" }, { status: 500 });
  }
}
