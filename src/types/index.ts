export interface User {
  id: string;
  email: string;
  name: string;
  role: 'customer' | 'staff' | 'admin';
  phone: string;
  kycStatus: 'pending' | 'verified' | 'rejected';
  createdAt: string;
}

export interface KYCDocument {
  id: string;
  userId: string;
  documentType: 'pan' | 'aadhaar' | 'photo' | 'income';
  documentUrl: string;
  status: 'pending' | 'verified' | 'rejected';
  uploadedAt: string;
}

export interface GoldItem {
  id: string;
  userId: string;
  type: string;
  weight: number; // in grams
  purity: number; // in karats
  currentValue: number;
  images: string[];
  verificationStatus: 'pending' | 'verified' | 'rejected';
  createdAt: string;
}

export interface LoanScheme {
  id: string;
  name: string;
  maxLoanAmount: number;
  interestRate: number;
  maxTenure: number; // in months
  processingFee: number;
  eligibilityCriteria: string[];
}

export interface Loan {
  id: string;
  userId: string;
  goldItemId: string;
  schemeId: string;
  amount: number;
  interestRate: number;
  tenure: number; // in months
  emiAmount: number;
  status: 'pending' | 'verified' | 'approved' | 'sanctioned' | 'disbursed' | 'closed' | 'defaulted';
  applicationDate: string;
  disbursementDate?: string;
  nextEmiDate?: string;
  totalRepaid: number;
  staffAssigned?: string;
  adminApproved?: boolean;
}

export interface EMI {
  id: string;
  loanId: string;
  amount: number;
  dueDate: string;
  paidDate?: string;
  status: 'pending' | 'paid' | 'overdue';
  lateFeePenalty?: number;
}

export interface DigitalGoldWallet {
  id: string;
  userId: string;
  goldUnits: number; // in grams
  currentValue: number;
  totalInvested: number;
  transactions: WalletTransaction[];
}

export interface WalletTransaction {
  id: string;
  walletId: string;
  type: 'buy' | 'sell' | 'convert' | 'credit';
  amount: number;
  goldUnits: number;
  goldPrice: number;
  description: string;
  date: string;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  read: boolean;
  createdAt: string;
}