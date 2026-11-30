import { useState } from 'react';
import {
  CheckCircle2,
  ChevronRight,
  Clock,
  Copy,
  IndianRupee,
  Plus,
  X,
} from 'lucide-react';
import {
  formatReadableDate,
  formatRupees,
  getStatusLabel,
  getTranslations,
} from '../i18n/translations.ts';
import type { ActiveLanguage, PaymentTransaction, WorkEntry, WorkStatus } from '../types.ts';

interface DiaryScreenProps {
  language: ActiveLanguage;
  entries: WorkEntry[];
  payments: PaymentTransaction[];
  initialTab?: 'work' | 'payments';
  onStartAddPayment: (entry: WorkEntry) => void;
  onOpenVoice: () => void;
}

function StatusIndicator({ status, label }: { status: WorkStatus; label: string }) {
  if (status === 'PAID') {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-bold text-[#14532D]">
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
        <span>{label}</span>
      </span>
    );
  }
  if (status === 'PARTIALLY_PAID') {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-bold text-[#4A1D6B]">
        <Clock className="w-3.5 h-3.5 shrink-0" />
        <span>{label}</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 text-xs font-bold text-[#734A00]">
      <Clock className="w-3.5 h-3.5 shrink-0" />
      <span>{label}</span>
    </span>
  );
}

export function DiaryScreen({
  language,
  entries,
  payments,
  initialTab = 'work',
  onStartAddPayment,
  onOpenVoice,
}: DiaryScreenProps) {
  const t = getTranslations(language);
  const [activeTab, setActiveTab] = useState<'work' | 'payments'>(initialTab);
  const [filter, setFilter] = useState<'all' | 'pending' | 'paid'>('all');
  const [selectedEntry, setSelectedEntry] = useState<WorkEntry | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filteredEntries = entries.filter((entry) => {
    if (filter === 'pending') return entry.pendingAmount > 0;
    if (filter === 'paid') return entry.status === 'PAID';
    return true;
  });

  const selectedEntryPayments = selectedEntry
    ? payments.filter((p) => p.entryId === selectedEntry.id)
    : [];

  const handleCopySummary = async (entry: WorkEntry) => {
    const summaryText = `${entry.customerName} — ${entry.workDescription}\n${t.totalAmountLabel}: ${formatRupees(entry.totalAgreedAmount)}\n${t.moneyReceivedLabel}: ${formatRupees(entry.amountReceived)}\n${t.moneyRemainingLabel}: ${formatRupees(entry.pendingAmount)}`;
    try {
      await navigator.clipboard.writeText(summaryText);
      setCopiedId(entry.id);
      window.setTimeout(() => setCopiedId(null), 2500);
    } catch {
      // Ignore clipboard failures silently
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <h1 className="text-2xl font-bold text-[#1F122B]">{t.diaryTitle}</h1>

        {/* Sub-view segmented tabs */}
        <div className="grid grid-cols-2 gap-1 p-1 bg-[#EFE9F5] rounded-2xl sm:w-auto">
          <button
            type="button"
            onClick={() => setActiveTab('work')}
            className={`min-h-[44px] px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer ${
              activeTab === 'work'
                ? 'bg-white text-[#4A1D6B] shadow-xs'
                : 'text-[#5C4E69] hover:text-[#1F122B]'
            }`}
          >
            {t.tabWorkRecords}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('payments')}
            className={`min-h-[44px] px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer ${
              activeTab === 'payments'
                ? 'bg-white text-[#4A1D6B] shadow-xs'
                : 'text-[#5C4E69] hover:text-[#1F122B]'
            }`}
          >
            {t.tabPaymentHistory}
          </button>
        </div>
      </div>

      {activeTab === 'work' ? (
        <>
          {/* Filter controls */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {(
              [
                { id: 'all', label: t.filterAll },
                { id: 'pending', label: t.filterPending },
                { id: 'paid', label: t.filterPaid },
              ] as const
            ).map((btn) => (
              <button
                key={btn.id}
                type="button"
                onClick={() => setFilter(btn.id)}
                className={`min-h-[42px] px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap shrink-0 border transition-colors cursor-pointer ${
                  filter === btn.id
                    ? 'bg-[#4A1D6B] text-white border-[#4A1D6B]'
                    : 'bg-white text-[#4B3F59] border-[#DFD5EB] hover:border-[#4A1D6B]'
                }`}
              >
                {btn.label}
              </button>
            ))}
          </div>

          {filteredEntries.length === 0 ? (
            <div className="rounded-3xl bg-white border border-[#E6DFEE] p-8 text-center space-y-3">
              <p className="text-base font-semibold text-[#4B3F59]">{t.noMatchingRecords}</p>
              {entries.length === 0 && (
                <button
                  type="button"
                  onClick={onOpenVoice}
                  className="min-h-[48px] px-5 py-2.5 rounded-2xl bg-[#F5B700] hover:bg-[#E0A600] text-[#27103A] font-bold text-sm cursor-pointer"
                >
                  {t.emptyDiaryAction}
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
              {filteredEntries.map((entry) => (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => setSelectedEntry(entry)}
                  className="w-full text-left rounded-2xl bg-white border border-[#E6DFEE] hover:border-[#4A1D6B] p-4 sm:p-5 transition-colors cursor-pointer"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-lg font-bold text-[#1F122B] truncate">
                        {entry.customerName}
                      </p>
                      <p className="text-sm font-medium text-[#4B3F59] mt-0.5">
                        {entry.workDescription}
                      </p>
                      <div className="mt-1.5 flex items-center gap-2 text-xs text-[#6A5B7A]">
                        <span>{formatReadableDate(entry.workDate, language)}</span>
                        <span aria-hidden="true">·</span>
                        <StatusIndicator
                          status={entry.status}
                          label={getStatusLabel(entry.status, t)}
                        />
                      </div>
                    </div>
                    <ChevronRight className="w-5 h-5 text-[#8A7A99] shrink-0 mt-1" />
                  </div>

                  <div className="mt-4 pt-3 border-t border-[#F0EBF5] grid grid-cols-3 gap-2 text-sm">
                    <div>
                      <p className="text-xs text-[#6A5B7A]">{t.totalAmountLabel}</p>
                      <p className="font-bold text-[#1F122B] tabular-nums">
                        {formatRupees(entry.totalAgreedAmount)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-[#19643A]">{t.moneyReceivedLabel}</p>
                      <p className="font-bold text-[#14532D] tabular-nums">
                        {formatRupees(entry.amountReceived)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-[#734A00]">{t.moneyRemainingLabel}</p>
                      <p className="font-bold text-[#5C3A00] tabular-nums">
                        {formatRupees(entry.pendingAmount)}
                      </p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </>
      ) : payments.length === 0 ? (
        <div className="rounded-3xl bg-white border border-[#E6DFEE] p-8 text-center">
          <p className="text-base font-semibold text-[#4B3F59]">{t.noMatchingRecords}</p>
        </div>
      ) : (
        <div className="rounded-3xl bg-white border border-[#E6DFEE] divide-y divide-[#F0EBF5]">
          {payments.map((payment) => (
            <div key={payment.id} className="p-4 sm:p-5 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-full bg-[#EEF8F2] text-[#14532D] flex items-center justify-center shrink-0">
                  <IndianRupee className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <p className="font-bold text-[#1F122B] truncate">{payment.customerName}</p>
                  <p className="text-xs text-[#6A5B7A] truncate">
                    {payment.workDescription} ·{' '}
                    {payment.type === 'INITIAL_ADVANCE'
                      ? t.initialAdvanceLabel
                      : t.additionalPaymentTypeLabel}{' '}
                    · {formatReadableDate(payment.paidAt, language)}
                  </p>
                </div>
              </div>
              <p className="text-lg font-bold text-[#14532D] tabular-nums shrink-0">
                +{formatRupees(payment.amount)}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Record Details Modal */}
      {selectedEntry && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label={t.recordDetailsTitle}
        >
          <div className="w-full max-w-lg bg-[#FAF8F5] rounded-t-3xl sm:rounded-3xl border border-[#DFD5EB] shadow-xl max-h-[90dvh] flex flex-col overflow-hidden">
            <div className="px-5 py-4 bg-white border-b border-[#EBE5F2] flex items-center justify-between gap-3">
              <h2 className="text-lg font-bold text-[#1F122B]">{t.recordDetailsTitle}</h2>
              <button
                type="button"
                onClick={() => setSelectedEntry(null)}
                aria-label={t.closeBtn}
                className="min-h-[44px] min-w-[44px] rounded-xl bg-[#FAF8F5] text-[#4A1D6B] flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-4">
              <div className="rounded-2xl bg-white border border-[#E6DFEE] p-4 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xl font-bold text-[#1F122B]">{selectedEntry.customerName}</p>
                    <p className="text-base text-[#4B3F59] mt-0.5">
                      {selectedEntry.workDescription}
                    </p>
                    <p className="text-xs text-[#6A5B7A] mt-1">
                      {formatReadableDate(selectedEntry.workDate, language)} ·{' '}
                      <StatusIndicator
                        status={selectedEntry.status}
                        label={getStatusLabel(selectedEntry.status, t)}
                      />
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2.5 pt-3 border-t border-[#F0EBF5]">
                  <div className="rounded-xl bg-[#FAF8F5] p-3">
                    <p className="text-xs text-[#6A5B7A]">{t.totalAmountLabel}</p>
                    <p className="text-base sm:text-lg font-bold text-[#1F122B] tabular-nums">
                      {formatRupees(selectedEntry.totalAgreedAmount)}
                    </p>
                  </div>
                  <div className="rounded-xl bg-[#EEF8F2] p-3">
                    <p className="text-xs text-[#19643A]">{t.moneyReceivedLabel}</p>
                    <p className="text-base sm:text-lg font-bold text-[#14532D] tabular-nums">
                      {formatRupees(selectedEntry.amountReceived)}
                    </p>
                  </div>
                  <div className="rounded-xl bg-[#FDF6E2] p-3">
                    <p className="text-xs text-[#734A00]">{t.moneyRemainingLabel}</p>
                    <p className="text-base sm:text-lg font-bold text-[#5C3A00] tabular-nums">
                      {formatRupees(selectedEntry.pendingAmount)}
                    </p>
                  </div>
                </div>
              </div>

              {/* Payment History for this Work Entry */}
              <div className="rounded-2xl bg-white border border-[#E6DFEE] p-4 space-y-2.5">
                <h3 className="text-sm font-bold text-[#4A1D6B]">{t.paymentsForWorkTitle}</h3>
                {selectedEntryPayments.length === 0 ? (
                  <p className="text-sm text-[#6A5B7A]">{t.noMatchingRecords}</p>
                ) : (
                  <div className="divide-y divide-[#F0EBF5]">
                    {selectedEntryPayments.map((p) => (
                      <div key={p.id} className="py-2.5 flex items-center justify-between text-sm">
                        <div>
                          <p className="font-semibold text-[#1F122B]">
                            {p.type === 'INITIAL_ADVANCE'
                              ? t.initialAdvanceLabel
                              : t.additionalPaymentTypeLabel}
                          </p>
                          <p className="text-xs text-[#6A5B7A]">
                            {formatReadableDate(p.paidAt, language)}
                          </p>
                        </div>
                        <span className="font-bold text-[#14532D] tabular-nums">
                          +{formatRupees(p.amount)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {selectedEntry.pendingAmount > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    const target = selectedEntry;
                    setSelectedEntry(null);
                    onStartAddPayment(target);
                  }}
                  className="w-full min-h-[52px] px-5 py-3 rounded-2xl bg-[#F5B700] hover:bg-[#E0A600] text-[#27103A] font-bold text-base flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Plus className="w-5 h-5" />
                  <span>{t.addPaymentBtn}</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => handleCopySummary(selectedEntry)}
                className="w-full min-h-[48px] px-4 py-2.5 rounded-2xl bg-white border border-[#D4C5E6] hover:border-[#4A1D6B] text-[#4A1D6B] font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                <Copy className="w-4 h-4" />
                <span>{copiedId === selectedEntry.id ? t.copiedNotice : t.shareSummaryBtn}</span>
              </button>

              <p className="text-xs text-center text-[#6A5B7A]">{t.sharePersonalNote}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
