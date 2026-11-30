import { useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, Edit3, Volume2 } from 'lucide-react';
import {
  formatReadableDate,
  formatRupees,
  getExpenseCategoryLabel,
  getTranslations,
} from '../i18n/translations.ts';
import type { ActiveLanguage, ExpenseCategory, WorkEntry } from '../types.ts';
import { SpokenReadoutBox } from './SpokenReadoutBox.tsx';

const EXPENSE_CATEGORIES: ExpenseCategory[] = [
  'THREAD_AND_NEEDLES',
  'FABRIC_AND_MATERIALS',
  'ELECTRICITY',
  'MACHINE_MAINTENANCE',
  'TRANSPORTATION',
  'PACKAGING',
  'OTHER',
];

export type PendingConfirmation =
  | {
      kind: 'NEW_WORK';
      customerName: string;
      workDescription: string;
      quantity: number | null;
      totalAgreedAmount: number;
      amountReceived: number;
      workDate: string;
      advanceNotMentioned?: boolean;
    }
  | {
      kind: 'ADDITIONAL_PAYMENT';
      entry: WorkEntry;
      additionalPaymentAmount: number;
      paidAt: string;
    }
  | {
      kind: 'EXPENSE';
      category: ExpenseCategory;
      description: string;
      amount: number;
      expenseDate: string;
      paymentMethod?: string;
    };

interface ConfirmationViewProps {
  language: ActiveLanguage;
  confirmation: PendingConfirmation;
  isSaving: boolean;
  errorMessage: string | null;
  speech: {
    hasMatchingVoice: boolean;
    isSpeaking: boolean;
    speak: (text: string) => void;
    stop: () => void;
  };
  onConfirmNewWork: (data: {
    customerName: string;
    workDescription: string;
    quantity: number | null;
    totalAgreedAmount: number;
    amountReceived: number;
    workDate: string;
  }) => void;
  onConfirmAdditionalPayment: (data: {
    entryId: string;
    amount: number;
    paidAt: string;
  }) => void;
  onConfirmExpense: (data: {
    category: ExpenseCategory;
    description: string;
    amount: number;
    expenseDate: string;
    paymentMethod?: string;
  }) => void;
}

