import { useState, type FormEvent } from 'react';
import {
  Check,
  Database,
  KeyRound,
  LogOut,
  Mic,
  RotateCcw,
  ShieldCheck,
  User,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { changePassword } from '../api/client.ts';
import { getTranslations, LANGUAGE_OPTIONS } from '../i18n/translations.ts';
import type { ActiveLanguage, AuthUser, LanguageOption } from '../types.ts';

interface SettingsScreenProps {
  language: ActiveLanguage;
  user: AuthUser;
  hasMatchingVoice: boolean;
  onSelectLanguage: (lang: ActiveLanguage) => void;
  onResetDemo: () => Promise<void>;
  onLogout: () => Promise<void>;
  onNotify: (msg: string) => void;
}

export function SettingsScreen({
  language,
  user,
  hasMatchingVoice,
  onSelectLanguage,
  onResetDemo,
  onLogout,
  onNotify,
}: SettingsScreenProps) {
  const t = getTranslations(language);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const [showChangePassword, setShowChangePassword] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [pwError, setPwError] = useState<string | null>(null);
  const [isUpdatingPw, setIsUpdatingPw] = useState(false);

  const handleLanguageClick = (opt: LanguageOption) => {
    onSelectLanguage(opt.code);
  };

  const handleConfirmReset = async () => {
    setIsResetting(true);
    try {
      await onResetDemo();
      setShowResetConfirm(false);
    } finally {
      setIsResetting(false);
    }
  };

  const handleLogoutClick = async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    try {
      await onLogout();
    } finally {
      setIsLoggingOut(false);
    }
  };

  const handleUpdatePassword = async (e: FormEvent) => {
    e.preventDefault();
    if (isUpdatingPw) return;
    setPwError(null);
    if (!currentPassword || newPassword.length < 6) {
      setPwError(t.authValidationPassword);
      return;
    }
    setIsUpdatingPw(true);
    try {
      await changePassword({ currentPassword, newPassword });
      setCurrentPassword('');
      setNewPassword('');
      setShowChangePassword(false);
      onNotify(t.passwordUpdatedMsg);
    } catch (err) {
      setPwError(err instanceof Error ? err.message : t.serviceErrorTitle);
    } finally {
      setIsUpdatingPw(false);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-[#1F122B]">{t.settingsTitle}</h1>

      {/* Private Worker Account & Logout */}
      <section className="rounded-3xl bg-white border border-[#E6DFEE] p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-12 h-12 rounded-2xl bg-[#4A1D6B] text-[#F5B700] flex items-center justify-center shrink-0">
              <User className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wide text-[#6A5B7A]">
                {t.accountSectionTitle}
              </p>
              <p className="text-lg font-bold text-[#1F122B] truncate">{user.fullName}</p>
              <p className="text-sm text-[#5C4E69] truncate">
                {t.loggedInAsLabel}: {user.identifier}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                setShowChangePassword((prev) => !prev);
                setPwError(null);
              }}
              className="min-h-[46px] px-4 py-2 rounded-2xl bg-[#FAF8F5] border border-[#DFD5EB] hover:border-[#4A1D6B] text-[#4A1D6B] font-semibold text-sm inline-flex items-center gap-2 cursor-pointer"
            >
              <KeyRound className="w-4 h-4" />
              <span>{t.changePasswordTitle}</span>
            </button>

            <button
              type="button"
              disabled={isLoggingOut}
              onClick={handleLogoutClick}
              className="min-h-[46px] px-4 py-2 rounded-2xl bg-[#4A1D6B] hover:bg-[#3A1556] text-white font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>{t.logoutBtn}</span>
            </button>
          </div>
        </div>

        {showChangePassword && (
          <form
            onSubmit={handleUpdatePassword}
            className="pt-4 border-t border-[#F0EBF5] grid grid-cols-1 sm:grid-cols-2 gap-3"
          >
            <div>
              <label className="block text-xs font-semibold text-[#4B3F59] mb-1">
                {t.currentPasswordLabel}
              </label>
              <input
                type="password"
                autoComplete="current-password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full min-h-[46px] px-3.5 rounded-xl border border-[#CFC2DF] bg-[#FAF8F5] text-sm text-[#1F122B]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#4B3F59] mb-1">
                {t.newPasswordLabel}
              </label>
              <input
                type="password"
                autoComplete="new-password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder={t.passwordPlaceholder}
                className="w-full min-h-[46px] px-3.5 rounded-xl border border-[#CFC2DF] bg-[#FAF8F5] text-sm text-[#1F122B]"
              />
            </div>
            {pwError && (
              <p role="alert" className="sm:col-span-2 text-sm font-semibold text-[#991B1B]">
                {pwError}
              </p>
            )}
            <div className="sm:col-span-2 flex items-center gap-2.5">
              <button
                type="submit"
                disabled={isUpdatingPw}
                className="min-h-[44px] px-5 py-2 rounded-xl bg-[#F5B700] hover:bg-[#E0A600] text-[#27103A] font-bold text-sm cursor-pointer"
              >
                {t.updatePasswordBtn}
              </button>
              <button
                type="button"
                onClick={() => setShowChangePassword(false)}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-white border border-[#DFD5EB] text-[#4B3F59] font-semibold text-sm cursor-pointer"
              >
                {t.cancelBtn}
              </button>
            </div>
          </form>
        )}
      </section>

      {/* Language selection & honest capability status */}
      <section className="rounded-3xl bg-white border border-[#E6DFEE] p-5 space-y-4">
        <div>
          <h2 className="text-lg font-bold text-[#1F122B]">{t.languageSettingsTitle}</h2>
          <p className="text-sm text-[#5C4E69] mt-1">{t.languageSettingsDesc}</p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
          {LANGUAGE_OPTIONS.map((opt) => {
            const isSelected = opt.code === language;
            return (
              <button
                key={opt.code}
                type="button"
                onClick={() => handleLanguageClick(opt)}
                aria-pressed={isSelected}
                className={`min-h-[62px] text-left px-3.5 py-2.5 rounded-2xl border flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-[#4A1D6B] text-white border-[#4A1D6B]'
                    : 'bg-[#FAF8F5] text-[#1F122B] border-[#DFD5EB] hover:border-[#4A1D6B]'
                }`}
              >
                <div className="min-w-0">
                  <div className="text-base font-bold truncate">{opt.nativeName}</div>
                  <div
                    className={`text-xs truncate ${
                      isSelected ? 'text-[#EADCF8]' : 'text-[#6A5B7A]'
                    }`}
                  >
                    {opt.englishName} · {opt.speechLocale}
                  </div>
                </div>
                {isSelected && (
                  <span className="w-6 h-6 rounded-full bg-[#F5B700] text-[#27103A] flex items-center justify-center shrink-0">
                    <Check className="w-3.5 h-3.5 stroke-[2.75]" />
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Live Speech Recognition & Browser TTS Check */}
        <div className="rounded-2xl bg-[#FAF8F5] border border-[#EBE5F2] p-4 space-y-2 text-sm">
          <p className="font-bold text-[#4A1D6B]">{t.languageSupportInfoTitle}</p>
          <p className="text-[#4B3F59]">{t.languageCapabilityNote}</p>
          <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-5 pt-1">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#14532D]">
              <Mic className="w-4 h-4 shrink-0" />
              <span>{t.sttStatusReady}</span>
            </span>
            <span
              className={`inline-flex items-center gap-1.5 font-semibold ${
                hasMatchingVoice ? 'text-[#14532D]' : 'text-[#734A00]'
              }`}
            >
              {hasMatchingVoice ? (
                <Volume2 className="w-4 h-4 shrink-0" />
              ) : (
                <VolumeX className="w-4 h-4 shrink-0" />
              )}
              <span>{hasMatchingVoice ? t.ttsStatusAvailable : t.ttsStatusUnavailable}</span>
            </span>
          </div>
        </div>
      </section>

      {/* Honest Data Storage Disclosure */}
      <section className="rounded-3xl bg-white border border-[#E6DFEE] p-5 space-y-2">
        <div className="flex items-center gap-2 text-[#4A1D6B]">
          <Database className="w-5 h-5" />
          <h2 className="text-lg font-bold text-[#1F122B]">{t.storageInfoTitle}</h2>
        </div>
        <p className="text-sm text-[#4B3F59] leading-relaxed">{t.storageInfoBody}</p>
      </section>

      {/* Reset Demo */}
      <section className="rounded-3xl bg-white border border-[#E6DFEE] p-5 space-y-3">
        <h2 className="text-lg font-bold text-[#1F122B]">{t.resetDemoTitle}</h2>
        <p className="text-sm text-[#5C4E69]">{t.resetDemoDesc}</p>
        <button
          type="button"
          onClick={() => setShowResetConfirm(true)}
          className="min-h-[48px] px-5 py-2.5 rounded-2xl bg-[#FEF2F2] hover:bg-[#FEE2E2] border border-[#FECACA] text-[#991B1B] font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          <span>{t.resetDemoBtn}</span>
        </button>
      </section>

      {/* Privacy & App Info */}
      <section className="rounded-3xl bg-white border border-[#E6DFEE] p-5 space-y-3">
        <div className="flex items-center gap-2 text-[#4A1D6B]">
          <ShieldCheck className="w-5 h-5" />
          <h2 className="text-lg font-bold text-[#1F122B]">{t.privacyTitle}</h2>
        </div>
        <ul className="space-y-2 text-sm text-[#4B3F59] list-disc pl-5">
          {t.privacyPoints.map((pt, idx) => (
            <li key={idx}>{pt}</li>
          ))}
        </ul>
      </section>

      {/* Reset Confirmation Modal */}
      {showResetConfirm && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={t.resetConfirmTitle}
        >
          <div className="w-full max-w-md bg-white rounded-3xl border border-[#E6DFEE] p-6 space-y-4 shadow-xl">
            <h3 className="text-xl font-bold text-[#1F122B]">{t.resetConfirmTitle}</h3>
            <p className="text-sm text-[#4B3F59] leading-relaxed">{t.resetConfirmBody}</p>
            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                disabled={isResetting}
                onClick={() => setShowResetConfirm(false)}
                className="min-h-[48px] px-4 py-2.5 rounded-2xl bg-[#FAF8F5] border border-[#DFD5EB] text-[#1F122B] font-semibold text-sm cursor-pointer"
              >
                {t.cancelBtn}
              </button>
              <button
                type="button"
                disabled={isResetting}
                onClick={handleConfirmReset}
                className="min-h-[48px] px-4 py-2.5 rounded-2xl bg-[#D92D20] hover:bg-[#B42318] text-white font-bold text-sm cursor-pointer"
              >
                {t.resetConfirmYes}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
