import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Clock,
  Mic,
  Receipt,
  Settings,
  Users,
} from 'lucide-react';
import {
  formatReadableDate,
  formatRupees,
  getStatusLabel,
  getTranslations,
} from '../i18n/translations.ts';
import type { ActiveLanguage, DiaryState, WorkEntry } from '../types.ts';

interface HomeScreenProps {
  language: ActiveLanguage;
  workerName: string;
  diary: DiaryState;
  onOpenVoice: () => void;
  onOpenExpenseVoice: () => void;
  onNavigateCustomers: (subView?: 'customers' | 'work' | 'payments') => void;
  onNavigateBusinessFinances: () => void;
  onNavigateSettings: () => void;
  onSelectEntryForPayment: (entry: WorkEntry) => void;
}

export function HomeScreen({
  language,
  workerName,
  diary,
  onOpenVoice,
  onOpenExpenseVoice,
  onNavigateCustomers,
  onNavigateBusinessFinances,
  onNavigateSettings,
  onSelectEntryForPayment,
}: HomeScreenProps) {
  const t = getTranslations(language);
  const recentEntries = diary.entries.slice(0, 3);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left / Primary Column: Greeting + Focal Microphone Action + Summary Numbers */}
      <div className="lg:col-span-5 space-y-5">
        <section className="rounded-3xl bg-[#4A1D6B] text-white p-6 sm:p-7 shadow-sm space-y-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
              {t.greetingWorker(workerName)}
            </h1>
            <p className="mt-1.5 text-sm sm:text-base text-[#EADCF8] leading-relaxed">
              {t.greetingSubtitle}
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenVoice}
            className="w-full py-5 px-5 rounded-3xl bg-[#F5B700] hover:bg-[#E0A600] active:scale-[0.99] text-[#27103A] shadow-md flex flex-col items-center justify-center gap-3 transition-all cursor-pointer"
          >
            <span className="w-16 h-16 rounded-full bg-[#27103A] text-[#F5B700] flex items-center justify-center">
              <Mic className="w-8 h-8" />
            </span>
            <span className="text-xl font-bold leading-snug text-center">
              {t.speakButtonLabel}
            </span>
            <span className="text-xs sm:text-sm font-semibold text-[#4A2E00] text-center">
              {t.speakButtonHint}
            </span>
          </button>
        </section>

        {/* Core Customer & Business Figures */}
        <section className="grid grid-cols-3 gap-3">
          <div className="rounded-2xl bg-white border border-[#E6DFEE] p-3.5 sm:p-4">
            <p className="text-xs font-medium text-[#5C4E69]">{t.totalAgreedLabel}</p>
            <p className="mt-1.5 text-lg sm:text-xl font-bold text-[#1F122B] tabular-nums">
              {formatRupees(diary.totals.totalAgreed)}
            </p>
          </div>
          <div className="rounded-2xl bg-[#EEF8F2] border border-[#CBEBD7] p-3.5 sm:p-4">
            <p className="text-xs font-medium text-[#19643A]">{t.totalReceivedLabel}</p>
            <p className="mt-1.5 text-lg sm:text-xl font-bold text-[#14532D] tabular-nums">
              {formatRupees(diary.totals.totalReceived)}
            </p>
          </div>
          <div className="rounded-2xl bg-[#FDF6E2] border border-[#F2D98D] p-3.5 sm:p-4">
            <p className="text-xs font-medium text-[#734A00]">{t.totalPendingLabel}</p>
            <p className="mt-1.5 text-lg sm:text-xl font-bold text-[#5C3A00] tabular-nums">
              {formatRupees(diary.totals.totalPending)}
            </p>
          </div>
        </section>

        {/* Two Distinct Dashboard Shortcuts + Add Expense + Settings */}
        <section className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => onNavigateCustomers('customers')}
            className="min-h-[60px] px-4 py-3 rounded-2xl bg-white border border-[#E6DFEE] hover:border-[#4A1D6B] text-left flex items-center gap-3 transition-colors cursor-pointer"
          >
            <Users className="w-5 h-5 text-[#4A1D6B] shrink-0" />
            <div className="min-w-0">
              <p className="text-sm font-bold text-[#1F122B] truncate">{t.navCustomers}</p>
              <p className="text-xs text-[#6A5B7A] tabular-nums">
                {diary.totals.customerCount} {t.totalCustomersLabel}
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={onNavigateBusinessFinances}
            className="min-h-[60px] px-4 py-3 rounded-2xl bg-white border border-[#E6DFEE] hover:border-[#4A1D6B] text-left flex items-center gap-3 transition-colors cursor-pointer"
          >
            <BarChart3 className="w-5 h-5 text-[#4A1D6B] shrink-0" />
            <div className="min-w-0">
              <p className="text-sm font-bold text-[#1F122B] truncate">{t.navBusinessFinances}</p>
              <p className="text-xs text-[#6A5B7A] tabular-nums">
                {formatRupees(diary.totals.totalExpenses)}
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={onOpenExpenseVoice}
            className="min-h-[52px] px-4 py-3 rounded-2xl bg-[#FEF2F2] border border-[#FECACA] hover:border-[#991B1B] text-left flex items-center gap-3 transition-colors cursor-pointer"
          >
            <Receipt className="w-5 h-5 text-[#991B1B] shrink-0" />
            <span className="text-sm font-bold text-[#7F1D1D]">{t.addExpenseBtn}</span>
          </button>

          <button
            type="button"
            onClick={onNavigateSettings}
            className="min-h-[52px] px-4 py-3 rounded-2xl bg-white border border-[#E6DFEE] hover:border-[#4A1D6B] text-left flex items-center gap-3 transition-colors cursor-pointer"
          >
            <Settings className="w-5 h-5 text-[#4A1D6B] shrink-0" />
            <span className="text-sm font-bold text-[#1F122B]">{t.navSettings}</span>
          </button>
        </section>
      </div>

      {/* Right / Secondary Column: Recent Work Entries or Friendly Empty State */}
      <div className="lg:col-span-7 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-xl font-bold text-[#1F122B]">{t.recentWorkTitle}</h2>
          {diary.entries.length > 0 && (
            <button
              type="button"
              onClick={() => onNavigateCustomers('work')}
              className="text-sm font-semibold text-[#4A1D6B] hover:underline flex items-center gap-1 whitespace-nowrap cursor-pointer"
            >
              <span>{t.viewAllWorkBtn}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>

        {recentEntries.length === 0 ? (
          <div className="rounded-3xl bg-white border border-[#E6DFEE] p-6 sm:p-8 text-center space-y-4">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-[#F5F0FA] text-[#4A1D6B] flex items-center justify-center">
              <Mic className="w-7 h-7" />
            </div>
            <div className="space-y-1.5 max-w-md mx-auto">
              <h3 className="text-lg font-bold text-[#1F122B]">{t.emptyDiaryTitle}</h3>
              <p className="text-sm sm:text-base text-[#5C4E69] leading-relaxed">
                {t.emptyDiaryBody}
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenVoice}
              className="min-h-[48px] px-6 py-3 rounded-2xl bg-[#F5B700] hover:bg-[#E0A600] text-[#27103A] font-bold text-base inline-flex items-center gap-2 cursor-pointer"
            >
              <Mic className="w-5 h-5" />
              <span>{t.emptyDiaryAction}</span>
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {recentEntries.map((entry) => (
              <div
                key={entry.id}
                className="rounded-2xl bg-white border border-[#E6DFEE] p-4 sm:p-5 space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-lg font-bold text-[#1F122B] truncate">
                      {entry.customerName}
                    </p>
                    <p className="text-sm font-medium text-[#4B3F59] mt-0.5">
                      {entry.workDescription}
                    </p>
                    <p className="mt-1 text-xs text-[#6A5B7A] flex items-center gap-1.5">
                      <span>{formatReadableDate(entry.workDate, language)}</span>
                      <span aria-hidden="true">·</span>
                      <span
                        className={`inline-flex items-center gap-1 font-bold ${
                          entry.status === 'PAID'
                            ? 'text-[#14532D]'
                            : entry.status === 'PARTIALLY_PAID'
                              ? 'text-[#4A1D6B]'
                              : 'text-[#734A00]'
                        }`}
                      >
                        {entry.status === 'PAID' ? (
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        ) : (
                          <Clock className="w-3.5 h-3.5" />
                        )}
                        <span>{getStatusLabel(entry.status, t)}</span>
                      </span>
                    </p>
                  </div>

                  {entry.pendingAmount > 0 && (
                    <button
                      type="button"
                      onClick={() => onSelectEntryForPayment(entry)}
                      className="min-h-[42px] px-3.5 py-2 rounded-xl bg-[#F5F0FA] hover:bg-[#EAE0F5] text-[#4A1D6B] text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {t.addPaymentBtn}
                    </button>
                  )}
                </div>

                <div className="pt-3 border-t border-[#F0EBF5] grid grid-cols-3 gap-2 text-sm">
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
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
