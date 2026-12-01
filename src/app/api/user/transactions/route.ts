import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const typeFilter = searchParams.get("type");

  const entries = await db.ledgerEntry.findMany({
    where: {
      userId: session.userId,
      ...(typeFilter ? { type: typeFilter } : {}),
    },
    take: 100,
  });

  return NextResponse.json({
    transactions: entries.map((e: any) => ({
      id: e.id,
      type: e.type,
      amount: Number(e.amount),
      balanceBefore: Number(e.balanceBefore),
      balanceAfter: Number(e.balanceAfter),
      referenceId: e.referenceId,
      remarks: e.remarks,
      createdAt: e.createdAt,
    })),
  });
}
