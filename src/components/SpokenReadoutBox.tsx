import { Volume2, VolumeX, Square } from 'lucide-react';
import type { TranslationBundle } from '../i18n/translations.ts';

interface SpokenReadoutBoxProps {
  text: string;
  isSpeaking: boolean;
  hasMatchingVoice: boolean;
  onSpeak: () => void;
  onStop: () => void;
  t: TranslationBundle;
}

export function SpokenReadoutBox({
  text,
  isSpeaking,
  hasMatchingVoice,
  onSpeak,
  onStop,
  t,
}: SpokenReadoutBoxProps) {
  if (!text) return null;

  return (
    <div className="rounded-2xl bg-[#F5F0FA] border border-[#DFD5EB] p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold text-[#4A1D6B] flex items-center gap-1.5">
            {hasMatchingVoice ? (
              <Volume2 className="w-4 h-4 shrink-0" />
            ) : (
              <VolumeX className="w-4 h-4 shrink-0" />
            )}
            <span>{t.spokenMessageTitle}</span>
          </p>
          <p className="mt-1.5 text-base font-medium text-[#1F122B] leading-relaxed">{text}</p>
        </div>

        <button
          type="button"
          onClick={isSpeaking ? onStop : onSpeak}
          className="min-h-[44px] px-4 py-2 rounded-xl bg-white border border-[#D4C5E6] hover:border-[#4A1D6B] text-[#4A1D6B] font-semibold text-sm flex items-center gap-2 shrink-0 whitespace-nowrap cursor-pointer"
        >
          {isSpeaking ? (
            <>
              <Square className="w-4 h-4 fill-current" />
              <span>{t.stopSpeakingBtn}</span>
            </>
          ) : (
            <>
              <Volume2 className="w-4 h-4" />
              <span>{t.listenAgainBtn}</span>
            </>
          )}
        </button>
      </div>

      {!hasMatchingVoice && (
        <p className="mt-2.5 text-xs text-[#6E4700] bg-[#FDF6E2] border border-[#F2D98D] rounded-xl px-3 py-2">
          {t.ttsUnavailableNotice}
        </p>
      )}
    </div>
  );
}
