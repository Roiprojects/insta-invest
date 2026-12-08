import fs from "fs";
import os from "os";
import path from "path";
import bcrypt from "bcryptjs";
import { put, list, del } from "@vercel/blob";
import { prisma } from "./prisma";
import { LedgerType, RequestStatus, Role } from "@prisma/client";

const DATA_DIR = process.env.VERCEL
  ? path.join(os.tmpdir(), "instaintrest-data")
  : path.join(process.cwd(), ".data");
const DB_FILE = path.join(DATA_DIR, "db.json");
const BLOB_PREFIX = "instaintrest/state-";

let lastCloudFetchAt = 0;
let inflightLoad: Promise<MockDB> | null = null;

export interface MockDB {
  users: any[];
  emailOtps: any[];
  wallets: any[];
  investments: any[];
  investmentAccruals: any[];
  interestRates: any[];
  ledgerEntries: any[];
  depositRequests: any[];
  withdrawalRequests: any[];
  bankAccounts: any[];
  kycDocuments: any[];
  newsArticles: any[];
  supportTickets: any[];
  notifications: any[];
  paymentMethods: any[];
  dailyEarningsLogs: any[];
  systemSettings: any[];
  auditLogs: any[];
  reconciliationExceptions: any[];
}

let memoryDB: MockDB | null = null;
let usePrisma: boolean | null = null;

function getInitialData(): MockDB {
  const hash = bcrypt.hashSync("Password@123", 10);
  const now = new Date().toISOString();

  const superAdminId = "usr-superadmin-01";
  const adminId = "usr-admin-01";

  return {
    users: [
      {
        id: superAdminId,
        uniqueId: "II-0001",
        email: "superadmin@instaintrest.com",
        phone: "+919999900001",
        fullName: "Super Admin",
        passwordHash: hash,
        role: "SUPER_ADMIN" as Role,
        isActive: true,
        isSuspended: false,
        emailVerified: true,
        kycStatus: "APPROVED" as RequestStatus,
        createdAt: "2025-01-01T00:00:00.000Z",
        updatedAt: now,
      },
      {
        id: adminId,
        uniqueId: "II-0002",
        email: "admin@instaintrest.com",
        phone: "+919999900002",
        fullName: "Operations Admin",
        passwordHash: hash,
        role: "ADMIN" as Role,
        isActive: true,
        isSuspended: false,
        emailVerified: true,
        kycStatus: "APPROVED" as RequestStatus,
        createdAt: "2025-01-01T00:00:00.000Z",
        updatedAt: now,
      },
    ],
    emailOtps: [],
    wallets: [],
    investments: [],
    investmentAccruals: [],
    interestRates: [
      {
        id: "ir-01",
        rate: 0.15,
        effectiveDate: "2025-01-01T00:00:00.000Z",
        reason: "Default platform daily compounding rate",
        updatedBy: "Super Admin",
        createdAt: "2025-01-01T00:00:00.000Z",
      },
    ],
    ledgerEntries: [],
    depositRequests: [],
    withdrawalRequests: [],
    bankAccounts: [],
    kycDocuments: [],
    newsArticles: [],
    supportTickets: [],
    notifications: [],
    paymentMethods: [
      {
        id: "pm-01",
        name: "Authorized UPI QR",
        type: "UPI",
        upiId: "instaintrest@okhdfcbank",
        accountName: "Insta Intrest Private Limited",
        beneficiaryName: "Insta Intrest Private Limited",
        qrCodeUrl: "https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=upi://pay?pa=instaintrest@okhdfcbank&pn=InstaIntrest",
        qrImageUrl: "https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=upi://pay?pa=instaintrest@okhdfcbank&pn=InstaIntrest",
        instructions: "Scan using any UPI app (GPay, PhonePe, Paytm, BHIM) and enter the exact 12-digit UTR transaction reference number.",
        minAmount: 500.0,
        maxAmount: 500000.0,
        isActive: true,
        createdAt: "2025-01-01T00:00:00.000Z",
        updatedAt: now,
      },
    ],
    dailyEarningsLogs: [],
    systemSettings: [
      {
        key: "DAILY_EARNINGS_RATE",
        value: "0.15",
        description: "Configured daily earnings interest rate (%)",
      },
      {
        key: "EARNINGS_ENGINE_ACTIVE",
        value: "true",
        description: "Global toggle for daily returns compounding",
      },
      {
        key: "MIN_RECHARGE_AMOUNT",
        value: "500",
        description: "Minimum wallet recharge limit",
      },
      {
        key: "MAX_RECHARGE_AMOUNT",
        value: "500000",
        description: "Maximum wallet recharge limit",
      },
      {
        key: "MIN_WITHDRAWAL_AMOUNT",
        value: "500",
        description: "Minimum withdrawal limit",
      },
      {
        key: "MAX_WITHDRAWAL_AMOUNT",
        value: "100000",
        description: "Maximum withdrawal limit",
      },
      {
        key: "MAINTENANCE_MODE",
        value: "false",
        description: "Platform maintenance toggle",
      },
      {
        key: "COMPANY_UPI_ID",
        value: "instaintrest@okhdfcbank",
        description: "Official UPI ID shown on Recharge screen",
      },
    ],
    auditLogs: [],
    reconciliationExceptions: [],
  };
}