export function ConfirmationView({
  language,
  confirmation,
  isSaving,
  errorMessage,
  speech,
  onConfirmNewWork,
  onConfirmAdditionalPayment,
  onConfirmExpense,
}: ConfirmationViewProps) {
  const t = getTranslations(language);
  const [isEditing, setIsEditing] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  // New work editable state
  const [customerName, setCustomerName] = useState(
    confirmation.kind === 'NEW_WORK'
      ? confirmation.customerName
      : confirmation.kind === 'ADDITIONAL_PAYMENT'
        ? confirmation.entry.customerName
        : '',
  );
  const [workDescription, setWorkDescription] = useState(
    confirmation.kind === 'NEW_WORK'
      ? confirmation.workDescription
      : confirmation.kind === 'ADDITIONAL_PAYMENT'
        ? confirmation.entry.workDescription
        : '',
  );
  const [quantityStr, setQuantityStr] = useState(
    confirmation.kind === 'NEW_WORK' && confirmation.quantity !== null
      ? String(confirmation.quantity)
      : '',
  );
  const [totalStr, setTotalStr] = useState(
    confirmation.kind === 'NEW_WORK' ? String(confirmation.totalAgreedAmount) : '',
  );
  const [receivedStr, setReceivedStr] = useState(
    confirmation.kind === 'NEW_WORK' ? String(confirmation.amountReceived) : '',
  );
  const [dateStr, setDateStr] = useState(
    confirmation.kind === 'NEW_WORK'
      ? confirmation.workDate
      : confirmation.kind === 'ADDITIONAL_PAYMENT'
        ? confirmation.paidAt
        : confirmation.expenseDate,
  );

  // Additional payment editable state
  const [additionalStr, setAdditionalStr] = useState(
    confirmation.kind === 'ADDITIONAL_PAYMENT' ? String(confirmation.additionalPaymentAmount) : '',
  );

  // Business expense editable state
  const [expenseCategory, setExpenseCategory] = useState<ExpenseCategory>(
    confirmation.kind === 'EXPENSE' ? confirmation.category : 'OTHER',
  );
  const [expenseDescription, setExpenseDescription] = useState(
    confirmation.kind === 'EXPENSE' ? confirmation.description : '',
  );
  const [expenseAmountStr, setExpenseAmountStr] = useState(
    confirmation.kind === 'EXPENSE' ? String(confirmation.amount) : '',
  );
  const [paymentMethod, setPaymentMethod] = useState(
    confirmation.kind === 'EXPENSE' ? confirmation.paymentMethod ?? '' : '',
  );

  // Application-logic financial calculations (never delegated to AI)
  const parsedTotal = Math.max(0, Number(totalStr) || 0);
  const parsedReceived = Math.max(0, Number(receivedStr) || 0);
  const computedWorkPending = Math.max(0, parsedTotal - parsedReceived);

  const parsedAdditional = Math.max(0, Number(additionalStr) || 0);
  const newTotalReceivedForPayment =
    confirmation.kind === 'ADDITIONAL_PAYMENT'
      ? confirmation.entry.amountReceived + parsedAdditional
      : 0;
  const computedPaymentPending =
    confirmation.kind === 'ADDITIONAL_PAYMENT'
      ? Math.max(0, confirmation.entry.totalAgreedAmount - newTotalReceivedForPayment)
      : 0;

  const parsedExpenseAmount = Math.max(0, Number(expenseAmountStr) || 0);

  const spokenText = useMemo(() => {
    if (confirmation.kind === 'NEW_WORK') {
      return t.spokenWorkConfirmation({
        customer: customerName || '—',
        work: workDescription || '—',
        total: parsedTotal,
        received: parsedReceived,
        pending: computedWorkPending,
      });
    }
    if (confirmation.kind === 'EXPENSE') {
      return t.spokenExpenseConfirmation({
        categoryLabel: getExpenseCategoryLabel(expenseCategory, t),
        description: expenseDescription || '—',
        amount: parsedExpenseAmount,
        date: formatReadableDate(dateStr, language),
      });
    }
    return t.spokenPaymentConfirmation({
      customer: confirmation.entry.customerName,
      additional: parsedAdditional,
      totalReceived: newTotalReceivedForPayment,
      pending: computedPaymentPending,
    });
  }, [
    confirmation,
    customerName,
    workDescription,
    parsedTotal,
    parsedReceived,
    computedWorkPending,
    parsedAdditional,
    newTotalReceivedForPayment,
    computedPaymentPending,
    expenseCategory,
    expenseDescription,
    parsedExpenseAmount,
    dateStr,
    language,
    t,
  ]);

  const hasAutoSpokenRef = useRef(false);
  useEffect(() => {
    if (!hasAutoSpokenRef.current) {
      hasAutoSpokenRef.current = true;
      speech.speak(spokenText);
    }
  }, [speech, spokenText]);

  const handleConfirm = () => {
    setLocalError(null);
    if (confirmation.kind === 'NEW_WORK') {
      if (!customerName.trim() || !workDescription.trim()) {
        setLocalError(t.validationErrorRequired);
        return;
      }
      if (parsedTotal <= 0 || parsedReceived < 0 || parsedReceived > parsedTotal) {
        setLocalError(t.validationErrorAmounts);
        return;
      }
      const parsedQty = quantityStr.trim() ? Number(quantityStr) : null;
      onConfirmNewWork({
        customerName: customerName.trim(),
        workDescription: workDescription.trim(),
        quantity: parsedQty && Number.isFinite(parsedQty) && parsedQty > 0 ? Math.round(parsedQty) : null,
        totalAgreedAmount: parsedTotal,
        amountReceived: parsedReceived,
        workDate: dateStr,
      });
    } else if (confirmation.kind === 'EXPENSE') {
      if (!expenseDescription.trim() || parsedExpenseAmount <= 0) {
        setLocalError(t.validationErrorRequired);
        return;
      }
      onConfirmExpense({
        category: expenseCategory,
        description: expenseDescription.trim(),
        amount: parsedExpenseAmount,
        expenseDate: dateStr,
        paymentMethod: paymentMethod.trim() || undefined,
      });
    } else {
      if (parsedAdditional <= 0 || parsedAdditional > confirmation.entry.pendingAmount) {
        setLocalError(t.validationErrorAmounts);
        return;
      }
      onConfirmAdditionalPayment({
        entryId: confirmation.entry.id,
        amount: parsedAdditional,
        paidAt: dateStr,
      });
    }
  };

  const title =
    confirmation.kind === 'NEW_WORK'
      ? t.confirmWorkTitle
      : confirmation.kind === 'EXPENSE'
        ? t.confirmExpenseTitle
        : t.confirmPaymentTitle;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-xl font-bold text-[#1F122B]">{title}</h3>
        <button
          type="button"
          onClick={() => setIsEditing((prev) => !prev)}
          className="min-h-[44px] px-3.5 py-2 rounded-xl border border-[#D4C5E6] bg-white hover:border-[#4A1D6B] text-[#4A1D6B] font-semibold text-sm flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Edit3 className="w-4 h-4" />
          <span>{isEditing ? t.doneEditingBtn : t.editDetailsBtn}</span>
        </button>
      </div>

      <SpokenReadoutBox
        text={spokenText}
        isSpeaking={speech.isSpeaking}
        hasMatchingVoice={speech.hasMatchingVoice}
        onSpeak={() => speech.speak(spokenText)}
        onStop={speech.stop}
        t={t}
      />

      {confirmation.kind === 'NEW_WORK' ? (
        <div className="rounded-2xl bg-white border border-[#E6DFEE] p-4 sm:p-5 space-y-4">
          {isEditing ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-[#4B3F59] mb-1.5">
                  {t.customerLabel}
                </label>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full min-h-[48px] px-3.5 py-2.5 rounded-xl border border-[#CFC2DF] bg-[#FAF8F5] text-base font-medium text-[#1F122B] focus:outline-2 focus:outline-[#4A1D6B]"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-[#4B3F59] mb-1.5">
                  {t.dateLabel}
                </label>
                <input
                  type="date"
                  value={dateStr}
                  onChange={(e) => setDateStr(e.target.value)}
                  className="w-full min-h-[48px] px-3.5 py-2.5 rounded-xl border border-[#CFC2DF] bg-[#FAF8F5] text-base font-medium text-[#1F122B] focus:outline-2 focus:outline-[#4A1D6B]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm font-semibold text-[#4B3F59] mb-1.5">
                  {t.workCompletedLabel}
                </label>
                <input
                  type="text"
                  value={workDescription}
                  onChange={(e) => setWorkDescription(e.target.value)}
                  className="w-full min-h-[48px] px-3.5 py-2.5 rounded-xl border border-[#CFC2DF] bg-[#FAF8F5] text-base font-medium text-[#1F122B] focus:outline-2 focus:outline-[#4A1D6B]"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-[#4B3F59] mb-1.5">
                  {t.quantityLabel}
                </label>
                <input
                  type="number"
                  min={1}
                  inputMode="numeric"
                  value={quantityStr}
                  onChange={(e) => setQuantityStr(e.target.value)}
                  placeholder="—"
                  className="w-full min-h-[48px] px-3.5 py-2.5 rounded-xl border border-[#CFC2DF] bg-[#FAF8F5] text-base font-medium text-[#1F122B] tabular-nums focus:outline-2 focus:outline-[#4A1D6B]"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-[#4B3F59] mb-1.5">
                  {t.totalAmountLabel} (₹)
                </label>
                <input
                  type="number"
                  min={1}
                  inputMode="numeric"
                  value={totalStr}
                  onChange={(e) => setTotalStr(e.target.value)}
                  className="w-full min-h-[48px] px-3.5 py-2.5 rounded-xl border border-[#CFC2DF] bg-[#FAF8F5] text-base font-bold text-[#1F122B] tabular-nums focus:outline-2 focus:outline-[#4A1D6B]"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-[#4B3F59] mb-1.5">
                  {t.moneyReceivedLabel} (₹)
                </label>
                <input
                  type="number"
                  min={0}
                  inputMode="numeric"
                  value={receivedStr}
                  onChange={(e) => setReceivedStr(e.target.value)}
                  className="w-full min-h-[48px] px-3.5 py-2.5 rounded-xl border border-[#CFC2DF] bg-[#FAF8F5] text-base font-bold text-[#1F122B] tabular-nums focus:outline-2 focus:outline-[#4A1D6B]"
                />
              </div>
              <div className="flex flex-col justify-end">
                <div className="min-h-[48px] px-3.5 py-2.5 rounded-xl bg-[#FDF6E2] border border-[#F2D98D] flex items-center justify-between">
                  <span className="text-sm font-semibold text-[#6E4700]">{t.moneyRemainingLabel}</span>
                  <span className="text-lg font-bold text-[#4A2E00] tabular-nums">
                    {formatRupees(computedWorkPending)}
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-y-3 gap-x-4 text-sm sm:text-base">
                <div>
                  <p className="text-xs font-medium text-[#6A5B7A]">{t.customerLabel}</p>
                  <p className="font-bold text-[#1F122B] text-lg">{customerName}</p>
                </div>
                <div>
                  <p className="text-xs font-medium text-[#6A5B7A]">{t.dateLabel}</p>
                  <p className="font-semibold text-[#1F122B]">
                    {formatReadableDate(dateStr, language)}
                  </p>
                </div>
                <div className="col-span-2">
                  <p className="text-xs font-medium text-[#6A5B7A]">{t.workCompletedLabel}</p>
                  <p className="font-bold text-[#1F122B] text-lg">
                    {workDescription}
                    {quantityStr ? ` (${quantityStr})` : ''}
                  </p>
                </div>
              </div>

              <div className="pt-3 border-t border-[#EBE5F2] grid grid-cols-3 gap-3">
                <div className="rounded-xl bg-[#FAF8F5] p-3">
                  <p className="text-xs text-[#6A5B7A]">{t.totalAmountLabel}</p>
                  <p className="mt-1 text-lg sm:text-xl font-bold text-[#1F122B] tabular-nums">
                    {formatRupees(parsedTotal)}
                  </p>
                </div>
                <div className="rounded-xl bg-[#EEF8F2] p-3">
                  <p className="text-xs text-[#19643A]">{t.moneyReceivedLabel}</p>
                  <p className="mt-1 text-lg sm:text-xl font-bold text-[#14532D] tabular-nums">
                    {formatRupees(parsedReceived)}
                  </p>
                </div>
                <div className="rounded-xl bg-[#FDF6E2] p-3">
                  <p className="text-xs text-[#734A00]">{t.moneyRemainingLabel}</p>
                  <p className="mt-1 text-lg sm:text-xl font-bold text-[#5C3A00] tabular-nums">
                    {formatRupees(computedWorkPending)}
                  </p>
                </div>
              </div>

              {confirmation.advanceNotMentioned && (
                <p className="text-xs text-[#5C4E69] bg-[#FAF8F5] rounded-xl px-3 py-2 border border-[#EBE5F2]">
                  {t.advanceDefaultNote}
                </p>
              )}
            </>
          )}
        </div>
      ) : confirmation.kind === 'EXPENSE' ? (
        <div className="rounded-2xl bg-white border border-[#E6DFEE] p-4 sm:p-5 space-y-4">
          {isEditing ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-[#4B3F59] mb-1.5">
                  {t.expenseCategoryLabel}
                </label>
                <select
                  value={expenseCategory}
                  onChange={(e) => setExpenseCategory(e.target.value as ExpenseCategory)}
                  className="w-full min-h-[48px] px-3.5 py-2.5 rounded-xl border border-[#CFC2DF] bg-[#FAF8F5] text-base font-medium text-[#1F122B] focus:outline-2 focus:outline-[#4A1D6B]"
                >
                  {EXPENSE_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {getExpenseCategoryLabel(cat, t)}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-[#4B3F59] mb-1.5">
                  {t.dateLabel}
                </label>
                <input
                  type="date"
                  value={dateStr}
                  onChange={(e) => setDateStr(e.target.value)}
                  className="w-full min-h-[48px] px-3.5 py-2.5 rounded-xl border border-[#CFC2DF] bg-[#FAF8F5] text-base font-medium text-[#1F122B] focus:outline-2 focus:outline-[#4A1D6B]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm font-semibold text-[#4B3F59] mb-1.5">
                  {t.expenseDescriptionLabel}
                </label>
                <input
                  type="text"
                  value={expenseDescription}
                  onChange={(e) => setExpenseDescription(e.target.value)}
                  className="w-full min-h-[48px] px-3.5 py-2.5 rounded-xl border border-[#CFC2DF] bg-[#FAF8F5] text-base font-medium text-[#1F122B] focus:outline-2 focus:outline-[#4A1D6B]"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-[#4B3F59] mb-1.5">
                  {t.expenseAmountLabel} (₹)
                </label>
                <input
                  type="number"
                  min={1}
                  inputMode="numeric"
                  value={expenseAmountStr}
                  onChange={(e) => setExpenseAmountStr(e.target.value)}
                  className="w-full min-h-[48px] px-3.5 py-2.5 rounded-xl border border-[#CFC2DF] bg-[#FAF8F5] text-base font-bold text-[#1F122B] tabular-nums focus:outline-2 focus:outline-[#4A1D6B]"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-[#4B3F59] mb-1.5">
                  {t.paymentMethodLabel}
                </label>
                <input
                  type="text"
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  placeholder={t.paymentMethodOptionalPlaceholder}
                  className="w-full min-h-[48px] px-3.5 py-2.5 rounded-xl border border-[#CFC2DF] bg-[#FAF8F5] text-base font-medium text-[#1F122B] focus:outline-2 focus:outline-[#4A1D6B]"
                />
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-y-3 gap-x-4 text-sm sm:text-base">
                <div>
                  <p className="text-xs font-medium text-[#6A5B7A]">{t.expenseCategoryLabel}</p>
                  <p className="font-bold text-[#4A1D6B] text-base">
                    {getExpenseCategoryLabel(expenseCategory, t)}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-medium text-[#6A5B7A]">{t.dateLabel}</p>
                  <p className="font-semibold text-[#1F122B]">
                    {formatReadableDate(dateStr, language)}
                  </p>
                </div>
                <div className="col-span-2">
                  <p className="text-xs font-medium text-[#6A5B7A]">{t.expenseDescriptionLabel}</p>
                  <p className="font-bold text-[#1F122B] text-lg">{expenseDescription}</p>
                </div>
                {paymentMethod.trim() && (
                  <div className="col-span-2">
                    <p className="text-xs font-medium text-[#6A5B7A]">{t.paymentMethodLabel}</p>
                    <p className="font-medium text-[#4B3F59]">{paymentMethod}</p>
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-[#EBE5F2]">
                <div className="rounded-xl bg-[#FDF2F2] border border-[#FECACA] p-3.5 flex items-center justify-between">
                  <span className="text-sm font-semibold text-[#991B1B]">{t.expenseAmountLabel}</span>
                  <span className="text-2xl font-bold text-[#991B1B] tabular-nums">
                    {formatRupees(parsedExpenseAmount)}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="rounded-2xl bg-white border border-[#E6DFEE] p-4 sm:p-5 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-[#6A5B7A]">{t.customerLabel}</p>
              <p className="text-xl font-bold text-[#1F122B]">{confirmation.entry.customerName}</p>
              <p className="text-sm text-[#5C4E69] mt-0.5">{confirmation.entry.workDescription}</p>
            </div>
            <div className="text-right">
              <p className="text-xs font-medium text-[#6A5B7A]">{t.totalAmountLabel}</p>
              <p className="text-lg font-bold text-[#1F122B] tabular-nums">
                {formatRupees(confirmation.entry.totalAgreedAmount)}
              </p>
            </div>
          </div>

          {isEditing && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-[#EBE5F2]">
              <div>
                <label className="block text-sm font-semibold text-[#4B3F59] mb-1.5">
                  {t.additionalPaymentLabel} (₹)
                </label>
                <input
                  type="number"
                  min={1}
                  max={confirmation.entry.pendingAmount}
                  inputMode="numeric"
                  value={additionalStr}
                  onChange={(e) => setAdditionalStr(e.target.value)}
                  className="w-full min-h-[48px] px-3.5 py-2.5 rounded-xl border border-[#CFC2DF] bg-[#FAF8F5] text-base font-bold text-[#1F122B] tabular-nums focus:outline-2 focus:outline-[#4A1D6B]"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-[#4B3F59] mb-1.5">
                  {t.dateLabel}
                </label>
                <input
                  type="date"
                  value={dateStr}
                  onChange={(e) => setDateStr(e.target.value)}
                  className="w-full min-h-[48px] px-3.5 py-2.5 rounded-xl border border-[#CFC2DF] bg-[#FAF8F5] text-base font-medium text-[#1F122B] focus:outline-2 focus:outline-[#4A1D6B]"
                />
              </div>
            </div>
          )}

          <div className="pt-3 border-t border-[#EBE5F2] grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-xl bg-[#FAF8F5] p-3">
              <p className="text-xs text-[#6A5B7A]">{t.previousReceivedLabel}</p>
              <p className="mt-1 text-base sm:text-lg font-bold text-[#1F122B] tabular-nums">
                {formatRupees(confirmation.entry.amountReceived)}
              </p>
            </div>
            <div className="rounded-xl bg-[#F5F0FA] p-3">
              <p className="text-xs text-[#4A1D6B]">{t.additionalPaymentLabel}</p>
              <p className="mt-1 text-base sm:text-lg font-bold text-[#4A1D6B] tabular-nums">
                +{formatRupees(parsedAdditional)}
              </p>
            </div>
            <div className="rounded-xl bg-[#EEF8F2] p-3">
              <p className="text-xs text-[#19643A]">{t.newTotalReceivedLabel}</p>
              <p className="mt-1 text-base sm:text-lg font-bold text-[#14532D] tabular-nums">
                {formatRupees(newTotalReceivedForPayment)}
              </p>
            </div>
            <div className="rounded-xl bg-[#FDF6E2] p-3">
              <p className="text-xs text-[#734A00]">{t.moneyRemainingLabel}</p>
              <p className="mt-1 text-base sm:text-lg font-bold text-[#5C3A00] tabular-nums">
                {formatRupees(computedPaymentPending)}
              </p>
            </div>
          </div>
        </div>
      )}

      {(localError || errorMessage) && (
        <div
          role="alert"
          className="px-4 py-3 rounded-2xl bg-[#FEF2F2] border border-[#FECACA] text-sm font-semibold text-[#991B1B]"
        >
          {localError || errorMessage}
        </div>
      )}

      {/* Three Clear Actions: Confirm & Save, Edit Details, Listen Again */}
      <div className="flex flex-col gap-3 pt-1">
        <button
          type="button"
          disabled={isSaving}
          onClick={handleConfirm}
          className="w-full min-h-[56px] px-6 py-3.5 rounded-2xl bg-[#F5B700] hover:bg-[#E0A600] disabled:opacity-60 text-[#27103A] font-bold text-lg flex items-center justify-center gap-2.5 shadow-sm transition-all cursor-pointer"
        >
          <CheckCircle2 className="w-5 h-5" />
          <span>{isSaving ? t.savingBtn : t.confirmAndSaveBtn}</span>
        </button>

        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            disabled={isSaving}
            onClick={() => setIsEditing((prev) => !prev)}
            className="min-h-[48px] px-4 py-2.5 rounded-2xl bg-white border border-[#D4C5E6] hover:border-[#4A1D6B] text-[#4A1D6B] font-semibold text-sm sm:text-base flex items-center justify-center gap-2 cursor-pointer"
          >
            <Edit3 className="w-4 h-4" />
            <span>{isEditing ? t.doneEditingBtn : t.editDetailsBtn}</span>
          </button>

          <button
            type="button"
            disabled={isSaving}
            onClick={() => speech.speak(spokenText)}
            className="min-h-[48px] px-4 py-2.5 rounded-2xl bg-white border border-[#D4C5E6] hover:border-[#4A1D6B] text-[#4A1D6B] font-semibold text-sm sm:text-base flex items-center justify-center gap-2 cursor-pointer"
          >
            <Volume2 className="w-4 h-4" />
            <span>{t.listenAgainBtn}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

