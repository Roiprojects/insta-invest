export type UserRole = "USER" | "ADMIN" | "SUPER_ADMIN";

export type RequestStatus = 
  | "PENDING" 
  | "UNDER_REVIEW" 
  | "APPROVED" 
  | "PROCESSING" 
  | "PAID" 
  | "REJECTED" 
  | "FAILED";

export type LedgerType = 
  | "CREDIT_DEPOSIT" 
  | "CREDIT_EARNINGS" 
  | "DEBIT_WITHDRAWAL" 
  | "INVESTMENT_TRANSFER"
  | "INVESTMENT_RETURN"
  | "ADMIN_ADJUSTMENT_CREDIT" 
  | "ADMIN_ADJUSTMENT_DEBIT"
  | "REFUND";

export interface UserProfile {
  id: string;
  uniqueId?: string;
  email: string;
  phone?: string | null;
  fullName: string;
  role: UserRole;
  isActive: boolean;
  isSuspended?: boolean;
  suspendReason?: string | null;
  emailVerified: boolean;
  kycStatus: RequestStatus;
  avatarUrl?: string | null;
  createdAt: string;
}

export interface WalletData {
  id: string;
  userId: string;
  balance: number; // Available withdrawable/investable balance
  heldBalance: number; // Reserved for pending withdrawals
  totalCredited: number;
  totalEarnings: number;
  totalWithdrawn: number;
}

export interface InvestmentItem {
  id: string;
  userId: string;
  principal: number;
  accruedEarnings: number;
  dailyRate: number; // e.g. 0.15%
  startDate: string;
  status: "ACTIVE" | "REDEEMED";
  createdAt: string;
}

export interface InvestmentAccrualItem {
  id: string;
  investmentId: string;
  userId: string;
  date: string;
  dailyRate: number;
  interestAmount: number;
  principalAtStart: number;
  createdAt: string;
}

export interface InterestRateItem {
  id: string;
  rate: number;
  effectiveDate: string;
  reason: string;
  updatedBy: string;
  createdAt: string;
}

export interface LedgerEntryItem {
  id: string;
  walletId: string;
  userId: string;
  type: LedgerType;
  amount: number;
  balanceBefore: number;
  balanceAfter: number;
  referenceId?: string | null;
  performedById?: string | null;
  remarks?: string | null;
  createdAt: string;
}

export interface RechargeRequestItem {
  id: string;
  userId: string;
  userName?: string;
  userEmail?: string;
  amount: number;
  utrNumber: string;
  proofImageUrl: string;
  paymentMethod: string;
  status: RequestStatus;
  adminRemarks?: string | null;
  verifiedById?: string | null;
  verifiedAt?: string | null;
  createdAt: string;
}

export interface WithdrawalRequestItem {
  id: string;
  userId: string;
  userName?: string;
  userEmail?: string;
  amount: number;
  bankAccountId?: string | null;
  bankDetails: string;
  status: RequestStatus;
  payoutReference?: string | null;
  adminRemarks?: string | null;
  processedById?: string | null;
  processedAt?: string | null;
  createdAt: string;
}

export interface BankAccountItem {
  id: string;
  userId: string;
  accountHolder: string;
  bankName: string;
  accountNumber: string;
  ifsc: string;
  accountType: string;
  isVerified: boolean;
  isPrimary: boolean;
  createdAt: string;
}

export interface KycDocumentItem {
  id: string;
  userId: string;
  fullName: string;
  dob?: string | null;
  panNumber?: string | null;
  aadhaarMasked?: string | null;
  idProofUrl?: string | null;
  addressProofUrl?: string | null;
  status: RequestStatus;
  adminRemarks?: string | null;
  verifiedById?: string | null;
  verifiedAt?: string | null;
  createdAt: string;
}

export interface NewsArticleItem {
  id: string;
  title: string;
  summary: string;
  content: string;
  category: "International" | "Economy" | "Markets" | "Technology" | "Announcements";
  imageUrl: string;
  source: string;
  sourceUrl?: string | null;
  isPinned: boolean;
  isPublished: boolean;
  publishedAt: string;
  createdAt: string;
}

export interface SupportTicketItem {
  id: string;
  userId: string;
  userName?: string;
  userEmail?: string;
  subject: string;
  category: string;
  priority: "LOW" | "MEDIUM" | "HIGH" | "URGENT";
  status: "OPEN" | "IN_PROGRESS" | "RESOLVED";
  messages: Array<{
    id: string;
    sender: "USER" | "ADMIN";
    senderName: string;
    message: string;
    timestamp: string;
  }>;
  createdAt: string;
  updatedAt: string;
}

export interface NotificationItem {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: "INFO" | "SUCCESS" | "WARNING" | "CRITICAL";
  isRead: boolean;
  createdAt: string;
}

export interface PaymentQrItem {
  id: string;
  upiId: string;
  beneficiaryName: string;
  qrImageUrl: string;
  instructions: string;
  minAmount: number;
  maxAmount: number;
  isActive: boolean;
}
