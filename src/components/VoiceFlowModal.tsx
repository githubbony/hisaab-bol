import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Keyboard,
  Mic,
  RotateCcw,
  Sparkles,
  Square,
  X,
} from 'lucide-react';
import {
  saveAdditionalPayment,
  saveExpense,
  saveNewWorkEntry,
  transcribeAudio,
  understandTranscript,
} from '../api/client.ts';
import { useVoiceRecorder } from '../hooks/useVoiceRecorder.ts';
import {
  formatReadableDate,
  formatRupees,
  getExpenseCategoryLabel,
  getTranslations,
} from '../i18n/translations.ts';
import type {
  ActiveLanguage,
  DiaryState,
  ExpenseCategory,
  UnderstandingResult,
  VoiceIntentMode,
  WorkEntry,
} from '../types.ts';
import { ConfirmationView, type PendingConfirmation } from './ConfirmationView.tsx';

const EXPENSE_CATEGORIES: ExpenseCategory[] = [
  'THREAD_AND_NEEDLES',
  'FABRIC_AND_MATERIALS',
  'ELECTRICITY',
  'MACHINE_MAINTENANCE',
  'TRANSPORTATION',
  'PACKAGING',
  'OTHER',
];

interface VoiceFlowModalProps {
  isOpen: boolean;
  language: ActiveLanguage;
  prefilledEntryForPayment?: WorkEntry | null;
  initialVoiceMode?: VoiceIntentMode;
  openManualExpenseForm?: boolean;
  speech: {
    hasMatchingVoice: boolean;
    isSpeaking: boolean;
    speak: (text: string) => void;
    stop: () => void;
  };
  onClose: () => void;
  onSaved: (diary: DiaryState, successMessage: string) => void;
}

type FlowPhase =
  | 'capture'
  | 'transcribing'
  | 'review'
  | 'understanding'
  | 'clarify'
  | 'select_entry'
  | 'confirm';

