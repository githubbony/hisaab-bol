import { useCallback, useEffect, useState } from 'react';
import { BarChart3, CheckCircle2, Home, LogOut, Mic, Settings, Users } from 'lucide-react';
import {
  fetchCurrentUser,
  fetchDiary,
  logoutAccount,
  resetDemoDiary,
  savePreferredLanguage,
} from './api/client.ts';
import { AuthScreen } from './components/AuthScreen.tsx';
import { BrandMark } from './components/BrandLogo.tsx';
import { BusinessFinancesDashboard } from './components/BusinessFinancesDashboard.tsx';
import { CustomerDashboard } from './components/CustomerDashboard.tsx';
import { HomeScreen } from './components/HomeScreen.tsx';
import { LandingPage } from './components/LandingPage.tsx';
import { SettingsScreen } from './components/SettingsScreen.tsx';
import { VoiceFlowModal } from './components/VoiceFlowModal.tsx';
import { useSpeechSynthesis } from './hooks/useSpeechSynthesis.ts';
import { getTranslations, VALID_LANGUAGE_CODES } from './i18n/translations.ts';
import type {
  ActiveLanguage,
  AuthUser,
  DiaryState,
  VoiceIntentMode,
  WorkEntry,
} from './types.ts';

type ScreenId = 'home' | 'customers' | 'finances' | 'settings';

const LANG_STORAGE_KEY = 'hisaab_bol_language';

const EMPTY_DIARY: DiaryState = {
  entries: [],
  payments: [],
  expenses: [],
  totals: {
    totalAgreed: 0,
    totalReceived: 0,
    totalPending: 0,
    totalExpenses: 0,
    netCashAfterExpenses: 0,
    estimatedProfit: 0,
    customerCount: 0,
    entryCount: 0,
    paidCount: 0,
    expenseCount: 0,
  },
};

function readInitialLanguage(): ActiveLanguage {
  try {
    const saved = localStorage.getItem(LANG_STORAGE_KEY);
    if (saved && VALID_LANGUAGE_CODES.has(saved)) {
      return saved as ActiveLanguage;
    }
  } catch {
    // Ignore storage read error
  }
  return 'en';
}

