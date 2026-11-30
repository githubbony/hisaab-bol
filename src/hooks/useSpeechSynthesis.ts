import { useCallback, useEffect, useState } from 'react';
import type { ActiveLanguage } from '../types.ts';

import { getLanguageOption } from '../i18n/translations.ts';

interface SpeechState {
  isSupported: boolean;
  hasMatchingVoice: boolean;
  isSpeaking: boolean;
  lastSpokenText: string;
  playbackAttempted: boolean;
  audioPlayed: boolean;
  speak: (text: string) => void;
  stop: () => void;
}

function findBestVoice(voices: SpeechSynthesisVoice[], lang: ActiveLanguage): SpeechSynthesisVoice | null {
  const option = getLanguageOption(lang);
  const preferredLocale = option.speechLocale.toLowerCase();
  const prefixes = lang === 'or' ? ['or', 'ory'] : [lang.toLowerCase()];

  const exact = voices.find((v) => v.lang.toLowerCase().replace('_', '-') === preferredLocale);
  if (exact) return exact;

  const byPrefix = voices.find((v) => {
    const normalized = v.lang.toLowerCase().replace('_', '-');
    return prefixes.some((p) => normalized === p || normalized.startsWith(`${p}-`));
  });
  if (byPrefix) return byPrefix;

  return null;
}

export function useSpeechSynthesis(language: ActiveLanguage): SpeechState {
  const isSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [lastSpokenText, setLastSpokenText] = useState('');
  const [playbackAttempted, setPlaybackAttempted] = useState(false);
  const [audioPlayed, setAudioPlayed] = useState(false);

  useEffect(() => {
    if (!isSupported) return;

    const updateVoices = () => {
      const list = window.speechSynthesis.getVoices();
      setVoices(list);
    };

    updateVoices();
    window.speechSynthesis.addEventListener('voiceschanged', updateVoices);
    return () => {
      window.speechSynthesis.removeEventListener('voiceschanged', updateVoices);
    };
  }, [isSupported]);

  const matchingVoice = isSupported ? findBestVoice(voices, language) : null;
  const hasMatchingVoice = Boolean(matchingVoice);

  const stop = useCallback(() => {
    if (!isSupported) return;
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
  }, [isSupported]);

  const speak = useCallback(
    (text: string) => {
      setLastSpokenText(text);
      setPlaybackAttempted(true);

      if (!isSupported) {
        setAudioPlayed(false);
        setIsSpeaking(false);
        return;
      }

      const currentVoices = window.speechSynthesis.getVoices();
      const voice = findBestVoice(currentVoices, language);

      if (!voice) {
        // Honest fallback: never pretend audio played when no matching voice is available
        setAudioPlayed(false);
        setIsSpeaking(false);
        return;
      }

      try {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.voice = voice;
        utterance.lang = voice.lang;
        utterance.rate = 0.94;
        utterance.pitch = 1.0;

        utterance.onstart = () => {
          setIsSpeaking(true);
          setAudioPlayed(true);
        };
        utterance.onend = () => {
          setIsSpeaking(false);
        };
        utterance.onerror = () => {
          setIsSpeaking(false);
          setAudioPlayed(false);
        };

        window.speechSynthesis.speak(utterance);
      } catch {
        setIsSpeaking(false);
        setAudioPlayed(false);
      }
    },
    [isSupported, language],
  );

  useEffect(() => {
    return () => {
      if (isSupported) {
        window.speechSynthesis.cancel();
      }
    };
  }, [isSupported]);

  return {
    isSupported,
    hasMatchingVoice,
    isSpeaking,
    lastSpokenText,
    playbackAttempted,
    audioPlayed,
    speak,
    stop,
  };
}
