export type AllLanguageCode =
  | 'hi'
  | 'bn'
  | 'gu'
  | 'mr'
  | 'ta'
  | 'te'
  | 'kn'
  | 'ml'
  | 'or'
  | 'pa'
  | 'en';

export type ActiveLanguage = AllLanguageCode;

export interface LanguageOption {
  code: AllLanguageCode;
  nativeName: string;
  englishName: string;
  speechLocale: string;
  isSupported: boolean;
  sttSupported: boolean;
  aiSupported: boolean;
}

export type WorkStatus = 'PAID' | 'PARTIALLY_PAID' | 'PENDING';

export type ExpenseCategory =
  | 'THREAD_AND_NEEDLES'
  | 'FABRIC_AND_MATERIALS'
  | 'ELECTRICITY'
  | 'MACHINE_MAINTENANCE'
  | 'TRANSPORTATION'
  | 'PACKAGING'
  | 'OTHER';

export interface AuthUser {
  id: string;
  fullName: string;
  identifier: string;
  identifierType: 'mobile' | 'email';
  preferredLanguage?: ActiveLanguage;
  createdAt: string;
}

export interface WorkEntry {
  id: string;
  userId?: string;
  customerId?: string;
  customerName: string;
  workDescription: string;
  quantity: number | null;
  totalAgreedAmount: number;
  amountReceived: number;
  pendingAmount: number;
  status: WorkStatus;
  workDate: string; // YYYY-MM-DD
  language: ActiveLanguage;
  idempotencyKey?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PaymentTransaction {
  id: string;
  userId?: string;
  entryId: string;
  customerId?: string;
  customerName: string;
  workDescription: string;
  amount: number;
  type: 'INITIAL_ADVANCE' | 'ADDITIONAL_PAYMENT';
  paidAt: string; // YYYY-MM-DD
  note?: string;
  idempotencyKey?: string;
  createdAt: string;
}

export interface BusinessExpense {
  id: string;
  userId?: string;
  category: ExpenseCategory;
  description: string;
  amount: number;
  expenseDate: string; // YYYY-MM-DD
  paymentMethod?: string;
  language: ActiveLanguage;
  idempotencyKey?: string;
  createdAt: string;
  updatedAt: string;
}

export interface DiaryTotals {
  totalAgreed: number;
  totalReceived: number;
  totalPending: number;
  totalExpenses: number;
  netCashAfterExpenses: number;
  estimatedProfit: number;
  customerCount: number;
  entryCount: number;
  paidCount: number;
  expenseCount: number;
}

export interface DiaryState {
  entries: WorkEntry[];
  payments: PaymentTransaction[];
  expenses: BusinessExpense[];
  totals: DiaryTotals;
}

export interface CustomerSummary {
  customerId: string;
  customerName: string;
  totalAgreed: number;
  totalReceived: number;
  totalPending: number;
  status: WorkStatus;
  orderCount: number;
  lastOrderDate: string;
  orders: WorkEntry[];
  payments: PaymentTransaction[];
}

export type VoiceIntentMode = 'ORDER' | 'PAYMENT' | 'EXPENSE';

export type ExtractedIntent = 'NEW_WORK' | 'ADDITIONAL_PAYMENT' | 'EXPENSE' | 'UNCLEAR';

export interface UnderstandingResult {
  intent: ExtractedIntent;
  confidence: 'HIGH' | 'MEDIUM' | 'LOW';
  customerName: string | null;
  workDescription: string | null;
  quantity: number | null;
  totalAgreedAmount: number | null;
  amountReceived: number | null;
  additionalPaymentAmount: number | null;
  expenseCategory?: ExpenseCategory | null;
  expenseDescription?: string | null;
  expenseAmount?: number | null;
  paymentMethod?: string | null;
  workDate: string;
  clarificationNeeded: boolean;
  missingOrUnclearFields: string[];
  clarificationMessage: string;
  advanceNotMentioned?: boolean;
  matchedEntry?: WorkEntry | null;
  candidateEntries?: WorkEntry[];
  needsEntrySelection?: boolean;
  exceedsPending?: boolean;
}

export interface TranscribeResponse {
  transcript: string;
  unclear?: boolean;
}
