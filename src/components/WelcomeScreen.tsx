import { useState } from 'react';
import { ArrowRight, Check, Mic, Scissors, Volume2, VolumeX } from 'lucide-react';
import { getLanguageOption, getTranslations, LANGUAGE_OPTIONS } from '../i18n/translations.ts';
import type { ActiveLanguage, LanguageOption } from '../types.ts';

interface WelcomeScreenProps {
  selectedLanguage: ActiveLanguage;
  hasMatchingVoice: boolean;
  onSelectLanguage: (lang: ActiveLanguage) => void;
  onContinue: () => void;
}

export function WelcomeScreen({
  selectedLanguage,
  hasMatchingVoice,
  onSelectLanguage,
  onContinue,
}: WelcomeScreenProps) {
  const t = getTranslations(selectedLanguage);
  const selectedOption = getLanguageOption(selectedLanguage);
  const [imgFailed, setImgFailed] = useState(false);

  const handleLanguageTap = (option: LanguageOption) => {
    onSelectLanguage(option.code);
  };

  return (
    <div className="min-h-dvh bg-[#FAF8F5] text-[#1F122B] flex flex-col justify-between">
      <main className="w-full max-w-5xl mx-auto px-4 sm:px-8 py-6 sm:py-10 flex-1 flex flex-col justify-center">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left column: Brand & Welcome Illustration */}
          <div className="lg:col-span-5 flex flex-col gap-5">
            <div>
              <p className="text-sm font-semibold text-[#4A1D6B] tracking-wide">
                Hisaab Bol · {t.appName}
              </p>
              <h1 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-[#1F122B] leading-tight [text-wrap:balance]">
                {t.tagline}
              </h1>
              <p className="mt-3 text-base sm:text-lg text-[#4B3F59] leading-relaxed">
                {t.welcomeSubtitle}
              </p>
            </div>

            <div className="rounded-3xl overflow-hidden border border-[#E6DFEE] bg-white shadow-sm">
              {!imgFailed ? (
                <img
                  src="/src/assets/images/welcome_tailor_illustration_1795968193886.jpg"
                  alt="Home-based tailor smiling at her sewing table"
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="w-full aspect-[4/3] object-cover"
                />
              ) : (
                <div className="w-full aspect-[4/3] bg-gradient-to-br from-[#F3ECF9] to-[#FDF6E2] flex flex-col items-center justify-center p-6 text-center">
                  <div className="w-16 h-16 rounded-2xl bg-[#4A1D6B] text-[#F5B700] flex items-center justify-center mb-3">
                    <Scissors className="w-8 h-8" />
                  </div>
                  <p className="text-lg font-semibold text-[#4A1D6B]">{t.welcomeTitle}</p>
                </div>
              )}
            </div>
          </div>

          {/* Right column: 10-Language Mother-Tongue Selector */}
          <div className="lg:col-span-7 bg-white rounded-3xl border border-[#E6DFEE] p-5 sm:p-7 shadow-sm">
            <div className="flex items-center justify-between gap-4 mb-4">
              <h2 className="text-xl sm:text-2xl font-bold text-[#1F122B]">
                {t.chooseLanguageLabel}
              </h2>
              <span className="text-xs sm:text-sm font-medium text-[#4A1D6B] flex items-center gap-1.5 shrink-0">
                <Mic className="w-4 h-4" />
                {selectedOption.speechLocale}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-2 gap-3">
              {LANGUAGE_OPTIONS.map((option) => {
                const isSelected = option.code === selectedLanguage;
                return (
                  <button
                    key={option.code}
                    type="button"
                    onClick={() => handleLanguageTap(option)}
                    aria-pressed={isSelected}
                    className={`min-h-[68px] text-left px-4 py-3 rounded-2xl border transition-all flex items-center justify-between gap-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4A1D6B] cursor-pointer ${
                      isSelected
                        ? 'bg-[#4A1D6B] text-white border-[#4A1D6B] shadow-sm'
                        : 'bg-[#FAF8F5] text-[#1F122B] border-[#DFD5EB] hover:border-[#4A1D6B] hover:bg-[#F5F0FA]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-lg font-bold leading-snug truncate">
                        {option.nativeName}
                      </div>
                      <div
                        className={`text-xs mt-0.5 flex items-center gap-1.5 ${
                          isSelected ? 'text-[#EADCF8]' : 'text-[#6A5B7A]'
                        }`}
                      >
                        <span>{option.englishName}</span>
                        <span aria-hidden="true">·</span>
                        <span>{option.speechLocale}</span>
                      </div>
                    </div>

                    {isSelected && (
                      <span className="w-7 h-7 rounded-full bg-[#F5B700] text-[#27103A] flex items-center justify-center shrink-0">
                        <Check className="w-4 h-4 stroke-[2.75]" />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Honest per-device capability indicator for the selected language */}
            <div className="mt-4 rounded-2xl bg-[#FAF8F5] border border-[#EBE5F2] p-3.5 space-y-2 text-xs sm:text-sm text-[#4B3F59]">
              <p className="font-medium text-[#1F122B]">{t.languageCapabilityNote}</p>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-0.5">
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#14532D]">
                  <Mic className="w-3.5 h-3.5 shrink-0" />
                  <span>{t.sttStatusReady}</span>
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 font-semibold ${
                    hasMatchingVoice ? 'text-[#14532D]' : 'text-[#734A00]'
                  }`}
                >
                  {hasMatchingVoice ? (
                    <Volume2 className="w-3.5 h-3.5 shrink-0" />
                  ) : (
                    <VolumeX className="w-3.5 h-3.5 shrink-0" />
                  )}
                  <span>{hasMatchingVoice ? t.ttsStatusAvailable : t.ttsStatusUnavailable}</span>
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={onContinue}
              className="mt-5 w-full min-h-[56px] px-6 py-3.5 rounded-2xl bg-[#F5B700] hover:bg-[#E0A600] active:scale-[0.99] text-[#27103A] font-bold text-lg flex items-center justify-center gap-3 shadow-sm transition-all cursor-pointer"
            >
              <span>{t.continueBtn}</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