function normalizeDB(parsed: MockDB): MockDB {
  if (!parsed.users) parsed.users = [];
  if (!parsed.emailOtps) parsed.emailOtps = [];
  if (!parsed.wallets) parsed.wallets = [];
  if (!parsed.investments) parsed.investments = [];
  if (!parsed.investmentAccruals) parsed.investmentAccruals = [];
  if (!parsed.interestRates) parsed.interestRates = [];
  if (!parsed.ledgerEntries) parsed.ledgerEntries = [];
  if (!parsed.depositRequests) parsed.depositRequests = [];
  if (!parsed.withdrawalRequests) parsed.withdrawalRequests = [];
  if (!parsed.bankAccounts) parsed.bankAccounts = [];
  if (!parsed.kycDocuments) parsed.kycDocuments = [];
  if (!parsed.newsArticles) parsed.newsArticles = [];
  if (!parsed.supportTickets) parsed.supportTickets = [];
  if (!parsed.notifications) parsed.notifications = [];
  if (!parsed.paymentMethods) parsed.paymentMethods = [];
  if (!parsed.dailyEarningsLogs) parsed.dailyEarningsLogs = [];
  if (!parsed.systemSettings) parsed.systemSettings = [];
  if (!parsed.auditLogs) parsed.auditLogs = [];
  if (!parsed.reconciliationExceptions) parsed.reconciliationExceptions = [];

  const initial = getInitialData();
  for (const initUser of initial.users) {
    const existingById = parsed.users.find((u) => u.id === initUser.id);
    const existingByEmail = parsed.users.find(
      (u) => u.email?.toLowerCase() === initUser.email.toLowerCase()
    );
    if (!existingById && !existingByEmail) {
      parsed.users.push(initUser);
    }
  }
  if (parsed.paymentMethods.length === 0) {
    parsed.paymentMethods = initial.paymentMethods;
  }
  if (parsed.systemSettings.length === 0) {
    parsed.systemSettings = initial.systemSettings;
  }
  return parsed;
}

export function loadLocalDB(): MockDB {
  if (memoryDB) return memoryDB;

  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (fs.existsSync(DB_FILE)) {
      const content = fs.readFileSync(DB_FILE, "utf-8");
      memoryDB = normalizeDB(JSON.parse(content));
      return memoryDB;
    }
  } catch (e) {
    console.warn("Failed to read local db file, re-seeding Insta Intrest defaults", e);
  }

  memoryDB = getInitialData();
  saveLocalDB();
  return memoryDB;
}

export function saveLocalDB() {
  if (!memoryDB) return;
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(DB_FILE, JSON.stringify(memoryDB, null, 2), "utf-8");
  } catch (e) {
    console.error("Failed to write to local db file", e);
  }
}

export async function loadDB(): Promise<MockDB> {
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return loadLocalDB();
  }

  // Coalesce parallel calls inside a single request (e.g. Promise.all) within 250ms
  if (memoryDB && Date.now() - lastCloudFetchAt < 250) {
    return memoryDB;
  }

  if (inflightLoad) {
    return inflightLoad;
  }

  inflightLoad = (async () => {
    try {
      const res = await list({ prefix: BLOB_PREFIX });
      const sorted = [...res.blobs].sort(
        (a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime()
      );
      const latest = sorted[0];

      if (latest) {
        const resp = await fetch(latest.url, { cache: "no-store" });
        if (resp.ok) {
          const parsed = (await resp.json()) as MockDB;
          memoryDB = normalizeDB(parsed);
          lastCloudFetchAt = Date.now();
          return memoryDB;
        }
      }

      // First-time cloud seed
      memoryDB = getInitialData();
      await persistDB();
      return memoryDB;
    } catch (e) {
      console.error("Vercel Blob loadDB fallback to local:", e);
      return loadLocalDB();
    } finally {
      inflightLoad = null;
    }
  })();

  return inflightLoad;
}

