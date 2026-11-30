import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import type {
  ActiveLanguage,
  BusinessExpense,
  DiaryState,
  DiaryTotals,
  ExpenseCategory,
  PaymentTransaction,
  WorkEntry,
  WorkStatus,
} from '../src/types.ts';
import { isValidUserId } from './auth.ts';

interface PersistedDiary {
  entries: WorkEntry[];
  payments: PaymentTransaction[];
  expenses: BusinessExpense[];
}

const USERS_DATA_DIR = path.resolve(process.cwd(), 'data', 'users');

const memoryFallbackByUser = new Map<string, PersistedDiary>();

const VALID_EXPENSE_CATEGORIES = new Set<ExpenseCategory>([
  'THREAD_AND_NEEDLES',
  'FABRIC_AND_MATERIALS',
  'ELECTRICITY',
  'MACHINE_MAINTENANCE',
  'TRANSPORTATION',
  'PACKAGING',
  'OTHER',
]);

function resolveUserDiaryPath(userId: string): string {
  if (!isValidUserId(userId)) {
    throw new Error('Invalid user account identifier.');
  }
  const resolved = path.resolve(USERS_DATA_DIR, `${userId}.json`);
  if (!resolved.startsWith(USERS_DATA_DIR + path.sep)) {
    throw new Error('Access denied: invalid storage path.');
  }
  return resolved;
}

export function normalizeCustomerKey(name: string): string {
  return name.trim().toLowerCase().replace(/\s+/g, ' ');
}

function deriveCustomerId(userId: string, name: string, existingEntries: WorkEntry[]): string {
  const key = normalizeCustomerKey(name);
  const existing = existingEntries.find((e) => normalizeCustomerKey(e.customerName) === key);
  if (existing?.customerId) {
    return existing.customerId;
  }
  const hash = crypto
    .createHash('sha1')
    .update(`${userId}:${key}`)
    .digest('hex')
    .slice(0, 12);
  return `cust-${hash}`;
}

export function computeWorkStatus(totalAgreed: number, received: number): WorkStatus {
  if (received <= 0) return 'PENDING';
  if (received >= totalAgreed) return 'PAID';
  return 'PARTIALLY_PAID';
}

export function computePendingAmount(totalAgreed: number, received: number): number {
  return Math.max(0, Math.round((totalAgreed - received) * 100) / 100);
}

export function computeTotals(entries: WorkEntry[], expenses: BusinessExpense[]): DiaryTotals {
  let totalAgreed = 0;
  let totalReceived = 0;
  let totalPending = 0;
  let paidCount = 0;
  const customerKeys = new Set<string>();

  for (const entry of entries) {
    totalAgreed += entry.totalAgreedAmount;
    totalReceived += entry.amountReceived;
    totalPending += entry.pendingAmount;
    if (entry.status === 'PAID') {
      paidCount += 1;
    }
    customerKeys.add(entry.customerId || normalizeCustomerKey(entry.customerName));
  }

  let totalExpenses = 0;
  for (const exp of expenses) {
    totalExpenses += exp.amount;
  }

  totalAgreed = Math.round(totalAgreed * 100) / 100;
  totalReceived = Math.round(totalReceived * 100) / 100;
  totalPending = Math.round(totalPending * 100) / 100;
  totalExpenses = Math.round(totalExpenses * 100) / 100;

  return {
    totalAgreed,
    totalReceived,
    totalPending,
    totalExpenses,
    netCashAfterExpenses: Math.round((totalReceived - totalExpenses) * 100) / 100,
    estimatedProfit: Math.round((totalAgreed - totalExpenses) * 100) / 100,
    customerCount: customerKeys.size,
    entryCount: entries.length,
    paidCount,
    expenseCount: expenses.length,
  };
}