function generateKey(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export function VoiceFlowModal({
  isOpen,
  language,
  prefilledEntryForPayment,
  initialVoiceMode = 'ORDER',
  openManualExpenseForm = false,
  speech,
  onClose,
  onSaved,
}: VoiceFlowModalProps) {
  const t = getTranslations(language);
  const recorder = useVoiceRecorder();

  const [phase, setPhase] = useState<FlowPhase>('capture');
  const [voiceMode, setVoiceMode] = useState<VoiceIntentMode>(initialVoiceMode);
  const [inputMode, setInputMode] = useState<'voice' | 'manual'>('voice');
  const [transcript, setTranscript] = useState('');
  const [errorBanner, setErrorBanner] = useState<{ title: string; body: string } | null>(null);
  const [understanding, setUnderstanding] = useState<UnderstandingResult | null>(null);
  const [confirmation, setConfirmation] = useState<PendingConfirmation | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [manualWorkForm, setManualWorkForm] = useState({
    customerName: '',
    workDescription: '',
    quantity: '',
    totalAgreedAmount: '',
    amountReceived: '0',
  });
  const [manualExpenseForm, setManualExpenseForm] = useState<{
    category: ExpenseCategory;
    description: string;
    amount: string;
    expenseDate: string;
    paymentMethod: string;
  }>({
    category: 'THREAD_AND_NEEDLES',
    description: '',
    amount: '',
    expenseDate: new Date().toISOString().slice(0, 10),
    paymentMethod: '',
  });
  const [showDirectStructuredForm, setShowDirectStructuredForm] = useState(false);
  const idempotencyKeyRef = useRef<string>(generateKey());
  const inFlightRef = useRef(false);
  const abortControllerRef = useRef<AbortController | null>(null);

  const abortInFlight = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    inFlightRef.current = false;
  };

  // Reset modal state on open
  useEffect(() => {
    if (!isOpen) {
      abortInFlight();
      return;
    }
    abortInFlight();
    speech.stop();
    recorder.clearError();
    setErrorBanner(null);
    setUnderstanding(null);
    setSaveError(null);
    setIsSaving(false);
    idempotencyKeyRef.current = generateKey();

    if (prefilledEntryForPayment) {
      setVoiceMode('PAYMENT');
      setTranscript('');
      setShowDirectStructuredForm(false);
      setConfirmation({
        kind: 'ADDITIONAL_PAYMENT',
        entry: prefilledEntryForPayment,
        additionalPaymentAmount: prefilledEntryForPayment.pendingAmount,
        paidAt: new Date().toISOString().slice(0, 10),
      });
      setPhase('confirm');
    } else {
      setVoiceMode(initialVoiceMode);
      setTranscript('');
      setConfirmation(null);
      setManualExpenseForm({
        category: 'THREAD_AND_NEEDLES',
        description: '',
        amount: '',
        expenseDate: new Date().toISOString().slice(0, 10),
        paymentMethod: '',
      });
      setShowDirectStructuredForm(openManualExpenseForm);
      setInputMode(
        openManualExpenseForm || recorder.status === 'unsupported' || recorder.status === 'denied'
          ? 'manual'
          : 'voice',
      );
      setPhase('capture');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, prefilledEntryForPayment, initialVoiceMode, openManualExpenseForm]);

  useEffect(() => {
    return () => {
      abortInFlight();
    };
  }, []);

  if (!isOpen) return null;

  const handleClose = () => {
    abortInFlight();
    recorder.cancelRecording();
    speech.stop();
    onClose();
  };

  const handleCancelProcessing = () => {
    abortInFlight();
    setErrorBanner(null);
    setPhase(transcript.trim() ? 'review' : 'capture');
  };

  const runUnderstanding = async (
    textToAnalyze: string,
    fromPhase: 'capture' | 'review' | 'clarify' = 'capture',
  ) => {
    const cleanText = textToAnalyze.trim();
    if (!cleanText || inFlightRef.current) return;

    inFlightRef.current = true;
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setErrorBanner(null);
    setPhase('understanding');

    try {
      const result = await understandTranscript(
        {
          transcript: cleanText,
          language,
          voiceMode,
        },
        { signal: controller.signal },
      );

      if (controller.signal.aborted) return;
      setUnderstanding(result);

      if (result.intent === 'EXPENSE' && !result.clarificationNeeded) {
        idempotencyKeyRef.current = generateKey();
        setConfirmation({
          kind: 'EXPENSE',
          category: result.expenseCategory ?? 'OTHER',
          description: result.expenseDescription ?? '',
          amount: result.expenseAmount ?? 0,
          expenseDate: result.workDate,
          paymentMethod: result.paymentMethod ?? undefined,
        });
        setPhase('confirm');
        return;
      }

      if (result.intent === 'NEW_WORK' && !result.clarificationNeeded) {
        idempotencyKeyRef.current = generateKey();
        setConfirmation({
          kind: 'NEW_WORK',
          customerName: result.customerName ?? '',
          workDescription: result.workDescription ?? '',
          quantity: result.quantity,
          totalAgreedAmount: result.totalAgreedAmount ?? 0,
          amountReceived: result.amountReceived ?? 0,
          workDate: result.workDate,
          advanceNotMentioned: result.advanceNotMentioned,
        });
        setPhase('confirm');
        return;
      }

      if (result.intent === 'ADDITIONAL_PAYMENT') {
        if (result.needsEntrySelection && result.candidateEntries && result.candidateEntries.length > 1) {
          setPhase('select_entry');
          return;
        }
        if (!result.clarificationNeeded && result.matchedEntry && result.additionalPaymentAmount) {
          idempotencyKeyRef.current = generateKey();
          setConfirmation({
            kind: 'ADDITIONAL_PAYMENT',
            entry: result.matchedEntry,
            additionalPaymentAmount: result.additionalPaymentAmount,
            paidAt: result.workDate,
          });
          setPhase('confirm');
          return;
        }
      }

      // Unclear or missing required fields — ask user to clarify without guessing
      setPhase('clarify');
    } catch (err) {
      if (controller.signal.aborted && err instanceof DOMException && err.name === 'AbortError') {
        return;
      }
      setErrorBanner({
        title: t.serviceErrorTitle,
        body: err instanceof Error ? err.message : t.pleaseTryAgain,
      });
      setShowDirectStructuredForm(true);
      setPhase(fromPhase === 'review' ? 'review' : 'capture');
    } finally {
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
      }
      inFlightRef.current = false;
    }
  };

  const handleStartMic = async () => {
    if (inFlightRef.current) return;
    setErrorBanner(null);
    recorder.clearError();
    const { ok, errorKind } = await recorder.startRecording();
    if (!ok) {
      if (
        errorKind === 'not_found' ||
        errorKind === 'unsupported' ||
        errorKind === 'hardware_error'
      ) {
        setErrorBanner({
          title: t.serviceErrorTitle,
          body: t.micUnavailableBody,
        });
      }
      setInputMode('manual');
    }
  };

  const handleStopMic = async () => {
    if (inFlightRef.current || phase !== 'capture') return;
    inFlightRef.current = true;
    setPhase('transcribing');
    setErrorBanner(null);

    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      const audio = await recorder.stopRecording();
      if (controller.signal.aborted) return;

      if (!audio) {
        setErrorBanner({
          title: t.audioUnclearTitle,
          body: t.audioUnclearBody,
        });
        setPhase('capture');
        return;
      }

      const res = await transcribeAudio(
        {
          audioBase64: audio.base64,
          mimeType: audio.mimeType,
          language,
        },
        { signal: controller.signal },
      );

      if (controller.signal.aborted) return;

      if (res.unclear || !res.transcript.trim()) {
        setErrorBanner({
          title: t.audioUnclearTitle,
          body: t.audioUnclearBody,
        });
        setPhase('capture');
        return;
      }

      // Show recognized transcript on screen BEFORE sending for hisaab extraction
      setTranscript(res.transcript.trim());
      setPhase('review');
    } catch (err) {
      if (controller.signal.aborted && err instanceof DOMException && err.name === 'AbortError') {
        return;
      }
      setErrorBanner({
        title: t.serviceErrorTitle,
        body: err instanceof Error ? err.message : t.pleaseTryAgain,
      });
      setPhase('capture');
    } finally {
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
      }
      inFlightRef.current = false;
    }
  };

  const handleSelectCandidateEntry = (entry: WorkEntry) => {
    if (!understanding?.additionalPaymentAmount) return;
    idempotencyKeyRef.current = generateKey();
    setConfirmation({
      kind: 'ADDITIONAL_PAYMENT',
      entry,
      additionalPaymentAmount: Math.min(understanding.additionalPaymentAmount, entry.pendingAmount),
      paidAt: understanding.workDate,
    });
    setPhase('confirm');
  };

  const handleConfirmNewWork = async (data: {
    customerName: string;
    workDescription: string;
    quantity: number | null;
    totalAgreedAmount: number;
    amountReceived: number;
    workDate: string;
  }) => {
    if (isSaving) return;
    setIsSaving(true);
    setSaveError(null);
    try {
      const res = await saveNewWorkEntry({
        ...data,
        language,
        idempotencyKey: idempotencyKeyRef.current,
      });
      const msg = t.saveSuccessWork(res.entry.customerName, res.entry.pendingAmount);
      speech.speak(msg);
      onSaved(res.diary, msg);
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : t.serviceErrorTitle);
    } finally {
      setIsSaving(false);
    }
  };

  const handleConfirmPayment = async (data: {
    entryId: string;
    amount: number;
    paidAt: string;
  }) => {
    if (isSaving) return;
    setIsSaving(true);
    setSaveError(null);
    try {
      const res = await saveAdditionalPayment(data.entryId, {
        amount: data.amount,
        paidAt: data.paidAt,
        idempotencyKey: idempotencyKeyRef.current,
      });
      const msg = t.saveSuccessPayment(
        res.entry.customerName,
        res.payment.amount,
        res.entry.pendingAmount,
      );
      speech.speak(msg);
      onSaved(res.diary, msg);
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : t.serviceErrorTitle);
    } finally {
      setIsSaving(false);
    }
  };

  const handleConfirmExpense = async (data: {
    category: ExpenseCategory;
    description: string;
    amount: number;
    expenseDate: string;
    paymentMethod?: string;
  }) => {
    if (isSaving) return;
    setIsSaving(true);
    setSaveError(null);
    try {
      const res = await saveExpense({
        ...data,
        language,
        idempotencyKey: idempotencyKeyRef.current,
      });
      const msg = t.saveSuccessExpense(res.expense.description, res.expense.amount);
      speech.speak(msg);
      onSaved(res.diary, msg);
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : t.serviceErrorTitle);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDirectStructuredSubmit = () => {
    if (voiceMode === 'EXPENSE') {
      const amount = Number(manualExpenseForm.amount);
      if (!manualExpenseForm.description.trim() || !Number.isFinite(amount) || amount <= 0) {
        setErrorBanner({
          title: t.clarifyTitle,
          body: t.validationErrorRequired,
        });
        return;
      }
      idempotencyKeyRef.current = generateKey();
      setConfirmation({
        kind: 'EXPENSE',
        category: manualExpenseForm.category,
        description: manualExpenseForm.description.trim(),
        amount,
        expenseDate: manualExpenseForm.expenseDate || new Date().toISOString().slice(0, 10),
        paymentMethod: manualExpenseForm.paymentMethod.trim() || undefined,
      });
      setPhase('confirm');
      return;
    }

    const total = Number(manualWorkForm.totalAgreedAmount);
    const received = Number(manualWorkForm.amountReceived || '0');
    const qty = manualWorkForm.quantity.trim() ? Number(manualWorkForm.quantity) : null;
    if (
      !manualWorkForm.customerName.trim() ||
      !manualWorkForm.workDescription.trim() ||
      !Number.isFinite(total) ||
      total <= 0 ||
      !Number.isFinite(received) ||
      received < 0 ||
      received > total
    ) {
      setErrorBanner({
        title: t.clarifyTitle,
        body: t.validationErrorAmounts,
      });
      return;
    }

    idempotencyKeyRef.current = generateKey();
    setConfirmation({
      kind: 'NEW_WORK',
      customerName: manualWorkForm.customerName.trim(),
      workDescription: manualWorkForm.workDescription.trim(),
      quantity: qty && qty > 0 ? Math.round(qty) : null,
      totalAgreedAmount: total,
      amountReceived: received,
      workDate: new Date().toISOString().slice(0, 10),
    });
    setPhase('confirm');
  };

  const modalTitle =
    phase === 'confirm'
      ? confirmation?.kind === 'ADDITIONAL_PAYMENT'
        ? t.confirmPaymentTitle
        : confirmation?.kind === 'EXPENSE'
          ? t.confirmExpenseTitle
          : t.confirmWorkTitle
      : t.voiceModalTitle;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={t.voiceModalTitle}
    >
      <div className="w-full max-w-xl bg-[#FAF8F5] rounded-t-3xl sm:rounded-3xl border border-[#DFD5EB] shadow-xl max-h-[92dvh] flex flex-col overflow-hidden">
        {/* Modal Header */}
        <div className="px-5 py-4 bg-white border-b border-[#EBE5F2] flex items-center justify-between gap-3 shrink-0">
          <h2 className="text-lg sm:text-xl font-bold text-[#1F122B] truncate">{modalTitle}</h2>
          <button
            type="button"
            onClick={handleClose}
            aria-label={t.closeBtn}
            className="min-h-[44px] min-w-[44px] rounded-xl bg-[#FAF8F5] hover:bg-[#EFE9F5] text-[#4A1D6B] flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 overflow-y-auto space-y-5 flex-1">
          {errorBanner && (
            <div
              role="alert"
              className="rounded-2xl bg-[#FEF2F2] border border-[#FECACA] p-4 flex items-start gap-3 text-[#991B1B]"
            >
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
              <div className="text-sm">
                <p className="font-bold">{errorBanner.title}</p>
                <p className="mt-1">{errorBanner.body}</p>
              </div>
            </div>
          )}

          {phase === 'capture' && (
            <>
              {/* 3-Way Intent Mode Selector: Customer Order | Customer Payment | Business Expense */}
              {recorder.status !== 'recording' && (
                <div className="grid grid-cols-3 gap-1.5 p-1 bg-[#EFE9F5] rounded-2xl">
                  {(
                    [
                      { id: 'ORDER', label: t.voiceModeOrder },
                      { id: 'PAYMENT', label: t.voiceModePayment },
                      { id: 'EXPENSE', label: t.voiceModeExpense },
                    ] as const
                  ).map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => {
                        setVoiceMode(m.id);
                        setErrorBanner(null);
                        if (m.id !== 'EXPENSE' && openManualExpenseForm) {
                          setShowDirectStructuredForm(false);
                        }
                      }}
                      className={`min-h-[42px] px-2 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                        voiceMode === m.id
                          ? 'bg-[#4A1D6B] text-white shadow-xs'
                          : 'text-[#5C4E69] hover:text-[#1F122B]'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              )}

              {/* Input Method Toggle: Voice vs Manual Typing */}
              <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#EFE9F5] rounded-2xl">
                <button
                  type="button"
                  onClick={() => setInputMode('voice')}
                  className={`min-h-[44px] px-3 py-2 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                    inputMode === 'voice'
                      ? 'bg-white text-[#4A1D6B] shadow-xs'
                      : 'text-[#5C4E69] hover:text-[#1F122B]'
                  }`}
                >
                  <Mic className="w-4 h-4" />
                  <span>{t.tapToSpeak}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setInputMode('manual')}
                  className={`min-h-[44px] px-3 py-2 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                    inputMode === 'manual'
                      ? 'bg-white text-[#4A1D6B] shadow-xs'
                      : 'text-[#5C4E69] hover:text-[#1F122B]'
                  }`}
                >
                  <Keyboard className="w-4 h-4" />
                  <span>{t.manualEntryBtn}</span>
                </button>
              </div>

              {recorder.status === 'denied' && (
                <div className="rounded-2xl bg-[#FDF6E2] border border-[#F2D98D] p-4 text-sm text-[#5C3A00]">
                  <p className="font-bold">{t.micDeniedTitle}</p>
                  <p className="mt-1">{t.micDeniedBody}</p>
                </div>
              )}

              {recorder.status === 'unsupported' && (
                <div className="rounded-2xl bg-[#FDF6E2] border border-[#F2D98D] p-4 text-sm text-[#5C3A00]">
                  <p>{t.micUnavailableBody}</p>
                </div>
              )}

              {inputMode === 'voice' && recorder.status !== 'unsupported' ? (
                <div className="rounded-3xl bg-white border border-[#E6DFEE] p-6 text-center space-y-5">
                  <p className="text-base text-[#4B3F59] font-medium">
                    {voiceMode === 'EXPENSE' ? t.voicePromptHintExpense : t.voicePromptHint}
                  </p>

                  {recorder.status === 'recording' ? (
                    <div className="space-y-5 py-2">
                      <div className="flex items-center justify-center gap-1.5 h-14">
                        {[0.4, 0.7, 1, 0.85, 0.6, 0.95, 0.5].map((mult, idx) => {
                          const heightPct = Math.max(
                            20,
                            Math.min(100, (recorder.audioLevel * mult + 0.15) * 100),
                          );
                          return (
                            <span
                              key={idx}
                              style={{ height: `${heightPct}%` }}
                              className="w-2.5 rounded-full bg-[#4A1D6B] transition-[height] duration-75"
                            />
                          );
                        })}
                      </div>

                      <div className="text-lg font-bold text-[#4A1D6B] tabular-nums">
                        {t.recordingState} · {String(Math.floor(recorder.durationSec / 60)).padStart(2, '0')}:
                        {String(recorder.durationSec % 60).padStart(2, '0')}
                      </div>

                      <button
                        type="button"
                        onClick={handleStopMic}
                        className="w-full min-h-[58px] px-6 py-3.5 rounded-2xl bg-[#D92D20] hover:bg-[#B42318] text-white font-bold text-lg flex items-center justify-center gap-2.5 shadow-sm cursor-pointer"
                      >
                        <Square className="w-5 h-5 fill-current" />
                        <span>{t.stopRecordingBtn}</span>
                      </button>
                    </div>
                  ) : (
                    <div className="py-2 flex flex-col items-center gap-4">
                      <button
                        type="button"
                        onClick={handleStartMic}
                        className="w-28 h-28 rounded-full bg-[#F5B700] hover:bg-[#E0A600] active:scale-95 text-[#27103A] shadow-md ring-8 ring-[#F5B700]/20 flex items-center justify-center transition-all cursor-pointer"
                        aria-label={t.tapToSpeak}
                      >
                        <Mic className="w-12 h-12" />
                      </button>
                      <p className="text-base font-bold text-[#1F122B]">{t.tapToSpeak}</p>
                    </div>
                  )}

                  <div className="text-left rounded-2xl bg-[#FAF8F5] border border-[#EBE5F2] p-4 space-y-1.5 text-sm text-[#4B3F59]">
                    <p className="font-semibold text-[#4A1D6B]">{t.voiceExampleLabel}</p>
                    {voiceMode === 'EXPENSE' ? (
                      <p>{t.voiceExampleExpense}</p>
                    ) : voiceMode === 'PAYMENT' ? (
                      <p>{t.voiceExamplePayment}</p>
                    ) : (
                      <>
                        <p>{t.voiceExampleNewWork}</p>
                        <p>{t.voiceExamplePayment}</p>
                      </>
                    )}
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Direct Structured Expense Form in EXPENSE manual mode */}
                  {voiceMode === 'EXPENSE' && (
                    <div className="rounded-3xl bg-white border border-[#E6DFEE] p-5 space-y-4">
                      <p className="text-base font-bold text-[#1F122B]">{t.addExpenseManualBtn}</p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-semibold text-[#4B3F59] mb-1">
                            {t.expenseCategoryLabel}
                          </label>
                          <select
                            value={manualExpenseForm.category}
                            onChange={(e) =>
                              setManualExpenseForm((s) => ({
                                ...s,
                                category: e.target.value as ExpenseCategory,
                              }))
                            }
                            className="w-full min-h-[46px] px-3 rounded-xl border border-[#CFC2DF] bg-[#FAF8F5] text-sm font-medium text-[#1F122B]"
                          >
                            {EXPENSE_CATEGORIES.map((cat) => (
                              <option key={cat} value={cat}>
                                {getExpenseCategoryLabel(cat, t)}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-[#4B3F59] mb-1">
                            {t.dateLabel}
                          </label>
                          <input
                            type="date"
                            value={manualExpenseForm.expenseDate}
                            onChange={(e) =>
                              setManualExpenseForm((s) => ({ ...s, expenseDate: e.target.value }))
                            }
                            className="w-full min-h-[46px] px-3 rounded-xl border border-[#CFC2DF] bg-[#FAF8F5] text-sm font-medium text-[#1F122B]"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className="block text-xs font-semibold text-[#4B3F59] mb-1">
                            {t.expenseDescriptionLabel}
                          </label>
                          <input
                            type="text"
                            value={manualExpenseForm.description}
                            onChange={(e) =>
                              setManualExpenseForm((s) => ({ ...s, description: e.target.value }))
                            }
                            placeholder={t.manualInputPlaceholderExpense}
                            className="w-full min-h-[46px] px-3 rounded-xl border border-[#CFC2DF] bg-[#FAF8F5] text-sm text-[#1F122B]"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-[#4B3F59] mb-1">
                            {t.expenseAmountLabel} (₹)
                          </label>
                          <input
                            type="number"
                            min={1}
                            inputMode="numeric"
                            value={manualExpenseForm.amount}
                            onChange={(e) =>
                              setManualExpenseForm((s) => ({ ...s, amount: e.target.value }))
                            }
                            className="w-full min-h-[46px] px-3 rounded-xl border border-[#CFC2DF] bg-[#FAF8F5] text-sm font-bold tabular-nums text-[#1F122B]"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-[#4B3F59] mb-1">
                            {t.paymentMethodLabel}
                          </label>
                          <input
                            type="text"
                            value={manualExpenseForm.paymentMethod}
                            onChange={(e) =>
                              setManualExpenseForm((s) => ({ ...s, paymentMethod: e.target.value }))
                            }
                            placeholder={t.paymentMethodOptionalPlaceholder}
                            className="w-full min-h-[46px] px-3 rounded-xl border border-[#CFC2DF] bg-[#FAF8F5] text-sm text-[#1F122B]"
                          />
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={handleDirectStructuredSubmit}
                        className="w-full min-h-[50px] rounded-2xl bg-[#F5B700] hover:bg-[#E0A600] text-[#27103A] font-bold text-base cursor-pointer"
                      >
                        {t.continueBtn}
                      </button>
                    </div>
                  )}

                  {/* Natural text box for AI extraction */}
                  <div className="rounded-3xl bg-white border border-[#E6DFEE] p-5 space-y-4">
                    <p className="text-base font-semibold text-[#1F122B]">{t.manualEntryTitle}</p>
                    <textarea
                      rows={3}
                      value={transcript}
                      onChange={(e) => setTranscript(e.target.value)}
                      placeholder={
                        voiceMode === 'EXPENSE'
                          ? t.manualInputPlaceholderExpense
                          : t.manualInputPlaceholder
                      }
                      className="w-full p-3.5 rounded-2xl border border-[#CFC2DF] bg-[#FAF8F5] text-base text-[#1F122B] focus:outline-2 focus:outline-[#4A1D6B]"
                    />
                    <button
                      type="button"
                      disabled={!transcript.trim()}
                      onClick={() => runUnderstanding(transcript)}
                      className="w-full min-h-[52px] px-5 py-3 rounded-2xl bg-[#F5B700] hover:bg-[#E0A600] disabled:opacity-50 text-[#27103A] font-bold text-base cursor-pointer"
                    >
                      {t.understandTextBtn}
                    </button>
                  </div>
                </div>
              )}

              {/* Direct Structured Fallback Form when AI Service is unavailable (Order mode) */}
              {showDirectStructuredForm && voiceMode !== 'EXPENSE' && (
                <div className="rounded-2xl bg-white border border-[#DFD5EB] p-4 space-y-3">
                  <p className="text-sm font-bold text-[#4A1D6B]">{t.manualEntryTitle}</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      placeholder={t.customerLabel}
                      value={manualWorkForm.customerName}
                      onChange={(e) =>
                        setManualWorkForm((s) => ({ ...s, customerName: e.target.value }))
                      }
                      className="min-h-[46px] px-3 rounded-xl border border-[#CFC2DF] bg-[#FAF8F5] text-sm"
                    />
                    <input
                      type="text"
                      placeholder={t.workCompletedLabel}
                      value={manualWorkForm.workDescription}
                      onChange={(e) =>
                        setManualWorkForm((s) => ({ ...s, workDescription: e.target.value }))
                      }
                      className="min-h-[46px] px-3 rounded-xl border border-[#CFC2DF] bg-[#FAF8F5] text-sm"
                    />
                    <input
                      type="number"
                      placeholder={`${t.totalAmountLabel} (₹)`}
                      value={manualWorkForm.totalAgreedAmount}
                      onChange={(e) =>
                        setManualWorkForm((s) => ({ ...s, totalAgreedAmount: e.target.value }))
                      }
                      className="min-h-[46px] px-3 rounded-xl border border-[#CFC2DF] bg-[#FAF8F5] text-sm tabular-nums"
                    />
                    <input
                      type="number"
                      placeholder={`${t.moneyReceivedLabel} (₹)`}
                      value={manualWorkForm.amountReceived}
                      onChange={(e) =>
                        setManualWorkForm((s) => ({ ...s, amountReceived: e.target.value }))
                      }
                      className="min-h-[46px] px-3 rounded-xl border border-[#CFC2DF] bg-[#FAF8F5] text-sm tabular-nums"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleDirectStructuredSubmit}
                    className="w-full min-h-[48px] rounded-xl bg-[#4A1D6B] text-white font-semibold text-sm cursor-pointer"
                  >
                    {t.continueBtn}
                  </button>
                </div>
              )}

              {/* Clearly Distinguished Demo Simulation Section */}
              {recorder.status !== 'recording' && (
                <div className="rounded-2xl bg-[#F5F0FA] border border-[#DFD5EB] p-4 space-y-2.5">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#4A1D6B]">
                    <Sparkles className="w-4 h-4 shrink-0" />
                    <span>{t.demoSectionLabel}</span>
                  </div>
                  <p className="text-xs text-[#5C4E69]">{t.demoSectionNote}</p>
                  <div className="grid grid-cols-1 gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setVoiceMode('ORDER');
                        setTranscript(t.demoScenario1Text);
                        runUnderstanding(t.demoScenario1Text);
                      }}
                      className="min-h-[44px] text-left px-3.5 py-2 rounded-xl bg-white border border-[#D4C5E6] hover:border-[#4A1D6B] text-sm font-medium text-[#1F122B] cursor-pointer"
                    >
                      {t.demoScenario1Label}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setVoiceMode('PAYMENT');
                        setTranscript(t.demoScenario2Text);
                        runUnderstanding(t.demoScenario2Text);
                      }}
                      className="min-h-[44px] text-left px-3.5 py-2 rounded-xl bg-white border border-[#D4C5E6] hover:border-[#4A1D6B] text-sm font-medium text-[#1F122B] cursor-pointer"
                    >
                      {t.demoScenario2Label}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setVoiceMode('EXPENSE');
                        setTranscript(t.demoScenario3Text);
                        runUnderstanding(t.demoScenario3Text);
                      }}
                      className="min-h-[44px] text-left px-3.5 py-2 rounded-xl bg-white border border-[#D4C5E6] hover:border-[#4A1D6B] text-sm font-medium text-[#1F122B] cursor-pointer"
                    >
                      {t.demoScenario3Label}
                    </button>
                  </div>
                </div>
              )}
            </>
          )}

          {(phase === 'transcribing' || phase === 'understanding') && (
            <div className="rounded-3xl bg-white border border-[#E6DFEE] p-8 text-center space-y-4">
              <div className="w-16 h-16 mx-auto rounded-full bg-[#F5F0FA] text-[#4A1D6B] flex items-center justify-center">
                <Mic className="w-8 h-8 animate-pulse" />
              </div>
              <p className="text-lg font-bold text-[#1F122B]">
                {phase === 'transcribing' ? t.processingVoiceState : t.understandingWorkState}
              </p>
              {transcript && (
                <div className="rounded-2xl bg-[#FAF8F5] border border-[#EBE5F2] p-3 text-sm text-[#4B3F59]">
                  <p className="text-xs font-semibold text-[#6A5B7A]">{t.recognisedTextLabel}</p>
                  <p className="mt-1 font-medium text-[#1F122B]">“{transcript}”</p>
                </div>
              )}
              <button
                type="button"
                onClick={handleCancelProcessing}
                className="min-h-[44px] px-5 py-2 rounded-xl bg-[#FAF8F5] border border-[#DFD5EB] text-[#4A1D6B] font-semibold text-sm cursor-pointer"
              >
                {t.cancelBtn}
              </button>
            </div>
          )}

          {phase === 'review' && (
            <div className="rounded-3xl bg-white border border-[#E6DFEE] p-5 space-y-4">
              <div className="flex items-center gap-2 text-[#14532D]">
                <CheckCircle2 className="w-5 h-5 shrink-0" />
                <label htmlFor="recognized-transcript" className="text-base font-bold">
                  {t.recognisedTextLabel}
                </label>
              </div>
              <textarea
                id="recognized-transcript"
                rows={3}
                value={transcript}
                onChange={(e) => setTranscript(e.target.value)}
                className="w-full p-3.5 rounded-2xl border border-[#CFC2DF] bg-[#FAF8F5] text-base text-[#1F122B] focus:outline-2 focus:outline-[#4A1D6B]"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  disabled={!transcript.trim()}
                  onClick={() => runUnderstanding(transcript, 'review')}
                  className="min-h-[52px] px-5 py-3 rounded-2xl bg-[#F5B700] hover:bg-[#E0A600] disabled:opacity-50 text-[#27103A] font-bold text-base cursor-pointer"
                >
                  {t.understandTextBtn}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setErrorBanner(null);
                    setInputMode('voice');
                    setPhase('capture');
                  }}
                  className="min-h-[52px] px-5 py-3 rounded-2xl bg-white border border-[#D4C5E6] text-[#4A1D6B] font-semibold text-base flex items-center justify-center gap-2 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>{t.recordAgainBtn}</span>
                </button>
              </div>
            </div>
          )}

          {phase === 'clarify' && understanding && (
            <div className="space-y-4">
              <div className="rounded-2xl bg-[#FDF6E2] border border-[#F2D98D] p-4 space-y-2">
                <p className="text-base font-bold text-[#5C3A00]">{t.clarifyTitle}</p>
                <p className="text-sm text-[#5C3A00] leading-relaxed">
                  {understanding.clarificationMessage}
                </p>
              </div>

              <div className="rounded-2xl bg-white border border-[#E6DFEE] p-4 space-y-3">
                <label className="block text-xs font-semibold text-[#6A5B7A]">
                  {t.recognisedTextLabel}
                </label>
                <textarea
                  rows={3}
                  value={transcript}
                  onChange={(e) => setTranscript(e.target.value)}
                  className="w-full p-3 rounded-xl border border-[#CFC2DF] bg-[#FAF8F5] text-base text-[#1F122B] focus:outline-2 focus:outline-[#4A1D6B]"
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => runUnderstanding(transcript)}
                    className="min-h-[48px] px-4 py-2.5 rounded-xl bg-[#F5B700] hover:bg-[#E0A600] text-[#27103A] font-bold text-sm cursor-pointer"
                  >
                    {t.understandTextBtn}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setErrorBanner(null);
                      setPhase('capture');
                    }}
                    className="min-h-[48px] px-4 py-2.5 rounded-xl bg-white border border-[#D4C5E6] text-[#4A1D6B] font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>{t.recordAgainBtn}</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {phase === 'select_entry' && understanding?.candidateEntries && (
            <div className="space-y-4">
              <div className="rounded-2xl bg-[#F5F0FA] border border-[#DFD5EB] p-4">
                <p className="text-base font-bold text-[#4A1D6B]">{t.selectWorkEntryTitle}</p>
                <p className="text-sm text-[#4B3F59] mt-1">{understanding.clarificationMessage}</p>
              </div>

              <div className="space-y-2.5">
                {understanding.candidateEntries.map((entry) => (
                  <button
                    key={entry.id}
                    type="button"
                    onClick={() => handleSelectCandidateEntry(entry)}
                    className="w-full text-left p-4 rounded-2xl bg-white border border-[#DFD5EB] hover:border-[#4A1D6B] flex items-center justify-between gap-3 cursor-pointer"
                  >
                    <div className="min-w-0">
                      <p className="font-bold text-[#1F122B] truncate">{entry.workDescription}</p>
                      <p className="text-xs text-[#6A5B7A] mt-0.5">
                        {formatReadableDate(entry.workDate, language)} · {t.totalAmountLabel}:{' '}
                        {formatRupees(entry.totalAgreedAmount)}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-xs text-[#734A00]">{t.pendingBalanceShort}</p>
                      <p className="text-base font-bold text-[#5C3A00] tabular-nums">
                        {formatRupees(entry.pendingAmount)}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {phase === 'confirm' && confirmation && (
            <div className="space-y-4">
              {transcript && (
                <div className="rounded-2xl bg-white border border-[#EBE5F2] px-4 py-3 text-sm text-[#4B3F59]">
                  <span className="text-xs font-semibold text-[#6A5B7A]">
                    {t.recognisedTextLabel}{' '}
                  </span>
                  <span className="font-medium text-[#1F122B]">“{transcript}”</span>
                </div>
              )}

              <ConfirmationView
                language={language}
                confirmation={confirmation}
                isSaving={isSaving}
                errorMessage={saveError}
                speech={speech}
                onConfirmNewWork={handleConfirmNewWork}
                onConfirmAdditionalPayment={handleConfirmPayment}
                onConfirmExpense={handleConfirmExpense}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

