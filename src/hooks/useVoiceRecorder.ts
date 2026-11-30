import { useCallback, useEffect, useRef, useState } from 'react';

export type RecorderStatus = 'idle' | 'recording' | 'denied' | 'unsupported';
export type RecorderErrorKind = 'denied' | 'not_found' | 'hardware_error' | 'unsupported' | null;

export interface RecordedAudio {
  base64: string;
  mimeType: string;
  sizeBytes: number;
}

interface UseVoiceRecorderResult {
  status: RecorderStatus;
  errorKind: RecorderErrorKind;
  durationSec: number;
  audioLevel: number;
  startRecording: () => Promise<{ ok: boolean; errorKind: RecorderErrorKind }>;
  stopRecording: () => Promise<RecordedAudio | null>;
  cancelRecording: () => void;
  clearError: () => void;
}

function getSupportedMimeType(): string {
  if (typeof MediaRecorder === 'undefined' || typeof MediaRecorder.isTypeSupported !== 'function') {
    return '';
  }
  const candidates = [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/mp4',
    'audio/ogg;codecs=opus',
  ];
  for (const type of candidates) {
    if (MediaRecorder.isTypeSupported(type)) {
      return type;
    }
  }
  return '';
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const base64 = result.includes(',') ? result.split(',')[1] : result;
      resolve(base64);
    };
    reader.onerror = () => reject(new Error('Failed to read audio recording.'));
    reader.readAsDataURL(blob);
  });
}

