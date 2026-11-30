import { useState } from 'react';
import {
  Edit3,
  Keyboard,
  Mic,
  Receipt,
  Trash2,
  X,
} from 'lucide-react';
import { deleteExpense, updateExpense } from '../api/client.ts';
import {
  formatReadableDate,
  formatRupees,
  getExpenseCategoryLabel,
  getTranslations,
} from '../i18n/translations.ts';
import type {
  ActiveLanguage,
  BusinessExpense,
  DiaryState,
  ExpenseCategory,
} from '../types.ts';
import { SummaryScreen } from './SummaryScreen.tsx';

const EXPENSE_CATEGORIES: ExpenseCategory[] = [
  'THREAD_AND_NEEDLES',
  'FABRIC_AND_MATERIALS',
  'ELECTRICITY',
  'MACHINE_MAINTENANCE',
  'TRANSPORTATION',
  'PACKAGING',
  'OTHER',
];

interface BusinessFinancesDashboardProps {
  language: ActiveLanguage;
  diary: DiaryState;
  speech: {
    hasMatchingVoice: boolean;
    isSpeaking: boolean;
    speak: (text: string) => void;
    stop: () => void;
  };
  onOpenExpenseVoice: () => void;
  onOpenExpenseManual: () => void;
  onDiaryUpdated: (diary: DiaryState, toastMessage: string) => void;
}

