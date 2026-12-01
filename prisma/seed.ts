import { PrismaClient, Role, RequestStatus, LedgerType } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database...");

  const passwordHash = await bcrypt.hash("Password@123", 12);

  // 1. Create Super Admin
  const superAdmin = await prisma.user.upsert({
    where: { email: "superadmin@instainvest.com" },
    update: {},
    create: {
      email: "superadmin@instainvest.com",
      phone: "+919999900001",
      fullName: "Super Admin",
      passwordHash,
      role: Role.SUPER_ADMIN,
      kycStatus: RequestStatus.APPROVED,
    },
  });

  // 2. Create Admin
  const admin = await prisma.user.upsert({
    where: { email: "admin@instainvest.com" },
    update: {},
    create: {
      email: "admin@instainvest.com",
      phone: "+919999900002",
      fullName: "Operations Admin",
      passwordHash,
      role: Role.ADMIN,
      kycStatus: RequestStatus.APPROVED,
    },
  });

  // 3. Create Demo User
  const demoUser = await prisma.user.upsert({
    where: { email: "user@instainvest.com" },
    update: {},
    create: {
      email: "user@instainvest.com",
      phone: "+919876543210",
      fullName: "Demo Investor",
      passwordHash,
      role: Role.USER,
      kycStatus: RequestStatus.APPROVED,
    },
  });

  // Create or update Wallet for demo user
  const userWallet = await prisma.wallet.upsert({
    where: { userId: demoUser.id },
    update: {},
    create: {
      userId: demoUser.id,
      balance: 10000.0,
      heldBalance: 0.0,
      totalCredited: 10000.0,
      totalEarnings: 150.0,
      totalWithdrawn: 0.0,
    },
  });

  // Create initial ledger entry for the demo user
  const existingLedger = await prisma.ledgerEntry.findFirst({
    where: { userId: demoUser.id },
  });

  if (!existingLedger) {
    await prisma.ledgerEntry.create({
      data: {
        walletId: userWallet.id,
        userId: demoUser.id,
        type: LedgerType.CREDIT_DEPOSIT,
        amount: 10000.0,
        balanceBefore: 0.0,
        balanceAfter: 10000.0,
        performedById: admin.id,
        remarks: "Initial welcome deposit confirmation",
      },
    });
  }

  // 4. Default System Settings
  const settings = [
    {
      key: "DAILY_EARNINGS_RATE",
      value: "0.15",
      description: "Default daily earnings percentage rate (e.g. 0.15%)",
    },
    {
      key: "EARNINGS_ENGINE_ACTIVE",
      value: "true",
      description: "Global toggle to activate/halt daily earnings calculations",
    },
    {
      key: "MIN_DEPOSIT_AMOUNT",
      value: "500",
      description: "Minimum deposit allowed per transaction",
    },
    {
      key: "MAX_DEPOSIT_AMOUNT",
      value: "500000",
      description: "Maximum deposit allowed per transaction",
    },
    {
      key: "MIN_WITHDRAWAL_AMOUNT",
      value: "200",
      description: "Minimum withdrawal limit",
    },
    {
      key: "MAX_WITHDRAWAL_AMOUNT",
      value: "100000",
      description: "Maximum withdrawal limit per transaction",
    },
    {
      key: "COMPANY_UPI_ID",
      value: "instainvest@upi",
      description: "Official UPI ID shown on Add Money page",
    },
    {
      key: "COMPANY_BANK_DETAILS",
      value: JSON.stringify({
        bankName: "HDFC Bank",
        accountNumber: "50200098765432",
        ifsc: "HDFC0001234",
        accountHolder: "Insta Invest Pvt Ltd",
        branch: "Financial District",
      }),
      description: "Official Bank Account details for manual NEFT/RTGS deposits",
    },
  ];

  for (const s of settings) {
    await prisma.systemSetting.upsert({
      where: { key: s.key },
      update: { value: s.value, description: s.description },
      create: { key: s.key, value: s.value, description: s.description },
    });
  }

  console.log("Seeding completed successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
