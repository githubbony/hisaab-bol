import { useEffect, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Eye,
  EyeOff,
  Globe,
  HelpCircle,
  Lock,
  LogIn,
  Mic,
  ShieldCheck,
  User,
  UserPlus,
} from 'lucide-react';
import heroCommunityImg from '../assets/images/hero_hisaab_community_1796049398810.jpg';
import { loginAccount, registerAccount } from '../api/client.ts';
import { getTranslations, LANGUAGE_OPTIONS } from '../i18n/translations.ts';
import type { ActiveLanguage, AuthUser } from '../types.ts';
import { BrandMark } from './BrandLogo.tsx';

interface AuthScreenProps {
  language: ActiveLanguage;
  initialMode?: 'login' | 'register';
  noticeMessage?: string | null;
  onSelectLanguage: (lang: ActiveLanguage) => void;
  onBackToLanding?: () => void;
  onAuthenticated: (user: AuthUser, isNewAccount: boolean) => void;
}

function isValidIdentifierInput(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return false;
  if (trimmed.includes('@')) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed);
  }
  let digits = trimmed.replace(/[\s\-().]/g, '');
  if (digits.startsWith('+')) digits = digits.slice(1);
  if (!/^\d+$/.test(digits)) return false;
  if (digits.length === 11 && digits.startsWith('0')) digits = digits.slice(1);
  if (digits.length === 12 && digits.startsWith('91')) digits = digits.slice(2);
  if (digits.length === 10) return /^[6-9]\d{9}$/.test(digits);
  return digits.length >= 10 && digits.length <= 15;
}