export function useVoiceRecorder(): UseVoiceRecorderResult {
  const isMediaSupported =
    typeof navigator !== 'undefined' &&
    Boolean(navigator.mediaDevices?.getUserMedia) &&
    typeof MediaRecorder !== 'undefined';

  const [status, setStatus] = useState<RecorderStatus>(isMediaSupported ? 'idle' : 'unsupported');
  const [errorKind, setErrorKind] = useState<RecorderErrorKind>(
    isMediaSupported ? null : 'unsupported',
  );
  const [durationSec, setDurationSec] = useState(0);
  const [audioLevel, setAudioLevel] = useState(0);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const timerRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const isStartingRef = useRef(false);
  const stopPromiseRef = useRef<Promise<RecordedAudio | null> | null>(null);
  const resolveStopRef = useRef<((val: RecordedAudio | null) => void) | null>(null);
  const stopTimeoutRef = useRef<number | null>(null);

  const cleanup = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (stopTimeoutRef.current !== null) {
      window.clearTimeout(stopTimeoutRef.current);
      stopTimeoutRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    mediaRecorderRef.current = null;
    setAudioLevel(0);
  }, []);

  useEffect(() => {
    return () => {
      cleanup();
    };
  }, [cleanup]);

  const clearError = useCallback(() => {
    setErrorKind(isMediaSupported ? null : 'unsupported');
  }, [isMediaSupported]);

  const startRecording = useCallback(async (): Promise<{
    ok: boolean;
    errorKind: RecorderErrorKind;
  }> => {
    if (!isMediaSupported) {
      setStatus('unsupported');
      setErrorKind('unsupported');
      return { ok: false, errorKind: 'unsupported' };
    }

    if (isStartingRef.current || mediaRecorderRef.current?.state === 'recording') {
      return { ok: true, errorKind: null };
    }

    isStartingRef.current = true;
    setErrorKind(null);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
      streamRef.current = stream;
      chunksRef.current = [];
      stopPromiseRef.current = null;
      resolveStopRef.current = null;

      const preferredMime = getSupportedMimeType();
      let recorder: MediaRecorder;
      try {
        recorder = preferredMime
          ? new MediaRecorder(stream, { mimeType: preferredMime })
          : new MediaRecorder(stream);
      } catch {
        recorder = new MediaRecorder(stream);
      }

      const activeMime = recorder.mimeType || preferredMime || 'audio/webm';
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      const finalizeStop = async () => {
        const chunks = chunksRef.current;
        const resolver = resolveStopRef.current;
        resolveStopRef.current = null;
        stopPromiseRef.current = null;
        cleanup();
        setStatus('idle');

        if (!resolver) return;
        if (chunks.length === 0) {
          resolver(null);
          return;
        }
        try {
          const blob = new Blob(chunks, { type: activeMime });
          if (blob.size < 64) {
            resolver(null);
            return;
          }
          const base64 = await blobToBase64(blob);
          resolver(base64 ? { base64, mimeType: activeMime, sizeBytes: blob.size } : null);
        } catch {
          resolver(null);
        }
      };

      recorder.onstop = () => {
        void finalizeStop();
      };

      recorder.onerror = () => {
        setErrorKind('hardware_error');
        void finalizeStop();
      };

      // Live audio level meter (best-effort, non-blocking)
      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (AudioCtx) {
          const ctx = new AudioCtx();
          audioCtxRef.current = ctx;
          const source = ctx.createMediaStreamSource(stream);
          const analyser = ctx.createAnalyser();
          analyser.fftSize = 256;
          source.connect(analyser);
          const dataArray = new Uint8Array(analyser.frequencyBinCount);

          const updateMeter = () => {
            analyser.getByteTimeDomainData(dataArray);
            let sum = 0;
            for (let i = 0; i < dataArray.length; i++) {
              const val = (dataArray[i] - 128) / 128;
              sum += val * val;
            }
            const rms = Math.sqrt(sum / dataArray.length);
            setAudioLevel(Math.min(1, rms * 4));
            rafRef.current = window.requestAnimationFrame(updateMeter);
          };
          rafRef.current = window.requestAnimationFrame(updateMeter);
        }
      } catch {
        // Level meter optional
      }

      setDurationSec(0);
      setStatus('recording');
      recorder.start(250);

      timerRef.current = window.setInterval(() => {
        setDurationSec((s) => s + 1);
      }, 1000);

      return { ok: true, errorKind: null };
    } catch (err) {
      cleanup();
      let kind: RecorderErrorKind = 'hardware_error';
      if (err instanceof DOMException) {
        if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
          kind = 'denied';
          setStatus('denied');
        } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
          kind = 'not_found';
          setStatus('idle');
        } else {
          kind = 'hardware_error';
          setStatus('idle');
        }
      } else {
        setStatus('idle');
      }
      setErrorKind(kind);
      return { ok: false, errorKind: kind };
    } finally {
      isStartingRef.current = false;
    }
  }, [cleanup, isMediaSupported]);

  const stopRecording = useCallback((): Promise<RecordedAudio | null> => {
    if (stopPromiseRef.current) {
      return stopPromiseRef.current;
    }

    const recorder = mediaRecorderRef.current;
    if (!recorder || recorder.state === 'inactive') {
      cleanup();
      setStatus('idle');
      return Promise.resolve(null);
    }

    const promise = new Promise<RecordedAudio | null>((resolve) => {
      resolveStopRef.current = resolve;

      // Safety timeout in case a browser fails to fire MediaRecorder.onstop
      stopTimeoutRef.current = window.setTimeout(() => {
        const resolver = resolveStopRef.current;
        resolveStopRef.current = null;
        stopPromiseRef.current = null;
        const chunks = chunksRef.current;
        cleanup();
        setStatus('idle');
        if (!resolver) return;
        if (chunks.length === 0) {
          resolver(null);
          return;
        }
        const activeMime = recorder.mimeType || 'audio/webm';
        const blob = new Blob(chunks, { type: activeMime });
        if (blob.size < 64) {
          resolver(null);
          return;
        }
        blobToBase64(blob)
          .then((base64) => resolver(base64 ? { base64, mimeType: activeMime, sizeBytes: blob.size } : null))
          .catch(() => resolver(null));
      }, 3000);

      try {
        if (recorder.state === 'recording' && typeof recorder.requestData === 'function') {
          recorder.requestData();
        }
      } catch {
        // Ignore requestData errors on browsers that don't support it
      }

      try {
        recorder.stop();
      } catch {
        const resolver = resolveStopRef.current;
        resolveStopRef.current = null;
        stopPromiseRef.current = null;
        cleanup();
        setStatus('idle');
        resolver?.(null);
      }
    });

    stopPromiseRef.current = promise;
    return promise;
  }, [cleanup]);

  const cancelRecording = useCallback(() => {
    const recorder = mediaRecorderRef.current;
    chunksRef.current = [];
    const pendingResolve = resolveStopRef.current;
    resolveStopRef.current = null;
    stopPromiseRef.current = null;
    if (pendingResolve) {
      pendingResolve(null);
    }
    if (recorder && recorder.state !== 'inactive') {
      try {
        recorder.stop();
      } catch {
        cleanup();
        setStatus('idle');
      }
    } else {
      cleanup();
      setStatus('idle');
    }
  }, [cleanup]);

  return {
    status,
    errorKind,
    durationSec,
    audioLevel,
    startRecording,
    stopRecording,
    cancelRecording,
    clearError,
  };
}
