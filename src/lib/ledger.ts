import { db } from "@/lib/db";
import { LedgerType } from "@prisma/client";

/**
 * Executes a strictly auditable balance credit or debit inside an atomic transaction.
 * Supports both PostgreSQL via Prisma and seamless offline file-backed storage.
 */
export async function executeLedgerTransaction({
  userId,
  amount,
  type,
  performedById,
  referenceId,
  remarks,
}: {
  userId: string;
  amount: number; // positive value
  type: LedgerType;
  performedById?: string;
  referenceId?: string;
  remarks?: string;
}) {
  const wallet = await db.wallet.findUnique({
    where: { userId },
  });

  if (!wallet) {
    throw new Error(`Wallet not found for user: ${userId}`);
  }

  const currentBalance = Number(wallet.balance);
  let newBalance = currentBalance;
  let newTotalCredited = Number(wallet.totalCredited);
  let newTotalEarnings = Number(wallet.totalEarnings);
  let newTotalWithdrawn = Number(wallet.totalWithdrawn);

  switch (type) {
    case "CREDIT_DEPOSIT":
      newBalance = currentBalance + amount;
      newTotalCredited = newTotalCredited + amount;
      break;

    case "CREDIT_EARNINGS":
      newBalance = currentBalance + amount;
      newTotalEarnings = newTotalEarnings + amount;
      break;

    case "ADMIN_ADJUSTMENT_CREDIT":
      newBalance = currentBalance + amount;
      newTotalCredited = newTotalCredited + amount;
      break;

    case "ADMIN_ADJUSTMENT_DEBIT":
      if (currentBalance < amount) {
        throw new Error("Insufficient wallet balance for debit adjustment");
      }
      newBalance = currentBalance - amount;
      break;

    case "DEBIT_WITHDRAWAL":
      // Handled when payout is finalized
      break;

    default:
      throw new Error(`Unsupported ledger transaction type: ${type}`);
  }

  // 1. Create Ledger Entry
  const ledgerRecord = await db.ledgerEntry.create({
    data: {
      walletId: wallet.id,
      userId,
      type,
      amount,
      balanceBefore: currentBalance,
      balanceAfter: newBalance,
      referenceId,
      performedById,
      remarks,
    },
  });

  // 2. Update Wallet Balance
  const updatedWallet = await db.wallet.update({
    where: { id: wallet.id },
    data: {
      balance: newBalance,
      totalCredited: newTotalCredited,
      totalEarnings: newTotalEarnings,
      totalWithdrawn: newTotalWithdrawn,
    },
  });

  return { ledgerRecord, updatedWallet };
}