export function AuthScreen({
  language,
  initialMode = 'login',
  noticeMessage,
  onSelectLanguage,
  onBackToLanding,
  onAuthenticated,
}: AuthScreenProps) {
  const t = getTranslations(language);
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [fullName, setFullName] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showForgotInfo, setShowForgotInfo] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setMode(initialMode);
    setError(null);
    setShowForgotInfo(false);
  }, [initialMode]);

  const switchMode = (nextMode: 'login' | 'register') => {
    setMode(nextMode);
    setError(null);
    setShowForgotInfo(false);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setError(null);

    if (mode === 'register' && fullName.trim().length < 2) {
      setError(t.authValidationName);
      return;
    }
    if (!isValidIdentifierInput(identifier)) {
      setError(t.authValidationIdentifier);
      return;
    }
    if (password.length < 6) {
      setError(t.authValidationPassword);
      return;
    }

    setIsSubmitting(true);
    try {
      if (mode === 'register') {
        const res = await registerAccount({
          fullName: fullName.trim(),
          identifier: identifier.trim(),
          password,
          preferredLanguage: language,
        });
        onAuthenticated(res.user, true);
      } else {
        const res = await loginAccount({
          identifier: identifier.trim(),
          password,
        });
        onAuthenticated(res.user, false);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : t.serviceErrorTitle);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-dvh bg-[#FAF8F5] text-[#1F122B] flex flex-col">
      {/* Compact Top Bar with Brand, Back to Home & Quick Language Switcher */}
      <header className="h-[58px] bg-white/95 border-b border-[#E6DFEE] px-4 sm:px-6">
        <div className="max-w-6xl mx-auto h-full flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            {onBackToLanding && (
              <button
                type="button"
                onClick={onBackToLanding}
                className="min-h-[38px] px-2.5 py-1 rounded-xl border border-[#E6DFEE] hover:border-[#4A1D6B] text-xs sm:text-sm font-semibold text-[#4A1D6B] flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>{t.navHome}</span>
              </button>
            )}
            <button
              type="button"
              onClick={onBackToLanding}
              className="flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <BrandMark size={30} />
              <span className="text-lg sm:text-xl font-bold tracking-tight text-[#4A1D6B]">
                {t.appName}
              </span>
            </button>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Globe className="w-4 h-4 text-[#4A1D6B] shrink-0" aria-hidden="true" />
            <label htmlFor="auth-lang-select" className="sr-only">
              {t.chooseLanguageLabel}
            </label>
            <select
              id="auth-lang-select"
              value={language}
              onChange={(e) => onSelectLanguage(e.target.value as ActiveLanguage)}
              className="min-h-[38px] max-w-[165px] sm:max-w-none px-2.5 py-1 rounded-xl bg-[#FAF8F5] border border-[#DFD5EB] text-xs sm:text-sm font-semibold text-[#1F122B]"
            >
              {LANGUAGE_OPTIONS.map((opt) => (
                <option key={opt.code} value={opt.code}>
                  {opt.nativeName} ({opt.englishName})
                </option>
              ))}
            </select>
          </div>
        </div>
      </header>

      <main className="w-full max-w-5xl mx-auto px-4 sm:px-8 py-6 sm:py-10 flex-1 flex flex-col justify-center">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left Column: Inclusive Brand Story & Community Visual */}
          <div className="lg:col-span-5 space-y-5">
            <div>
              <p className="text-sm font-semibold text-[#4A1D6B] tracking-wide">
                Hisaab Bol · {t.appName}
              </p>
              <h1 className="mt-1.5 text-2xl sm:text-4xl font-bold tracking-tight text-[#1F122B] leading-tight [text-wrap:balance]">
                {t.tagline}
              </h1>
              <p className="mt-2.5 text-sm sm:text-base text-[#4B3F59] leading-relaxed">
                {t.authRegisterSubtitle}
              </p>
            </div>

            <div className="hidden sm:block rounded-3xl overflow-hidden border border-[#E6DFEE] bg-white shadow-sm">
              {!imgFailed ? (
                <img
                  src={heroCommunityImg}
                  alt="Diverse Indian small-business owners, shopkeepers, service providers, and vendors using Hisaab Bol on their smartphones"
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="w-full aspect-[4/3] object-cover block"
                />
              ) : (
                <div className="w-full aspect-[4/3] bg-gradient-to-br from-[#F3ECF9] to-[#FDF6E2] flex flex-col items-center justify-center p-6 text-center">
                  <div className="w-16 h-16 rounded-2xl bg-[#4A1D6B] text-[#F5B700] flex items-center justify-center mb-3">
                    <Mic className="w-8 h-8" />
                  </div>
                  <p className="text-lg font-semibold text-[#4A1D6B]">{t.appName}</p>
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Login & Registration Card */}
          <div className="lg:col-span-7 bg-white rounded-3xl border border-[#E6DFEE] p-5 sm:p-8 shadow-sm space-y-5">
            {noticeMessage && (
              <div
                role="status"
                className="rounded-2xl bg-[#EEF8F2] border border-[#CBEBD7] px-4 py-3 text-sm font-semibold text-[#14532D]"
              >
                {noticeMessage}
              </div>
            )}

            {/* 2-Tab Switcher: Log In | Create Account */}
            <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#EFE9F5] rounded-2xl">
              <button
                type="button"
                onClick={() => switchMode('login')}
                className={`min-h-[46px] px-3 py-2 rounded-xl text-sm sm:text-base font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                  mode === 'login'
                    ? 'bg-[#4A1D6B] text-white shadow-xs'
                    : 'text-[#5C4E69] hover:text-[#1F122B]'
                }`}
              >
                <LogIn className="w-4 h-4 shrink-0" />
                <span>{t.authTabLogin}</span>
              </button>

              <button
                type="button"
                onClick={() => switchMode('register')}
                className={`min-h-[46px] px-3 py-2 rounded-xl text-sm sm:text-base font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                  mode === 'register'
                    ? 'bg-[#4A1D6B] text-white shadow-xs'
                    : 'text-[#5C4E69] hover:text-[#1F122B]'
                }`}
              >
                <UserPlus className="w-4 h-4 shrink-0" />
                <span>{t.authTabRegister}</span>
              </button>
            </div>

            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-[#1F122B]">
                {mode === 'login' ? t.authLoginTitle : t.authRegisterTitle}
              </h2>
              <p className="mt-1 text-sm text-[#5C4E69]">
                {mode === 'login' ? t.authLoginSubtitle : t.authRegisterSubtitle}
              </p>
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-2xl bg-[#FEF2F2] border border-[#FECACA] p-3.5 flex items-start gap-2.5 text-sm font-semibold text-[#991B1B]"
              >
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              {mode === 'register' && (
                <div>
                  <label
                    htmlFor="auth-fullname"
                    className="block text-sm font-semibold text-[#4B3F59] mb-1.5"
                  >
                    {t.fullNameLabel}
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-[#6A5B7A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="auth-fullname"
                      type="text"
                      autoComplete="name"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder={t.fullNamePlaceholder}
                      className="w-full min-h-[50px] pl-10 pr-4 py-2.5 rounded-2xl border border-[#CFC2DF] bg-[#FAF8F5] text-base text-[#1F122B] focus:outline-2 focus:outline-[#4A1D6B]"
                    />
                  </div>
                </div>
              )}

              <div>
                <label
                  htmlFor="auth-identifier"
                  className="block text-sm font-semibold text-[#4B3F59] mb-1.5"
                >
                  {t.identifierLabel}
                </label>
                <input
                  id="auth-identifier"
                  type="text"
                  autoComplete="username"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder={t.identifierPlaceholder}
                  className="w-full min-h-[50px] px-4 py-2.5 rounded-2xl border border-[#CFC2DF] bg-[#FAF8F5] text-base text-[#1F122B] focus:outline-2 focus:outline-[#4A1D6B]"
                />
              </div>

              <div>
                <label
                  htmlFor="auth-password"
                  className="block text-sm font-semibold text-[#4B3F59] mb-1.5"
                >
                  {t.passwordLabel}
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#6A5B7A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="auth-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={t.passwordPlaceholder}
                    className="w-full min-h-[50px] pl-10 pr-12 py-2.5 rounded-2xl border border-[#CFC2DF] bg-[#FAF8F5] text-base text-[#1F122B] focus:outline-2 focus:outline-[#4A1D6B]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? t.hidePasswordLabel : t.showPasswordLabel}
                    className="absolute right-2 top-1/2 -translate-y-1/2 min-h-[40px] min-w-[40px] flex items-center justify-center text-[#5C4E69] hover:text-[#4A1D6B] cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
                {mode === 'register' && (
                  <p className="mt-1.5 text-xs text-[#6A5B7A]">{t.passwordHint}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full min-h-[54px] px-6 py-3 rounded-2xl bg-[#F5B700] hover:bg-[#E0A600] disabled:opacity-60 text-[#27103A] font-bold text-base sm:text-lg flex items-center justify-center gap-2 shadow-sm transition-colors cursor-pointer"
              >
                {mode === 'login' ? (
                  <>
                    <LogIn className="w-5 h-5" />
                    <span>{isSubmitting ? t.loggingInBtn : t.loginBtn}</span>
                  </>
                ) : (
                  <>
                    <UserPlus className="w-5 h-5" />
                    <span>{isSubmitting ? t.creatingAccountBtn : t.registerBtn}</span>
                  </>
                )}
              </button>
            </form>

            {mode === 'login' && (
              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => setShowForgotInfo((prev) => !prev)}
                  className="text-sm font-semibold text-[#4A1D6B] hover:underline inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <HelpCircle className="w-4 h-4" />
                  <span>{t.forgotPasswordBtn}</span>
                </button>

                {showForgotInfo && (
                  <div className="mt-3 rounded-2xl bg-[#FAF8F5] border border-[#EBE5F2] p-4 text-xs sm:text-sm text-[#4B3F59] space-y-1">
                    <p className="font-bold text-[#1F122B]">{t.forgotPasswordTitle}</p>
                    <p className="leading-relaxed">{t.forgotPasswordBody}</p>
                  </div>
                )}
              </div>
            )}

            <div className="pt-3 border-t border-[#F0EBF5] flex items-start gap-2.5 text-xs text-[#5C4E69]">
              <ShieldCheck className="w-4 h-4 text-[#4A1D6B] shrink-0 mt-0.5" />
              <p className="leading-relaxed">{t.storageInfoBody}</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
