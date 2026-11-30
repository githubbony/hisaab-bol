import { useMemo, useState } from 'react';
import { Download, Volume2 } from 'lucide-react';
import {
  formatMonthLabel,
  formatRupees,
  getTranslations,
} from '../i18n/translations.ts';
import type { ActiveLanguage, WorkEntry } from '../types.ts';
import { SpokenReadoutBox } from './SpokenReadoutBox.tsx';

interface SummaryScreenProps {
  language: ActiveLanguage;
  entries: WorkEntry[];
  speech: {
    hasMatchingVoice: boolean;
    isSpeaking: boolean;
    speak: (text: string) => void;
    stop: () => void;
  };
}

export function SummaryScreen({ language, entries, speech }: SummaryScreenProps) {
  const t = getTranslations(language);
  const currentMonthKey = new Date().toISOString().slice(0, 7);

  const availableMonths = useMemo(() => {
    const set = new Set<string>([currentMonthKey]);
    for (const e of entries) {
      if (e.workDate && e.workDate.length >= 7) {
        set.add(e.workDate.slice(0, 7));
      }
    }
    return Array.from(set).sort().reverse();
  }, [entries, currentMonthKey]);

  const [selectedMonth, setSelectedMonth] = useState(currentMonthKey);

  const monthStats = useMemo(() => {
    const monthEntries = entries.filter((e) => e.workDate.startsWith(selectedMonth));
    let totalAgreed = 0;
    let totalReceived = 0;
    let totalPending = 0;
    let paidCount = 0;
    for (const e of monthEntries) {
      totalAgreed += e.totalAgreedAmount;
      totalReceived += e.amountReceived;
      totalPending += e.pendingAmount;
      if (e.status === 'PAID') paidCount += 1;
    }
    return {
      totalAgreed,
      totalReceived,
      totalPending,
      entryCount: monthEntries.length,
      paidCount,
      monthEntries,
    };
  }, [entries, selectedMonth]);

  const monthName = formatMonthLabel(selectedMonth, language);
  const spokenSummary = t.spokenMonthlySummary({
    monthName,
    totalAgreed: monthStats.totalAgreed,
    totalReceived: monthStats.totalReceived,
    totalPending: monthStats.totalPending,
    entryCount: monthStats.entryCount,
    paidCount: monthStats.paidCount,
  });

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(entries, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `hisaab-bol-diary-${selectedMonth}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <h1 className="text-2xl font-bold text-[#1F122B]">{t.monthlySummaryTitle}</h1>

        <div className="flex items-center gap-2">
          <label htmlFor="month-select" className="text-sm font-medium text-[#5C4E69]">
            {t.selectMonthLabel}:
          </label>
          <select
            id="month-select"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="min-h-[44px] px-3.5 py-2 rounded-xl bg-white border border-[#DFD5EB] text-sm font-semibold text-[#1F122B]"
          >
            {availableMonths.map((m) => (
              <option key={m} value={m}>
                {formatMonthLabel(m, language)}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <div className="rounded-2xl bg-white border border-[#E6DFEE] p-5">
          <p className="text-sm font-medium text-[#5C4E69]">{t.totalAgreedLabel}</p>
          <p className="mt-2 text-2xl sm:text-3xl font-bold text-[#1F122B] tabular-nums">
            {formatRupees(monthStats.totalAgreed)}
          </p>
        </div>

        <div className="rounded-2xl bg-[#EEF8F2] border border-[#CBEBD7] p-5">
          <p className="text-sm font-medium text-[#19643A]">{t.totalReceivedLabel}</p>
          <p className="mt-2 text-2xl sm:text-3xl font-bold text-[#14532D] tabular-nums">
            {formatRupees(monthStats.totalReceived)}
          </p>
        </div>

        <div className="rounded-2xl bg-[#FDF6E2] border border-[#F2D98D] p-5">
          <p className="text-sm font-medium text-[#734A00]">{t.totalPendingLabel}</p>
          <p className="mt-2 text-2xl sm:text-3xl font-bold text-[#5C3A00] tabular-nums">
            {formatRupees(monthStats.totalPending)}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3.5">
        <div className="rounded-2xl bg-white border border-[#E6DFEE] p-4 sm:p-5">
          <p className="text-sm text-[#5C4E69]">{t.entriesCountLabel}</p>
          <p className="mt-1 text-2xl font-bold text-[#4A1D6B] tabular-nums">
            {monthStats.entryCount}
          </p>
        </div>
        <div className="rounded-2xl bg-white border border-[#E6DFEE] p-4 sm:p-5">
          <p className="text-sm text-[#5C4E69]">{t.paidEntriesCountLabel}</p>
          <p className="mt-1 text-2xl font-bold text-[#14532D] tabular-nums">
            {monthStats.paidCount}
          </p>
        </div>
      </div>

      <SpokenReadoutBox
        text={spokenSummary}
        isSpeaking={speech.isSpeaking}
        hasMatchingVoice={speech.hasMatchingVoice}
        onSpeak={() => speech.speak(spokenSummary)}
        onStop={speech.stop}
        t={t}
      />

      <div className="flex flex-col sm:flex-row gap-3">
        <button
          type="button"
          onClick={() => speech.speak(spokenSummary)}
          className="flex-1 min-h-[52px] px-5 py-3 rounded-2xl bg-[#F5B700] hover:bg-[#E0A600] text-[#27103A] font-bold text-base flex items-center justify-center gap-2 cursor-pointer"
        >
          <Volume2 className="w-5 h-5" />
          <span>{t.hearSummaryBtn}</span>
        </button>

        {entries.length > 0 && (
          <button
            type="button"
            onClick={handleExport}
            className="min-h-[52px] px-5 py-3 rounded-2xl bg-white border border-[#D4C5E6] hover:border-[#4A1D6B] text-[#4A1D6B] font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>{t.exportRecordsBtn}</span>
          </button>
        )}
      </div>
    </div>
  );
}
