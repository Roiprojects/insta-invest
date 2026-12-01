import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET() {
  const session = await getSession();
  if (!session || session.role !== "SUPER_ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  const settings = await db.systemSetting.findMany();
  const settingsMap: Record<string, string> = {};
  settings.forEach((s: any) => {
    settingsMap[s.key] = s.value;
  });

  const totalUsers = await db.user.count({ where: { role: "USER" } });
  const totalBalance = await db.wallet.aggregate({ _sum: { balance: true } });
  const totalCredited = await db.wallet.aggregate({ _sum: { totalCredited: true } });
  const totalEarnings = await db.wallet.aggregate({ _sum: { totalEarnings: true } });
  const totalWithdrawn = await db.wallet.aggregate({ _sum: { totalWithdrawn: true } });

  return NextResponse.json({
    settings: settingsMap,
    metrics: {
      totalUsers,
      totalBalance: Number(totalBalance._sum.balance || 0),
      totalCredited: Number(totalCredited._sum.totalCredited || 0),
      totalEarnings: Number(totalEarnings._sum.totalEarnings || 0),
      totalWithdrawn: Number(totalWithdrawn._sum.totalWithdrawn || 0),
    },
  });
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session || session.role !== "SUPER_ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  try {
    const { key, value } = await request.json();

    if (!key || value === undefined) {
      return NextResponse.json({ error: "Key and value are required" }, { status: 400 });
    }

    const updated = await db.systemSetting.upsert({
      where: { key },
      update: {
        value: typeof value === "string" ? value : JSON.stringify(value),
      },
      create: {
        key,
        value: typeof value === "string" ? value : JSON.stringify(value),
      },
    });

    await db.auditLog.create({
      data: {
        actorId: session.userId,
        action: "UPDATE_SYSTEM_SETTING",
        targetEntity: "system_settings",
        targetId: key,
        metadata: JSON.stringify({ key, value }),
      },
    });

    return NextResponse.json({ success: true, setting: updated });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to update setting";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