export async function persistDB(): Promise<void> {
  if (!memoryDB) return;
  saveLocalDB();

  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return;
  }

  try {
    const key = `${BLOB_PREFIX}${Date.now()}.json`;
    await put(key, JSON.stringify(memoryDB), {
      access: "public",
      addRandomSuffix: true,
      contentType: "application/json",
    });
    lastCloudFetchAt = Date.now();

    // Prune older snapshots in the background (keep newest 2 so in-flight readers stay safe)
    list({ prefix: BLOB_PREFIX })
      .then((res) => {
        const sorted = [...res.blobs].sort(
          (a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime()
        );
        const stale = sorted.slice(2).map((b) => b.url);
        if (stale.length > 0) {
          return del(stale);
        }
      })
      .catch(() => {});
  } catch (e) {
    console.error("Failed to persist DB to Vercel Blob:", e);
  }
}

async function isPostgresAvailable(): Promise<boolean> {
  if (usePrisma !== null) return usePrisma;
  try {
    await prisma.$queryRaw`SELECT 1`;
    usePrisma = true;
    return true;
  } catch {
    usePrisma = false;
    return false;
  }
}

export async function ensureSessionUser(session: {
  userId: string;
  email?: string | null;
  phone?: string | null;
  role: string;
  fullName: string;
}) {
  const local = await loadDB();
  let user = local.users.find((u) => u.id === session.userId);
  let changed = false;

  if (!user && session.email) {
    user = local.users.find(
      (u) => u.email?.toLowerCase() === session.email?.toLowerCase()
    );
  }

  if (!user) {
    const num = Math.floor(1000 + Math.random() * 9000);
    user = {
      id: session.userId,
      uniqueId: `II-${num}`,
      email: session.email || "",
      phone: session.phone || null,
      fullName: session.fullName || "Investor",
      role: session.role || "USER",
      isActive: true,
      isSuspended: false,
      emailVerified: true,
      kycStatus: "PENDING",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    local.users.push(user);
    changed = true;
  }

  let wallet = local.wallets.find((w) => w.userId === user.id);
  if (!wallet) {
    wallet = {
      id: `wal-${user.id}`,
      userId: user.id,
      balance: 0,
      heldBalance: 0,
      reserved: 0,
      totalCredited: 0,
      totalEarnings: 0,
      totalWithdrawn: 0,
      currency: "INR",
      updatedAt: new Date().toISOString(),
    };
    local.wallets.push(wallet);
    changed = true;
  }

  if (changed) {
    await persistDB();
  }

  return { user, wallet };
}

export const db = {
  async isUsingPostgres() {
    return isPostgresAvailable();
  },

  user: {
    async findFirst({ where }: { where?: any } = {}) {
      const data = await loadDB();
      return (
        data.users.find((u) => {
          if (!where) return true;
          if (where.OR) {
            return where.OR.some((cond: any) => {
              if (cond.email && u.email?.toLowerCase() === cond.email.toLowerCase()) return true;
              if (cond.phone && u.phone === cond.phone) return true;
              return false;
            });
          }
          if (where.email && u.email?.toLowerCase() !== where.email.toLowerCase()) return false;
          if (where.id && u.id !== where.id) return false;
          if (where.role && u.role !== where.role) return false;
          return true;
        }) || null
      );
    },

    async findUnique({ where }: { where: { id?: string; email?: string } }) {
      const data = await loadDB();
      return (
        data.users.find(
          (u) =>
            (where.id && u.id === where.id) ||
            (where.email && u.email?.toLowerCase() === where.email.toLowerCase())
        ) || null
      );
    },

    async findMany({ where }: any = {}) {
      const data = await loadDB();
      let res = data.users.map((u) => {
        const wallet = data.wallets.find((w) => w.userId === u.id);
        const investments = (data.investments || []).filter((inv) => inv.userId === u.id);
        return { ...u, wallet, investments };
      });
      if (where?.role) {
        if (where.role.in) res = res.filter((u) => where.role.in.includes(u.role));
        else res = res.filter((u) => u.role === where.role);
      }
      return res;
    },

    async count({ where }: any = {}) {
      const data = await loadDB();
      if (where?.role) return data.users.filter((u) => u.role === where.role).length;
      return data.users.length;
    },

    async create({ data }: { data: any }) {
      const local = await loadDB();
      const uniqueNum = Math.floor(1000 + Math.random() * 9000);
      const newUser = {
        id: `usr-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        uniqueId: `II-${uniqueNum}`,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        isActive: true,
        isSuspended: false,
        emailVerified: true,
        kycStatus: "PENDING",
        role: "USER",
        ...data,
      };
      local.users.push(newUser);

      const newWallet = {
        id: `wal-${Date.now()}`,
        userId: newUser.id,
        balance: 0.0,
        heldBalance: 0.0,
        totalCredited: 0.0,
        totalEarnings: 0.0,
        totalWithdrawn: 0.0,
        updatedAt: new Date().toISOString(),
      };
      local.wallets.push(newWallet);
      await persistDB();
      return newUser;
    },

    async update({ where, data }: { where: { id: string }; data: any }) {
      const local = await loadDB();
      const user = local.users.find((u) => u.id === where.id);
      if (!user) throw new Error("User not found");
      Object.assign(user, { ...data, updatedAt: new Date().toISOString() });
      await persistDB();
      return user;
    },
  },

  emailOtp: {
    async create({ data }: { data: any }) {
      const local = await loadDB();
      const item = {
        id: `otp-${Date.now()}`,
        createdAt: new Date().toISOString(),
        attempts: 0,
        isUsed: false,
        ...data,
      };
      local.emailOtps.unshift(item);
      await persistDB();
      return item;
    },

    async findFirst({ where }: { where: any }) {
      const local = await loadDB();
      return (
        local.emailOtps.find((o) => {
          if (where.email && o.email?.toLowerCase() !== where.email.toLowerCase()) return false;
          if (where.otp && o.otp !== where.otp) return false;
          if (where.isUsed !== undefined && o.isUsed !== where.isUsed) return false;
          return true;
        }) || null
      );
    },

    async update({ where, data }: { where: { id: string }; data: any }) {
      const local = await loadDB();
      const otp = local.emailOtps.find((o) => o.id === where.id);
      if (otp) {
        Object.assign(otp, data);
        await persistDB();
      }
      return otp;
    },
  },

  wallet: {
    async findUnique({ where }: { where: { userId?: string; id?: string } }) {
      const data = await loadDB();
      return (
        data.wallets.find(
          (w) => (where.userId && w.userId === where.userId) || (where.id && w.id === where.id)
        ) || null
      );
    },

    async findMany() {
      const local = await loadDB();
      return local.wallets || [];
    },

    async create({ data }: { data: any }) {
      const local = await loadDB();
      const item = {
        id: `wal-${Date.now()}`,
        balance: 0,
        heldBalance: 0,
        reserved: 0,
        totalCredited: 0,
        totalEarnings: 0,
        totalWithdrawn: 0,
        currency: "INR",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        ...data,
      };
      local.wallets.push(item);
      await persistDB();
      return item;
    },

    async update({ where, data }: { where: { id?: string; userId?: string }; data: any }) {
      const local = await loadDB();
      const wallet = local.wallets.find(
        (w) => (where.id && w.id === where.id) || (where.userId && w.userId === where.userId)
      );
      if (!wallet) throw new Error("Wallet not found");
      Object.assign(wallet, {
        ...data,
        balance: Number(data.balance ?? wallet.balance),
        heldBalance: Number(data.heldBalance ?? wallet.heldBalance),
        totalCredited: Number(data.totalCredited ?? wallet.totalCredited),
        totalEarnings: Number(data.totalEarnings ?? wallet.totalEarnings),
        totalWithdrawn: Number(data.totalWithdrawn ?? wallet.totalWithdrawn),
        updatedAt: new Date().toISOString(),
      });
      await persistDB();
      return wallet;
    },

    async aggregate({ _sum }: any) {
      const local = await loadDB();
      const sum: Record<string, number> = {};
      if (_sum?.balance) sum.balance = local.wallets.reduce((acc, w) => acc + Number(w.balance), 0);
      if (_sum?.totalCredited) sum.totalCredited = local.wallets.reduce((acc, w) => acc + Number(w.totalCredited), 0);
      if (_sum?.totalEarnings) sum.totalEarnings = local.wallets.reduce((acc, w) => acc + Number(w.totalEarnings), 0);
      if (_sum?.totalWithdrawn) sum.totalWithdrawn = local.wallets.reduce((acc, w) => acc + Number(w.totalWithdrawn), 0);
      return { _sum: sum };
    },
  },

  investment: {
    async findMany({ where }: { where?: { userId?: string; status?: string } } = {}) {
      const local = await loadDB();
      let list = local.investments || [];
      if (where?.userId) list = list.filter((i) => i.userId === where.userId);
      if (where?.status) list = list.filter((i) => i.status === where.status);
      return list;
    },

    async findUnique({ where }: { where: { id: string } }) {
      const local = await loadDB();
      return (local.investments || []).find((i) => i.id === where.id) || null;
    },

    async create({ data }: { data: any }) {
      const local = await loadDB();
      const item = {
        id: `inv-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        status: "ACTIVE",
        accruedEarnings: 0.0,
        dailyRate: 0.15,
        startDate: new Date().toISOString(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        ...data,
        principal: Number(data.principal),
      };
      local.investments.push(item);
      await persistDB();
      return item;
    },

    async update({ where, data }: { where: { id: string }; data: any }) {
      const local = await loadDB();
      const inv = (local.investments || []).find((i) => i.id === where.id);
      if (!inv) throw new Error("Investment not found");
      Object.assign(inv, {
        ...data,
        principal: Number(data.principal ?? inv.principal),
        accruedEarnings: Number(data.accruedEarnings ?? inv.accruedEarnings),
        updatedAt: new Date().toISOString(),
      });
      await persistDB();
      return inv;
    },
  },

  depositRequest: {
    async create({ data }: { data: any }) {
      const local = await loadDB();
      const req = {
        id: `dep-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        createdAt: new Date().toISOString(),
        status: "PENDING",
        rejectionReason: null,
        adminRemarks: null,
        verifiedById: null,
        verifiedAt: null,
        paymentMethod: "UPI",
        ...data,
        amount: Number(data.amount),
      };
      local.depositRequests.unshift(req);
      await persistDB();
      return req;
    },

    async findUnique({ where }: { where: { utrNumber?: string; id?: string } }) {
      const local = await loadDB();
      return (
        local.depositRequests.find(
          (d) =>
            (where.utrNumber && d.utrNumber?.toUpperCase() === where.utrNumber.toUpperCase()) ||
            (where.id && (d.id === where.id || d.utrNumber === where.id))
        ) || null
      );
    },

    async findMany({ where, take }: any = {}) {
      const local = await loadDB();
      let list = local.depositRequests.map((d) => {
        const user = local.users.find((u) => u.id === d.userId);
        const verifiedBy = local.users.find((u) => u.id === d.verifiedById);
        return {
          ...d,
          user: user ? { fullName: user.fullName, email: user.email, phone: user.phone, uniqueId: user.uniqueId } : null,
          verifiedBy: verifiedBy ? { fullName: verifiedBy.fullName } : null,
        };
      });
      if (where?.userId) list = list.filter((d) => d.userId === where.userId);
      if (where?.status) list = list.filter((d) => d.status === where.status);
      list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      if (take) list = list.slice(0, take);
      return list;
    },

    async update({ where, data }: { where: { id: string }; data: any }) {
      const local = await loadDB();
      const d = local.depositRequests.find((r) => r.id === where.id);
      if (!d) throw new Error("Deposit request not found");
      Object.assign(d, data);
      await persistDB();
      return d;
    },
  },

  withdrawalRequest: {
    async create({ data }: { data: any }) {
      const local = await loadDB();
      const req = {
        id: `with-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        createdAt: new Date().toISOString(),
        status: "PENDING",
        payoutReference: null,
        adminRemarks: null,
        processedById: null,
        processedAt: null,
        rejectionReason: null,
        ...data,
        amount: Number(data.amount),
      };
      local.withdrawalRequests.unshift(req);
      await persistDB();
      return req;
    },

    async findUnique({ where }: { where: { id: string } }) {
      const local = await loadDB();
      return local.withdrawalRequests.find((w) => w.id === where.id) || null;
    },

    async findMany({ where, take }: any = {}) {
      const local = await loadDB();
      let list = local.withdrawalRequests.map((w) => {
        const user = local.users.find((u) => u.id === w.userId);
        const processedBy = local.users.find((u) => u.id === w.processedById);
        return {
          ...w,
          user: user ? { fullName: user.fullName, email: user.email, phone: user.phone, uniqueId: user.uniqueId } : null,
          processedBy: processedBy ? { fullName: processedBy.fullName } : null,
        };
      });
      if (where?.userId) list = list.filter((w) => w.userId === where.userId);
      if (where?.status) list = list.filter((w) => w.status === where.status);
      list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      if (take) list = list.slice(0, take);
      return list;
    },

    async update({ where, data }: { where: { id: string }; data: any }) {
      const local = await loadDB();
      const w = local.withdrawalRequests.find((r) => r.id === where.id);
      if (!w) throw new Error("Withdrawal request not found");
      Object.assign(w, data);
      await persistDB();
      return w;
    },

    async aggregate({ where, _sum }: any = {}) {
      const local = await loadDB();
      let list = local.withdrawalRequests || [];
      if (where?.userId) list = list.filter((w) => w.userId === where.userId);
      if (where?.status?.in) list = list.filter((w) => where.status.in.includes(w.status));
      const amount = list.reduce((sum, w) => sum + Number(w.amount || 0), 0);
      return { _sum: { amount } };
    },
  },

  bankAccount: {
    async findMany({ where }: { where?: { userId?: string } } = {}) {
      const local = await loadDB();
      let list = local.bankAccounts || [];
      if (where?.userId) list = list.filter((b) => b.userId === where.userId);
      return list;
    },

    async create({ data }: { data: any }) {
      const local = await loadDB();
      const item = {
        id: `bnk-${Date.now()}`,
        isVerified: true,
        createdAt: new Date().toISOString(),
        ...data,
      };
      local.bankAccounts.push(item);
      await persistDB();
      return item;
    },

    async delete({ where }: { where: { id: string } }) {
      const local = await loadDB();
      const idx = local.bankAccounts.findIndex((b) => b.id === where.id);
      if (idx !== -1) {
        const removed = local.bankAccounts.splice(idx, 1)[0];
        await persistDB();
        return removed;
      }
      return null;
    },
  },

  kycDocument: {
    async findUnique({ where }: { where: { userId: string } }) {
      const local = await loadDB();
      return (local.kycDocuments || []).find((k) => k.userId === where.userId) || null;
    },

    async create({ data }: { data: any }) {
      const local = await loadDB();
      const doc = {
        id: `kyc-${Date.now()}`,
        status: "APPROVED",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        ...data,
      };
      if (!local.kycDocuments) local.kycDocuments = [];
      local.kycDocuments.push(doc);
      await persistDB();
      return doc;
    },

    async upsert({ where, update, create }: any) {
      const local = await loadDB();
      let doc = (local.kycDocuments || []).find((k) => k.userId === where.userId);
      if (doc) {
        Object.assign(doc, { ...update, updatedAt: new Date().toISOString() });
      } else {
        doc = {
          id: `kyc-${Date.now()}`,
          userId: where.userId,
          status: "PENDING",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          ...create,
        };
        local.kycDocuments.push(doc);
      }
      await persistDB();
      return doc;
    },

    async findMany({ where }: any = {}) {
      const local = await loadDB();
      let list = local.kycDocuments || [];
      if (where?.userId) list = list.filter((k) => k.userId === where.userId);
      return list.map((k) => {
        const user = local.users.find((u) => u.id === k.userId);
        return { ...k, user };
      });
    },

    async update({ where, data }: { where: { id: string }; data: any }) {
      const local = await loadDB();
      const k = local.kycDocuments.find((doc) => doc.id === where.id);
      if (k) {
        Object.assign(k, data);
        await persistDB();
      }
      return k;
    },
  },

  newsArticle: {
    async findMany({ where }: { where?: { category?: string; isPublished?: boolean } } = {}) {
      const local = await loadDB();
      let list = [...(local.newsArticles || [])];
      if (where?.category && where.category !== "All") {
        list = list.filter((n) => n.category?.toLowerCase() === where.category?.toLowerCase());
      }
      if (where?.isPublished !== undefined) {
        list = list.filter((n) => n.isPublished === where.isPublished);
      }
      list.sort((a, b) => {
        if (a.isPinned && !b.isPinned) return -1;
        if (!a.isPinned && b.isPinned) return 1;
        return new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime();
      });
      return list;
    },

    async create({ data }: { data: any }) {
      const local = await loadDB();
      const article = {
        id: `news-${Date.now()}`,
        isPinned: false,
        isPublished: true,
        publishedAt: new Date().toISOString(),
        createdAt: new Date().toISOString(),
        ...data,
      };
      local.newsArticles.unshift(article);
      await persistDB();
      return article;
    },

    async update({ where, data }: { where: { id: string }; data: any }) {
      const local = await loadDB();
      const article = local.newsArticles.find((n) => n.id === where.id);
      if (!article) throw new Error("Article not found");
      Object.assign(article, data);
      await persistDB();
      return article;
    },

    async delete({ where }: { where: { id: string } }) {
      const local = await loadDB();
      const idx = local.newsArticles.findIndex((n) => n.id === where.id);
      if (idx !== -1) {
        const removed = local.newsArticles.splice(idx, 1)[0];
        await persistDB();
        return removed;
      }
      return null;
    },
  },

  supportTicket: {
    async findMany({ where }: { where?: { userId?: string } } = {}) {
      const local = await loadDB();
      let list = [...(local.supportTickets || [])];
      if (where?.userId) list = list.filter((t) => t.userId === where.userId);
      list.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
      return list;
    },

    async findUnique({ where }: { where: { id: string } }) {
      const local = await loadDB();
      return local.supportTickets.find((t) => t.id === where.id) || null;
    },

    async create({ data }: { data: any }) {
      const local = await loadDB();
      const ticket = {
        id: `tkt-${Math.floor(1000 + Math.random() * 9000)}`,
        status: "OPEN",
        priority: "MEDIUM",
        messages: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        ...data,
      };
      local.supportTickets.unshift(ticket);
      await persistDB();
      return ticket;
    },

    async update({ where, data }: { where: { id: string }; data: any }) {
      const local = await loadDB();
      const t = local.supportTickets.find((tick) => tick.id === where.id);
      if (t) {
        Object.assign(t, { ...data, updatedAt: new Date().toISOString() });
        await persistDB();
      }
      return t;
    },
  },

  notification: {
    async findMany({ where }: { where?: { userId?: string } } = {}) {
      const local = await loadDB();
      let list = [...(local.notifications || [])];
      if (where?.userId) list = list.filter((n) => n.userId === where.userId);
      list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      return list;
    },

    async create({ data }: { data: any }) {
      const local = await loadDB();
      const notif = {
        id: `notif-${Date.now()}`,
        isRead: false,
        createdAt: new Date().toISOString(),
        ...data,
      };
      local.notifications.unshift(notif);
      await persistDB();
      return notif;
    },

    async update({ where, data }: { where: { id: string }; data: any }) {
      const local = await loadDB();
      const notif = local.notifications.find((n) => n.id === where.id);
      if (notif) {
        Object.assign(notif, data);
        await persistDB();
      }
      return notif;
    },
  },

  paymentMethod: {
    async findFirst() {
      const local = await loadDB();
      return (local.paymentMethods && local.paymentMethods[0]) || null;
    },

    async findMany() {
      const local = await loadDB();
      return local.paymentMethods || [];
    },

    async create({ data }: { data: any }) {
      const local = await loadDB();
      if (!local.paymentMethods) local.paymentMethods = [];
      const item = { id: `pm-${Date.now()}`, createdAt: new Date().toISOString(), ...data };
      local.paymentMethods.push(item);
      await persistDB();
      return item;
    },

    async update({ where, data }: { where?: any; data: any }) {
      const local = await loadDB();
      if (!local.paymentMethods || !local.paymentMethods[0]) {
        if (!local.paymentMethods) local.paymentMethods = [];
        local.paymentMethods[0] = { id: "pm-01", createdAt: new Date().toISOString() };
      }
      Object.assign(local.paymentMethods[0], { ...data, updatedAt: new Date().toISOString() });
      await persistDB();
      return local.paymentMethods[0];
    },
  },

  dailyEarningsLog: {
    async create({ data }: { data: any }) {
      const local = await loadDB();
      if (!local.dailyEarningsLogs) local.dailyEarningsLogs = [];
      const item = { id: `earn-${Date.now()}`, createdAt: new Date().toISOString(), ...data };
      local.dailyEarningsLogs.unshift(item);
      await persistDB();
      return item;
    },
    async findFirst({ where }: any = {}) {
      const local = await loadDB();
      let list = local.dailyEarningsLogs || [];
      if (where?.userId) list = list.filter((l: any) => l.userId === where.userId);
      return list[0] || null;
    },
    async findMany({ where }: any = {}) {
      const local = await loadDB();
      let list = local.dailyEarningsLogs || [];
      if (where?.userId) list = list.filter((l: any) => l.userId === where.userId);
      return list;
    },
    async aggregate({ _sum, where }: any) {
      const local = await loadDB();
      let list = local.dailyEarningsLogs || [];
      if (where?.userId) list = list.filter((l: any) => l.userId === where.userId);
      const amountCredited = list.reduce((acc: number, l: any) => acc + Number(l.amountCredited || 0), 0);
      return { _sum: { amountCredited } };
    },
  },

  holding: {
    async findMany({ where }: any = {}): Promise<any[]> {
      return [];
    },
    async findFirst({ where }: any = {}): Promise<any> {
      return null;
    },
    async create({ data }: any): Promise<any> {
      return { id: `hld-${Date.now()}`, ...data };
    },
    async update({ where, data }: any): Promise<any> {
      return { id: where.id, ...data };
    },
    async delete({ where }: any): Promise<any> {
      return { id: where.id };
    },
  },

  watchlist: {
    async findMany({ where }: any = {}): Promise<any[]> {
      return [];
    },
    async findFirst({ where }: any = {}): Promise<any> {
      return null;
    },
    async create({ data }: any): Promise<any> {
      return { id: `wl-${Date.now()}`, ...data };
    },
    async delete({ where }: any): Promise<any> {
      return { id: where?.id };
    },
  },

  stockOrder: {
    async create({ data }: any): Promise<any> {
      return { id: `ord-${Date.now()}`, ...data };
    },
    async findMany({ where }: any = {}): Promise<any[]> {
      return [];
    },
  },

  ledgerEntry: {
    async create({ data }: { data: any }) {
      const local = await loadDB();
      const entry = {
        id: `led-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        createdAt: new Date().toISOString(),
        ...data,
        amount: Number(data.amount),
        balanceBefore: Number(data.balanceBefore),
        balanceAfter: Number(data.balanceAfter),
      };
      local.ledgerEntries.unshift(entry);
      await persistDB();
      return entry;
    },

    async findMany({ where, take }: any = {}) {
      const local = await loadDB();
      let entries = [...local.ledgerEntries];
      if (where?.userId) entries = entries.filter((e) => e.userId === where.userId);
      if (where?.type) entries = entries.filter((e) => e.type === where.type);
      entries.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      if (take) entries = entries.slice(0, take);
      return entries;
    },
  },

  systemSetting: {
    async findUnique({ where }: { where: { key: string } }) {
      const local = await loadDB();
      return local.systemSettings.find((s) => s.key === where.key) || null;
    },

    async findMany() {
      const local = await loadDB();
      return local.systemSettings;
    },

    async upsert({ where, update, create }: any) {
      const local = await loadDB();
      let s = local.systemSettings.find((x) => x.key === where.key);
      if (s) {
        Object.assign(s, update);
      } else {
        s = { ...create };
        local.systemSettings.push(s);
      }
      await persistDB();
      return s;
    },
  },

  auditLog: {
    async findMany({ take }: { take?: number } = {}) {
      const local = await loadDB();
      let list = [...(local.auditLogs || [])];
      list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      if (take) list = list.slice(0, take);
      return list;
    },

    async create({ data }: { data: any }) {
      const local = await loadDB();
      const log = {
        id: `aud-${Date.now()}`,
        createdAt: new Date().toISOString(),
        ...data,
      };
      local.auditLogs.unshift(log);
      await persistDB();
      return log;
    },
  },
};