function readPersistedForUser(userId: string): PersistedDiary {
  const mem = memoryFallbackByUser.get(userId);
  if (mem) {
    return mem;
  }
  const filePath = resolveUserDiaryPath(userId);
  try {
    if (!fs.existsSync(filePath)) {
      return { entries: [], payments: [], expenses: [] };
    }
    const raw = fs.readFileSync(filePath, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<PersistedDiary>;
    const rawEntries = Array.isArray(parsed.entries) ? parsed.entries : [];
    const entries: WorkEntry[] = rawEntries
      .filter((entry) => !entry.userId || entry.userId === userId)
      .map((entry) => ({
        ...entry,
        userId,
        customerId:
          entry.customerId ||
          `cust-${crypto
            .createHash('sha1')
            .update(`${userId}:${normalizeCustomerKey(entry.customerName)}`)
            .digest('hex')
            .slice(0, 12)}`,
      }));

    const entryCustomerMap = new Map<string, string>();
    for (const e of entries) {
      if (e.customerId) entryCustomerMap.set(e.id, e.customerId);
    }

    const rawPayments = Array.isArray(parsed.payments) ? parsed.payments : [];
    const payments: PaymentTransaction[] = rawPayments
      .filter((p) => !p.userId || p.userId === userId)
      .map((p) => ({
        ...p,
        userId,
        customerId:
          p.customerId ||
          entryCustomerMap.get(p.entryId) ||
          `cust-${crypto
            .createHash('sha1')
            .update(`${userId}:${normalizeCustomerKey(p.customerName)}`)
            .digest('hex')
            .slice(0, 12)}`,
      }));

    const rawExpenses = Array.isArray(parsed.expenses) ? parsed.expenses : [];
    const expenses: BusinessExpense[] = rawExpenses
      .filter((ex) => !ex.userId || ex.userId === userId)
      .map((ex) => ({
        ...ex,
        userId,
      }));

    return { entries, payments, expenses };
  } catch {
    return { entries: [], payments: [], expenses: [] };
  }
}

function writePersistedForUser(userId: string, data: PersistedDiary): void {
  const filePath = resolveUserDiaryPath(userId);
  try {
    if (!fs.existsSync(USERS_DATA_DIR)) {
      fs.mkdirSync(USERS_DATA_DIR, { recursive: true });
    }
    const tmpFile = `${filePath}.${process.pid}.tmp`;
    fs.writeFileSync(tmpFile, JSON.stringify(data, null, 2), 'utf-8');
    fs.renameSync(tmpFile, filePath);
    memoryFallbackByUser.delete(userId);
  } catch {
    memoryFallbackByUser.set(userId, data);
  }
}

export function initializeUserDiary(userId: string): void {
  const filePath = resolveUserDiaryPath(userId);
  if (!fs.existsSync(filePath)) {
    writePersistedForUser(userId, { entries: [], payments: [], expenses: [] });
  }
}

export function getDiaryState(userId: string): DiaryState {
  const data = readPersistedForUser(userId);
  const sortedEntries = [...data.entries].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
  const sortedPayments = [...data.payments].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
  const sortedExpenses = [...data.expenses].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
  return {
    entries: sortedEntries,
    payments: sortedPayments,
    expenses: sortedExpenses,
    totals: computeTotals(sortedEntries, sortedExpenses),
  };
}

export interface CreateEntryInput {
  customerName: string;
  workDescription: string;
  quantity: number | null;
  totalAgreedAmount: number;
  amountReceived: number;
  workDate: string;
  language: ActiveLanguage;
  idempotencyKey?: string;
}

export function createWorkEntry(
  userId: string,
  input: CreateEntryInput,
): { entry: WorkEntry; duplicate: boolean } {
  const customerName = input.customerName.trim();
  const workDescription = input.workDescription.trim();
  const totalAgreedAmount = Number(input.totalAgreedAmount);
  const amountReceived = Number(input.amountReceived ?? 0);

  if (!customerName) {
    throw new Error('Customer name is required.');
  }
  if (!workDescription) {
    throw new Error('Work description is required.');
  }
  if (!Number.isFinite(totalAgreedAmount) || totalAgreedAmount <= 0) {
    throw new Error('Total agreed amount must be greater than zero.');
  }
  if (!Number.isFinite(amountReceived) || amountReceived < 0) {
    throw new Error('Amount received cannot be negative.');
  }
  if (amountReceived > totalAgreedAmount) {
    throw new Error('Amount received cannot exceed the total agreed amount.');
  }

  const data = readPersistedForUser(userId);

  if (input.idempotencyKey) {
    const existing = data.entries.find((e) => e.idempotencyKey === input.idempotencyKey);
    if (existing) {
      return { entry: existing, duplicate: true };
    }
  }

  const now = new Date().toISOString();
  const pendingAmount = computePendingAmount(totalAgreedAmount, amountReceived);
  const status = computeWorkStatus(totalAgreedAmount, amountReceived);
  const customerId = deriveCustomerId(userId, customerName, data.entries);

  const entry: WorkEntry = {
    id: crypto.randomUUID(),
    userId,
    customerId,
    customerName,
    workDescription,
    quantity:
      input.quantity !== null && Number.isFinite(Number(input.quantity)) && Number(input.quantity) > 0
        ? Math.round(Number(input.quantity))
        : null,
    totalAgreedAmount,
    amountReceived,
    pendingAmount,
    status,
    workDate: input.workDate || now.slice(0, 10),
    language: input.language,
    idempotencyKey: input.idempotencyKey,
    createdAt: now,
    updatedAt: now,
  };

  data.entries.push(entry);

  if (amountReceived > 0) {
    const payment: PaymentTransaction = {
      id: crypto.randomUUID(),
      userId,
      entryId: entry.id,
      customerId,
      customerName: entry.customerName,
      workDescription: entry.workDescription,
      amount: amountReceived,
      type: 'INITIAL_ADVANCE',
      paidAt: entry.workDate,
      idempotencyKey: input.idempotencyKey ? `${input.idempotencyKey}-init` : undefined,
      createdAt: now,
    };
    data.payments.push(payment);
  }

  writePersistedForUser(userId, data);
  return { entry, duplicate: false };
}

export interface AddPaymentInput {
  entryId: string;
  amount: number;
  paidAt: string;
  note?: string;
  idempotencyKey?: string;
}

export function addPaymentToEntry(
  userId: string,
  input: AddPaymentInput,
): {
  entry: WorkEntry;
  payment: PaymentTransaction;
  previousReceived: number;
  duplicate: boolean;
} {
  const amount = Number(input.amount);
  if (!Number.isFinite(amount) || amount <= 0) {
    throw new Error('Payment amount must be greater than zero.');
  }

  const data = readPersistedForUser(userId);
  const entryIndex = data.entries.findIndex(
    (e) => e.id === input.entryId && (!e.userId || e.userId === userId),
  );
  if (entryIndex === -1) {
    throw new Error('Work record not found.');
  }

  const existingEntry = data.entries[entryIndex];

  if (input.idempotencyKey) {
    const duplicatePayment = data.payments.find((p) => p.idempotencyKey === input.idempotencyKey);
    if (duplicatePayment) {
      return {
        entry: existingEntry,
        payment: duplicatePayment,
        previousReceived: Math.max(0, existingEntry.amountReceived - duplicatePayment.amount),
        duplicate: true,
      };
    }
  }

  if (amount > existingEntry.pendingAmount) {
    throw new Error('Payment amount exceeds remaining pending balance.');
  }

  const now = new Date().toISOString();
  const previousReceived = existingEntry.amountReceived;
  const newReceived = Math.round((previousReceived + amount) * 100) / 100;
  const newPending = computePendingAmount(existingEntry.totalAgreedAmount, newReceived);
  const newStatus = computeWorkStatus(existingEntry.totalAgreedAmount, newReceived);
  const customerId =
    existingEntry.customerId || deriveCustomerId(userId, existingEntry.customerName, data.entries);

  const updatedEntry: WorkEntry = {
    ...existingEntry,
    userId,
    customerId,
    amountReceived: newReceived,
    pendingAmount: newPending,
    status: newStatus,
    updatedAt: now,
  };

  const payment: PaymentTransaction = {
    id: crypto.randomUUID(),
    userId,
    entryId: existingEntry.id,
    customerId,
    customerName: existingEntry.customerName,
    workDescription: existingEntry.workDescription,
    amount,
    type: 'ADDITIONAL_PAYMENT',
    paidAt: input.paidAt || now.slice(0, 10),
    note: input.note?.trim() || undefined,
    idempotencyKey: input.idempotencyKey,
    createdAt: now,
  };

  data.entries[entryIndex] = updatedEntry;
  data.payments.push(payment);
  writePersistedForUser(userId, data);

  return { entry: updatedEntry, payment, previousReceived, duplicate: false };
}

export interface CreateExpenseInput {
  category: ExpenseCategory;
  description: string;
  amount: number;
  expenseDate: string;
  paymentMethod?: string;
  language: ActiveLanguage;
  idempotencyKey?: string;
}

export function createExpense(
  userId: string,
  input: CreateExpenseInput,
): {
  expense: BusinessExpense;
  duplicate: boolean;
} {
  const description = input.description.trim();
  const amount = Number(input.amount);
  const category = VALID_EXPENSE_CATEGORIES.has(input.category) ? input.category : 'OTHER';

  if (!description) {
    throw new Error('Expense description is required.');
  }
  if (!Number.isFinite(amount) || amount <= 0) {
    throw new Error('Expense amount must be greater than zero.');
  }

  const data = readPersistedForUser(userId);

  if (input.idempotencyKey) {
    const existing = data.expenses.find((ex) => ex.idempotencyKey === input.idempotencyKey);
    if (existing) {
      return { expense: existing, duplicate: true };
    }
  }

  const now = new Date().toISOString();
  const expense: BusinessExpense = {
    id: crypto.randomUUID(),
    userId,
    category,
    description,
    amount: Math.round(amount * 100) / 100,
    expenseDate: input.expenseDate || now.slice(0, 10),
    paymentMethod: input.paymentMethod?.trim() || undefined,
    language: input.language,
    idempotencyKey: input.idempotencyKey,
    createdAt: now,
    updatedAt: now,
  };

  data.expenses.push(expense);
  writePersistedForUser(userId, data);
  return { expense, duplicate: false };
}

export interface UpdateExpenseInput {
  id: string;
  category: ExpenseCategory;
  description: string;
  amount: number;
  expenseDate: string;
  paymentMethod?: string;
}

export function updateExpense(userId: string, input: UpdateExpenseInput): BusinessExpense {
  const description = input.description.trim();
  const amount = Number(input.amount);
  const category = VALID_EXPENSE_CATEGORIES.has(input.category) ? input.category : 'OTHER';

  if (!description) {
    throw new Error('Expense description is required.');
  }
  if (!Number.isFinite(amount) || amount <= 0) {
    throw new Error('Expense amount must be greater than zero.');
  }

  const data = readPersistedForUser(userId);
  const index = data.expenses.findIndex(
    (ex) => ex.id === input.id && (!ex.userId || ex.userId === userId),
  );
  if (index === -1) {
    throw new Error('Expense record not found.');
  }

  const existing = data.expenses[index];
  const updated: BusinessExpense = {
    ...existing,
    userId,
    category,
    description,
    amount: Math.round(amount * 100) / 100,
    expenseDate: input.expenseDate || existing.expenseDate,
    paymentMethod: input.paymentMethod?.trim() || undefined,
    updatedAt: new Date().toISOString(),
  };

  data.expenses[index] = updated;
  writePersistedForUser(userId, data);
  return updated;
}

export function deleteExpense(userId: string, id: string): string {
  const data = readPersistedForUser(userId);
  const index = data.expenses.findIndex(
    (ex) => ex.id === id && (!ex.userId || ex.userId === userId),
  );
  if (index === -1) {
    throw new Error('Expense record not found.');
  }
  data.expenses.splice(index, 1);
  writePersistedForUser(userId, data);
  return id;
}

export function resetDiary(userId: string): void {
  writePersistedForUser(userId, { entries: [], payments: [], expenses: [] });
}