export default function App() {
  const [language, setLanguage] = useState<ActiveLanguage>(readInitialLanguage);
  const [hasExplicitlySelectedLanguage, setHasExplicitlySelectedLanguage] = useState(false);
  const [unauthView, setUnauthView] = useState<'landing' | 'auth'>('landing');
  const [authInitialMode, setAuthInitialMode] = useState<'login' | 'register'>('login');
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [authNotice, setAuthNotice] = useState<string | null>(null);

  const [activeScreen, setActiveScreen] = useState<ScreenId>('home');
  const [customerSubView, setCustomerSubView] = useState<'customers' | 'work' | 'payments'>(
    'customers',
  );
  const [diary, setDiary] = useState<DiaryState>(EMPTY_DIARY);
  const [isLoadingDiary, setIsLoadingDiary] = useState(false);
  const [voiceModalOpen, setVoiceModalOpen] = useState(false);
  const [voiceModalInitialMode, setVoiceModalInitialMode] = useState<VoiceIntentMode>('ORDER');
  const [openManualExpenseForm, setOpenManualExpenseForm] = useState(false);
  const [paymentTargetEntry, setPaymentTargetEntry] = useState<WorkEntry | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const t = getTranslations(language);
  const speech = useSpeechSynthesis(language);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 4500);
  }, []);

  const loadDiary = useCallback(async () => {
    setIsLoadingDiary(true);
    try {
      const data = await fetchDiary();
      setDiary(data);
    } catch (err) {
      const status = (err as { status?: number })?.status;
      if (status === 401) {
        setAuthUser(null);
        setDiary(EMPTY_DIARY);
      }
    } finally {
      setIsLoadingDiary(false);
    }
  }, []);

  // Restore authenticated session across browser refreshes via HttpOnly cookie
  useEffect(() => {
    let active = true;
    (async () => {
      const existingUser = await fetchCurrentUser();
      if (!active) return;
      if (existingUser) {
        setAuthUser(existingUser);
        if (existingUser.preferredLanguage && VALID_LANGUAGE_CODES.has(existingUser.preferredLanguage)) {
          setLanguage(existingUser.preferredLanguage);
          try {
            localStorage.setItem(LANG_STORAGE_KEY, existingUser.preferredLanguage);
          } catch {
            // Ignore storage write error
          }
        }
      }
      setIsCheckingAuth(false);
    })();
    return () => {
      active = false;
    };
  }, []);

  // Load ONLY the logged-in user's diary whenever authUser changes
  useEffect(() => {
    if (!authUser) {
      setDiary(EMPTY_DIARY);
      return;
    }
    loadDiary();
  }, [authUser, loadDiary]);

  const handleSelectLanguage = useCallback(
    (lang: ActiveLanguage) => {
      setLanguage(lang);
      setHasExplicitlySelectedLanguage(true);
      try {
        localStorage.setItem(LANG_STORAGE_KEY, lang);
      } catch {
        // Ignore storage write error
      }
      if (authUser) {
        savePreferredLanguage(lang);
      }
    },
    [authUser],
  );

  const handleOpenLogin = useCallback(() => {
    setAuthNotice(null);
    setAuthInitialMode('login');
    setUnauthView('auth');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleOpenSignUp = useCallback(() => {
    setAuthNotice(null);
    setAuthInitialMode('register');
    setUnauthView('auth');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleAuthenticated = useCallback(
    (user: AuthUser, isNewAccount: boolean) => {
      setAuthNotice(null);
      setDiary(EMPTY_DIARY);
      setActiveScreen('home');
      setAuthUser(user);

      // Retain the language selected on the public landing page / auth screen when logging in,
      // or restore the user's saved account language if they didn't switch languages before logging in.
      const activeLang: ActiveLanguage = hasExplicitlySelectedLanguage
        ? language
        : user.preferredLanguage && VALID_LANGUAGE_CODES.has(user.preferredLanguage)
          ? user.preferredLanguage
          : language;

      if (hasExplicitlySelectedLanguage && !isNewAccount && user.preferredLanguage !== language) {
        savePreferredLanguage(language);
      }

      if (activeLang !== language) {
        setLanguage(activeLang);
      }
      try {
        localStorage.setItem(LANG_STORAGE_KEY, activeLang);
      } catch {
        // Ignore storage write error
      }

      const nextT = getTranslations(activeLang);
      showToast(isNewAccount ? nextT.registerSuccessMsg : nextT.loginSuccessMsg(user.fullName));
    },
    [hasExplicitlySelectedLanguage, language, showToast],
  );

  const handleLogout = useCallback(async () => {
    speech.stop();
    setVoiceModalOpen(false);
    setPaymentTargetEntry(null);
    setOpenManualExpenseForm(false);
    await logoutAccount();
    setAuthUser(null);
    setDiary(EMPTY_DIARY);
    setToastMessage(null);
    setActiveScreen('home');
    setAuthInitialMode('login');
    setUnauthView('auth');
    setAuthNotice(t.logoutSuccessMsg);
  }, [speech, t.logoutSuccessMsg]);

  const handleOpenNewVoice = () => {
    setPaymentTargetEntry(null);
    setVoiceModalInitialMode('ORDER');
    setOpenManualExpenseForm(false);
    setVoiceModalOpen(true);
  };

  const handleOpenExpenseVoice = () => {
    setPaymentTargetEntry(null);
    setVoiceModalInitialMode('EXPENSE');
    setOpenManualExpenseForm(false);
    setVoiceModalOpen(true);
  };

  const handleOpenExpenseManual = () => {
    setPaymentTargetEntry(null);
    setVoiceModalInitialMode('EXPENSE');
    setOpenManualExpenseForm(true);
    setVoiceModalOpen(true);
  };

  const handleOpenPaymentForEntry = (entry: WorkEntry) => {
    setPaymentTargetEntry(entry);
    setVoiceModalInitialMode('PAYMENT');
    setOpenManualExpenseForm(false);
    setVoiceModalOpen(true);
  };

  const handleSavedFromVoice = (updatedDiary: DiaryState, successMessage: string) => {
    setDiary(updatedDiary);
    setVoiceModalOpen(false);
    setPaymentTargetEntry(null);
    setOpenManualExpenseForm(false);
    showToast(successMessage);
  };

  const handleDiaryUpdated = (updatedDiary: DiaryState, successMessage: string) => {
    setDiary(updatedDiary);
    showToast(successMessage);
  };

  const handleResetDemo = async () => {
    const updated = await resetDemoDiary();
    setDiary(updated);
    setActiveScreen('home');
    showToast(t.resetSuccessMsg);
  };

  if (isCheckingAuth) {
    return (
      <div className="min-h-dvh bg-[#FAF8F5] text-[#4A1D6B] flex items-center justify-center p-6">
        <div className="rounded-3xl bg-white border border-[#E6DFEE] px-8 py-6 text-center shadow-xs">
          <p className="text-xl font-bold">{t.appName}</p>
        </div>
      </div>
    );
  }

  if (!authUser) {
    if (unauthView === 'landing') {
      return (
        <LandingPage
          language={language}
          hasMatchingVoice={speech.hasMatchingVoice}
          onSelectLanguage={handleSelectLanguage}
          onOpenLogin={handleOpenLogin}
          onOpenSignUp={handleOpenSignUp}
        />
      );
    }

    return (
      <AuthScreen
        language={language}
        initialMode={authInitialMode}
        noticeMessage={authNotice}
        onSelectLanguage={handleSelectLanguage}
        onBackToLanding={() => {
          setAuthNotice(null);
          setUnauthView('landing');
        }}
        onAuthenticated={handleAuthenticated}
      />
    );
  }

  return (
    <div className="min-h-dvh bg-[#FAF8F5] text-[#1F122B] flex flex-col">
      {/* Top Navigation Bar (Strict 3-Zone Contract on Desktop, Compact 52px on Mobile) */}
      <header className="sticky top-0 z-30 h-[52px] md:h-16 bg-white/95 backdrop-blur-md border-b border-[#E6DFEE]">
        <div className="max-w-6xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-4 md:gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => setActiveScreen('home')}
            className="flex items-center gap-2 text-lg sm:text-xl font-bold tracking-tight text-[#4A1D6B] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <BrandMark size={30} />
            <span>{t.appName}</span>
          </button>

          {/* Zone 2: 4 Clean Single-Line Nav Links (Desktop) */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-semibold">
            {(
              [
                { id: 'home', label: t.navHome },
                { id: 'customers', label: t.navCustomers },
                { id: 'finances', label: t.navBusinessFinances },
                { id: 'settings', label: t.navSettings },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (item.id === 'customers') setCustomerSubView('customers');
                  setActiveScreen(item.id);
                }}
                className={`py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  activeScreen === item.id
                    ? 'text-[#4A1D6B] underline underline-offset-8 decoration-2'
                    : 'text-[#5C4E69] hover:text-[#1F122B]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Zone 3: Speak Action + Logout */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleOpenNewVoice}
              className="min-h-[40px] px-3.5 sm:px-4 py-1.5 rounded-xl bg-[#F5B700] hover:bg-[#E0A600] text-[#27103A] font-bold text-xs sm:text-sm flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Mic className="w-4 h-4" />
              <span>{t.speakButtonLabel}</span>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              aria-label={t.logoutBtn}
              title={t.logoutBtn}
              className="min-h-[40px] px-2.5 sm:px-3 py-1.5 rounded-xl bg-[#FAF8F5] border border-[#DFD5EB] hover:border-[#4A1D6B] text-[#4A1D6B] font-semibold text-xs sm:text-sm flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">{t.logoutBtn}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 pt-5 pb-24 md:py-8">
        {toastMessage && (
          <div
            role="status"
            className="mb-5 rounded-2xl bg-[#EEF8F2] border border-[#CBEBD7] px-4 py-3 text-sm sm:text-base font-semibold text-[#14532D] flex items-center gap-2.5"
          >
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <span>{toastMessage}</span>
          </div>
        )}

        {isLoadingDiary ? (
          <div className="rounded-3xl bg-white border border-[#E6DFEE] p-8 text-center text-[#5C4E69]">
            ...
          </div>
        ) : activeScreen === 'home' ? (
          <HomeScreen
            language={language}
            workerName={authUser.fullName}
            diary={diary}
            onOpenVoice={handleOpenNewVoice}
            onOpenExpenseVoice={handleOpenExpenseVoice}
            onNavigateCustomers={(subView = 'customers') => {
              setCustomerSubView(subView);
              setActiveScreen('customers');
            }}
            onNavigateBusinessFinances={() => setActiveScreen('finances')}
            onNavigateSettings={() => setActiveScreen('settings')}
            onSelectEntryForPayment={handleOpenPaymentForEntry}
          />
        ) : activeScreen === 'customers' ? (
          <CustomerDashboard
            language={language}
            diary={diary}
            initialSubView={customerSubView}
            onStartAddPayment={handleOpenPaymentForEntry}
            onOpenVoiceOrder={handleOpenNewVoice}
          />
        ) : activeScreen === 'finances' ? (
          <BusinessFinancesDashboard
            language={language}
            diary={diary}
            speech={speech}
            onOpenExpenseVoice={handleOpenExpenseVoice}
            onOpenExpenseManual={handleOpenExpenseManual}
            onDiaryUpdated={handleDiaryUpdated}
          />
        ) : (
          <SettingsScreen
            language={language}
            user={authUser}
            hasMatchingVoice={speech.hasMatchingVoice}
            onSelectLanguage={handleSelectLanguage}
            onResetDemo={handleResetDemo}
            onLogout={handleLogout}
            onNotify={showToast}
          />
        )}
      </main>

      {/* Mobile Fixed Bottom Navigation Bar (4 destinations, 64px height) */}
      <nav
        aria-label="Primary"
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-md border-t border-[#E6DFEE] pb-safe"
      >
        <div className="grid grid-cols-4 h-16 items-center">
          {(
            [
              { id: 'home', label: t.navHome, Icon: Home },
              { id: 'customers', label: t.navCustomers, Icon: Users },
              { id: 'finances', label: t.navBusinessFinances, Icon: BarChart3 },
              { id: 'settings', label: t.navSettings, Icon: Settings },
            ] as const
          ).map(({ id, label, Icon }) => {
            const isActive = activeScreen === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  if (id === 'customers') setCustomerSubView('customers');
                  setActiveScreen(id);
                }}
                className={`h-full flex flex-col items-center justify-center gap-1 px-1 cursor-pointer ${
                  isActive ? 'text-[#4A1D6B]' : 'text-[#6A5B7A]'
                }`}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.5]' : ''}`} />
                <span className="text-[11px] font-semibold truncate max-w-full">{label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Voice Recording, AI Extraction & Confirmation Flow */}
      <VoiceFlowModal
        isOpen={voiceModalOpen}
        language={language}
        prefilledEntryForPayment={paymentTargetEntry}
        initialVoiceMode={voiceModalInitialMode}
        openManualExpenseForm={openManualExpenseForm}
        speech={speech}
        onClose={() => {
          setVoiceModalOpen(false);
          setPaymentTargetEntry(null);
          setOpenManualExpenseForm(false);
        }}
        onSaved={handleSavedFromVoice}
      />
    </div>
  );
}
