# Insta Invest – Dynamic Wallet & Account Management Platform

A production-ready financial web application built with **Next.js 16 (App Router, Turbopack, TypeScript)** and **PostgreSQL** (with Prisma ORM), featuring an immutable append-only ledger, manual deposit verification, automated daily earnings accrual, and multi-tier role-based access control.

---

## 🚀 Key Features

* **Append-Only Financial Ledger**: Wallet balances are never silently overwritten. Every credit, debit, or adjustment is recorded in an immutable ledger (`ledger_entries`) with timestamps, actor IDs, and audit remarks.
* **Manual Deposit Verification (Add Money)**: Users transfer funds via company UPI QR or Bank NEFT/IMPS, enter the 12-digit UTR reference, and upload screenshot proof. Authorized admins review and credit user wallets atomically.
* **0.15% Daily Earnings Engine**: Configurable daily return engine calculated server-side against active wallet principal. Can be toggled or rate-adjusted dynamically by Super Admins to satisfy regulatory compliance.
* **Multi-Stage Withdrawal System**: Balance is automatically held upon withdrawal request to prevent double-spending (`Pending` → `Processing` → `Paid` / `Rejected`).
* **Role-Based Access Control (RBAC)**:
  * **User Dashboard (`/dashboard`)**: Portfolio overview, Add Money, Daily Accrual logs, Withdrawal requests, Downloadable Statements.
  * **Admin Panel (`/admin`)**: Deposit verification queue, Payout execution queue, User management with authorized ledger adjustments.
  * **Super Admin Command Deck (`/superadmin`)**: Dynamic financial parameters, daily rate editor (0.15%), global engine toggle, limit configs, and staff access management.

---

## 🛠️ Tech Stack

* **Frontend**: Next.js 16, React 19, Tailwind CSS v4, Lucide Icons
* **Backend**: Next.js Server Actions, Route Handlers, Edge/Server Middleware
* **Database & ORM**: PostgreSQL, Prisma ORM 6
* **Security & Auth**: `bcryptjs` password hashing, `jose` JWT session cookies

---

## ⚙️ Quick Start Guide

### 1. Configure PostgreSQL Database
Update your database connection string in [.env](file:///c:/Users/user/Desktop/stocks/.env):

```env
DATABASE_URL="postgresql://<user>:<password>@<host>:5432/<database>?schema=public"
JWT_SECRET="insta_invest_super_secret_jwt_key_2026_prod_secure_32chars"
```
*(Compatible with local PostgreSQL, Supabase, Neon, Render, or AWS RDS)*

### 2. Push Schema & Seed Initial Data
Run the following commands to create the database tables and seed test accounts:

```bash
# Push schema directly to your PostgreSQL database
npx prisma db push

# Seed Super Admin, Admin, Demo User, and system settings
npx prisma db seed
```

### 3. Run Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🔑 Default Seed Credentials (1-Click Login on /login)

| Role | Email | Password | Access Portal |
| :--- | :--- | :--- | :--- |
| **Super Admin** | `superadmin@instainvest.com` | `Password@123` | [/superadmin](file:///c:/Users/user/Desktop/stocks/src/app/superadmin/page.tsx) |
| **Operations Admin** | `admin@instainvest.com` | `Password@123` | [/admin](file:///c:/Users/user/Desktop/stocks/src/app/admin/page.tsx) |
| **Investor User** | `user@instainvest.com` | `Password@123` | [/dashboard](file:///c:/Users/user/Desktop/stocks/src/app/dashboard/page.tsx) |

---

## 📁 Project Structure

```
stocks/
├── prisma/
│   ├── schema.prisma          # PostgreSQL schema (Users, Wallets, Ledger, Deposits, Payouts)
│   └── seed.ts                # Database seed script for admins, demo user & settings
├── src/
│   ├── app/
│   │   ├── page.tsx           # High-converting FinTech landing page
│   │   ├── login/             # 1-click test credential login page
│   │   ├── register/          # User registration & automatic wallet provisioning
│   │   ├── dashboard/         # User wallet portal (Overview, Deposit, Earnings, Withdraw, Statement)
│   │   ├── admin/             # Operations deck (Deposit approval, Payouts, Ledger adjustments)
│   │   ├── superadmin/        # Super Admin settings (Daily 0.15% rate, limits, staff admin)
│   │   └── api/               # Secure server-side REST API handlers
│   ├── components/
│   │   └── Navbar.tsx         # Responsive navigation with role indicators & drawer
│   ├── lib/
│   │   ├── auth.ts            # Password hashing & JWT sessions
│   │   ├── ledger.ts          # Atomic double-entry financial ledger operations
│   │   └── prisma.ts          # Global Prisma client singleton
│   └── middleware.ts          # Role-based route guard
└── README.md
```