export function BusinessFinancesDashboard({
  language,
  diary,
  speech,
  onOpenExpenseVoice,
  onOpenExpenseManual,
  onDiaryUpdated,
}: BusinessFinancesDashboardProps) {
  const t = getTranslations(language);
  const { totals, expenses } = diary;

  const [editingExpense, setEditingExpense] = useState<BusinessExpense | null>(null);
  const [editCategory, setEditCategory] = useState<ExpenseCategory>('OTHER');
  const [editDescription, setEditDescription] = useState('');
  const [editAmount, setEditAmount] = useState('');
  const [editDate, setEditDate] = useState('');
  const [editPaymentMethod, setEditPaymentMethod] = useState('');
  const [editError, setEditError] = useState<string | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);

  const [deletingExpense, setDeletingExpense] = useState<BusinessExpense | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const startEdit = (expense: BusinessExpense) => {
    setEditError(null);
    setEditingExpense(expense);
    setEditCategory(expense.category);
    setEditDescription(expense.description);
    setEditAmount(String(expense.amount));
    setEditDate(expense.expenseDate);
    setEditPaymentMethod(expense.paymentMethod ?? '');
  };

  const handleSaveEdit = async () => {
    if (!editingExpense || isUpdating) return;
    const amt = Number(editAmount);
    if (!editDescription.trim() || !Number.isFinite(amt) || amt <= 0) {
      setEditError(t.validationErrorRequired);
      return;
    }
    setIsUpdating(true);
    setEditError(null);
    try {
      const res = await updateExpense(editingExpense.id, {
        category: editCategory,
        description: editDescription.trim(),
        amount: amt,
        expenseDate: editDate || editingExpense.expenseDate,
        paymentMethod: editPaymentMethod.trim() || undefined,
      });
      setEditingExpense(null);
      onDiaryUpdated(res.diary, t.expenseUpdatedMsg);
    } catch (err) {
      setEditError(err instanceof Error ? err.message : t.serviceErrorTitle);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingExpense || isDeleting) return;
    setIsDeleting(true);
    setActionError(null);
    try {
      const res = await deleteExpense(deletingExpense.id);
      setDeletingExpense(null);
      onDiaryUpdated(res.diary, t.expenseDeletedMsg);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : t.serviceErrorTitle);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#1F122B]">
            {t.businessFinancesTitle}
          </h1>
          <p className="text-sm text-[#5C4E69] mt-0.5">{t.businessFinancesSubtitle}</p>
        </div>

        {/* Independent Add Expense Buttons */}
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onOpenExpenseVoice}
            className="min-h-[48px] px-4 py-2.5 rounded-2xl bg-[#F5B700] hover:bg-[#E0A600] text-[#27103A] font-bold text-sm flex items-center gap-2 shadow-xs cursor-pointer"
          >
            <Mic className="w-4 h-4" />
            <span>{t.addExpenseVoiceBtn}</span>
          </button>

          <button
            type="button"
            onClick={onOpenExpenseManual}
            className="min-h-[48px] px-4 py-2.5 rounded-2xl bg-white border border-[#D4C5E6] hover:border-[#4A1D6B] text-[#4A1D6B] font-semibold text-sm flex items-center gap-2 cursor-pointer"
          >
            <Keyboard className="w-4 h-4" />
            <span>{t.addExpenseManualBtn}</span>
          </button>
        </div>
      </div>

      {/* 6 Required Business Owner Financial Indicators */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* 1. Total Earnings / Agreed Work Value */}
        <div className="rounded-2xl bg-white border border-[#E6DFEE] p-5">
          <p className="text-sm font-medium text-[#5C4E69]">{t.ownerTotalEarningsLabel}</p>
          <p className="mt-2 text-2xl sm:text-3xl font-bold text-[#1F122B] tabular-nums">
            {formatRupees(totals.totalAgreed)}
          </p>
        </div>

        {/* 2. Total Money Received */}
        <div className="rounded-2xl bg-[#EEF8F2] border border-[#CBEBD7] p-5">
          <p className="text-sm font-medium text-[#19643A]">{t.ownerMoneyReceivedLabel}</p>
          <p className="mt-2 text-2xl sm:text-3xl font-bold text-[#14532D] tabular-nums">
            {formatRupees(totals.totalReceived)}
          </p>
        </div>

        {/* 3. Outstanding Receivables */}
        <div className="rounded-2xl bg-[#FDF6E2] border border-[#F2D98D] p-5">
          <p className="text-sm font-medium text-[#734A00]">{t.ownerOutstandingLabel}</p>
          <p className="mt-2 text-2xl sm:text-3xl font-bold text-[#5C3A00] tabular-nums">
            {formatRupees(totals.totalPending)}
          </p>
        </div>

        {/* 4. Total Business Expenses */}
        <div className="rounded-2xl bg-[#FEF2F2] border border-[#FECACA] p-5">
          <p className="text-sm font-medium text-[#991B1B]">{t.ownerTotalExpensesLabel}</p>
          <p className="mt-2 text-2xl sm:text-3xl font-bold text-[#7F1D1D] tabular-nums">
            {formatRupees(totals.totalExpenses)}
          </p>
        </div>

        {/* 5. Net Cash After Expenses */}
        <div className="rounded-2xl bg-[#F5F0FA] border border-[#D4C5E6] p-5">
          <p className="text-sm font-semibold text-[#4A1D6B]">{t.ownerNetCashLabel}</p>
          <p
            className={`mt-2 text-2xl sm:text-3xl font-bold tabular-nums ${
              totals.netCashAfterExpenses < 0 ? 'text-[#991B1B]' : 'text-[#4A1D6B]'
            }`}
          >
            {totals.netCashAfterExpenses < 0
              ? `-${formatRupees(Math.abs(totals.netCashAfterExpenses))}`
              : formatRupees(totals.netCashAfterExpenses)}
          </p>
          <p className="mt-1.5 text-xs text-[#5C4E69] leading-relaxed">{t.netCashNote}</p>
        </div>

        {/* 6. Estimated Profit (Explicitly Labeled as Estimated) */}
        <div className="rounded-2xl bg-[#4A1D6B] text-white p-5 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-semibold text-[#EADCF8]">{t.ownerEstimatedProfitLabel}</p>
            <span className="px-2.5 py-0.5 rounded-full bg-[#F5B700] text-[#27103A] text-[11px] font-bold">
              {t.estimatedProfitBadge}
            </span>
          </div>
          <p className="text-2xl sm:text-3xl font-bold tabular-nums">
            {totals.estimatedProfit < 0
              ? `-${formatRupees(Math.abs(totals.estimatedProfit))}`
              : formatRupees(totals.estimatedProfit)}
          </p>
          <p className="text-xs text-[#E4D6F5] leading-relaxed">{t.estimatedProfitNote}</p>
        </div>
      </section>

      {actionError && (
        <div
          role="alert"
          className="rounded-2xl bg-[#FEF2F2] border border-[#FECACA] px-4 py-3 text-sm font-semibold text-[#991B1B]"
        >
          {actionError}
        </div>
      )}

      {/* Business Expense History */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-xl font-bold text-[#1F122B]">{t.expenseHistoryTitle}</h2>
          <span className="text-xs font-semibold text-[#6A5B7A] bg-white border border-[#E6DFEE] px-3 py-1 rounded-full">
            {expenses.length}
          </span>
        </div>

        {expenses.length === 0 ? (
          <div className="rounded-3xl bg-white border border-[#E6DFEE] p-7 text-center space-y-3">
            <div className="w-12 h-12 mx-auto rounded-2xl bg-[#F5F0FA] text-[#4A1D6B] flex items-center justify-center">
              <Receipt className="w-6 h-6" />
            </div>
            <p className="text-base font-semibold text-[#4B3F59]">{t.noExpensesYet}</p>
            <div className="flex flex-wrap justify-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={onOpenExpenseVoice}
                className="min-h-[46px] px-5 py-2.5 rounded-2xl bg-[#F5B700] hover:bg-[#E0A600] text-[#27103A] font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
              >
                <Mic className="w-4 h-4" />
                <span>{t.addExpenseVoiceBtn}</span>
              </button>
              <button
                type="button"
                onClick={onOpenExpenseManual}
                className="min-h-[46px] px-5 py-2.5 rounded-2xl bg-white border border-[#D4C5E6] hover:border-[#4A1D6B] text-[#4A1D6B] font-semibold text-sm inline-flex items-center gap-2 cursor-pointer"
              >
                <Keyboard className="w-4 h-4" />
                <span>{t.addExpenseManualBtn}</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="rounded-3xl bg-white border border-[#E6DFEE] divide-y divide-[#F0EBF5]">
            {expenses.map((expense) => (
              <div
                key={expense.id}
                className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#F5F0FA] text-[#4A1D6B] text-xs font-bold">
                      {getExpenseCategoryLabel(expense.category, t)}
                    </span>
                    <span className="text-xs text-[#6A5B7A]">
                      {formatReadableDate(expense.expenseDate, language)}
                    </span>
                    {expense.paymentMethod && (
                      <span className="text-xs text-[#6A5B7A]">· {expense.paymentMethod}</span>
                    )}
                  </div>
                  <p className="text-base font-bold text-[#1F122B]">{expense.description}</p>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                  <p className="text-lg font-bold text-[#991B1B] tabular-nums">
                    -{formatRupees(expense.amount)}
                  </p>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => startEdit(expense)}
                      aria-label={t.editBtn}
                      className="min-h-[40px] px-3 py-1.5 rounded-xl bg-[#FAF8F5] border border-[#DFD5EB] hover:border-[#4A1D6B] text-[#4A1D6B] text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>{t.editBtn}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeletingExpense(expense)}
                      aria-label={t.deleteExpenseBtn}
                      className="min-h-[40px] px-3 py-1.5 rounded-xl bg-[#FEF2F2] border border-[#FECACA] hover:bg-[#FEE2E2] text-[#991B1B] text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>{t.deleteExpenseBtn}</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Monthly Summary & Spoken Summary / Backup Export */}
      <div className="pt-2 border-t border-[#E6DFEE]">
        <SummaryScreen language={language} entries={diary.entries} speech={speech} />
      </div>

      {/* Edit Expense Modal */}
      {editingExpense && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label={t.editExpenseTitle}
        >
          <div className="w-full max-w-md bg-[#FAF8F5] rounded-t-3xl sm:rounded-3xl border border-[#DFD5EB] shadow-xl overflow-hidden">
            <div className="px-5 py-4 bg-white border-b border-[#EBE5F2] flex items-center justify-between">
              <h3 className="text-lg font-bold text-[#1F122B]">{t.editExpenseTitle}</h3>
              <button
                type="button"
                onClick={() => setEditingExpense(null)}
                aria-label={t.closeBtn}
                className="min-h-[44px] min-w-[44px] rounded-xl bg-[#FAF8F5] text-[#4A1D6B] flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-[#4B3F59] mb-1">
                  {t.expenseCategoryLabel}
                </label>
                <select
                  value={editCategory}
                  onChange={(e) => setEditCategory(e.target.value as ExpenseCategory)}
                  className="w-full min-h-[48px] px-3.5 rounded-xl border border-[#CFC2DF] bg-white text-sm font-medium text-[#1F122B]"
                >
                  {EXPENSE_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {getExpenseCategoryLabel(cat, t)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#4B3F59] mb-1">
                  {t.expenseDescriptionLabel}
                </label>
                <input
                  type="text"
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  className="w-full min-h-[48px] px-3.5 rounded-xl border border-[#CFC2DF] bg-white text-sm text-[#1F122B]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-semibold text-[#4B3F59] mb-1">
                    {t.expenseAmountLabel} (₹)
                  </label>
                  <input
                    type="number"
                    min={1}
                    inputMode="numeric"
                    value={editAmount}
                    onChange={(e) => setEditAmount(e.target.value)}
                    className="w-full min-h-[48px] px-3.5 rounded-xl border border-[#CFC2DF] bg-white text-sm font-bold tabular-nums text-[#1F122B]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-[#4B3F59] mb-1">
                    {t.dateLabel}
                  </label>
                  <input
                    type="date"
                    value={editDate}
                    onChange={(e) => setEditDate(e.target.value)}
                    className="w-full min-h-[48px] px-3.5 rounded-xl border border-[#CFC2DF] bg-white text-sm text-[#1F122B]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#4B3F59] mb-1">
                  {t.paymentMethodLabel}
                </label>
                <input
                  type="text"
                  value={editPaymentMethod}
                  onChange={(e) => setEditPaymentMethod(e.target.value)}
                  placeholder={t.paymentMethodOptionalPlaceholder}
                  className="w-full min-h-[48px] px-3.5 rounded-xl border border-[#CFC2DF] bg-white text-sm text-[#1F122B]"
                />
              </div>

              {editError && (
                <p role="alert" className="text-sm font-semibold text-[#991B1B]">
                  {editError}
                </p>
              )}

              <div className="grid grid-cols-2 gap-3 pt-1">
                <button
                  type="button"
                  disabled={isUpdating}
                  onClick={() => setEditingExpense(null)}
                  className="min-h-[48px] rounded-2xl bg-white border border-[#D4C5E6] text-[#4A1D6B] font-semibold text-sm cursor-pointer"
                >
                  {t.cancelBtn}
                </button>
                <button
                  type="button"
                  disabled={isUpdating}
                  onClick={handleSaveEdit}
                  className="min-h-[48px] rounded-2xl bg-[#F5B700] hover:bg-[#E0A600] text-[#27103A] font-bold text-sm cursor-pointer"
                >
                  {isUpdating ? t.savingBtn : t.confirmAndSaveBtn}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      {deletingExpense && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={t.deleteExpenseConfirmTitle}
        >
          <div className="w-full max-w-sm bg-white rounded-3xl border border-[#E6DFEE] p-6 space-y-4 shadow-xl">
            <h3 className="text-lg font-bold text-[#1F122B]">{t.deleteExpenseConfirmTitle}</h3>
            <p className="text-sm text-[#5C4E69]">
              <strong className="text-[#1F122B]">{deletingExpense.description}</strong> (
              {formatRupees(deletingExpense.amount)}) — {t.deleteExpenseConfirmBody}
            </p>
            <div className="grid grid-cols-2 gap-3 pt-1">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setDeletingExpense(null)}
                className="min-h-[46px] rounded-2xl bg-[#FAF8F5] border border-[#DFD5EB] text-[#4A1D6B] font-semibold text-sm cursor-pointer"
              >
                {t.cancelBtn}
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={handleConfirmDelete}
                className="min-h-[46px] rounded-2xl bg-[#D92D20] hover:bg-[#B42318] text-white font-bold text-sm cursor-pointer"
              >
                {t.deleteConfirmYes}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
