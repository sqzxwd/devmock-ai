import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Mic, MicOff, Wand2 } from 'lucide-react';
import { UI_COPY } from '../data/i18n';
import type { AppLocale } from '../types/interview';

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionErrorEventLike {
  error: string;
}

interface SpeechRecognitionInstance {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionInstance;

interface WindowWithSpeech extends Window {
  SpeechRecognition?: SpeechRecognitionCtor;
  webkitSpeechRecognition?: SpeechRecognitionCtor;
}

interface AnswerComposerProps {
  value: string;
  locale: AppLocale;
  onChange: (nextValue: string) => void;
  onSubmit: () => void;
  onInsertSample: () => void;
  onListeningChange: (listening: boolean) => void;
  disabled: boolean;
  isComplete: boolean;
}

export function AnswerComposer({
  value,
  locale,
  onChange,
  onSubmit,
  onInsertSample,
  onListeningChange,
  disabled,
  isComplete,
}: AnswerComposerProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [interimText, setInterimText] = useState('');
  const [speechNotice, setSpeechNotice] = useState<string | null>(null);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const latestValueRef = useRef(value);
  const copy = UI_COPY[locale].composer;

  useEffect(() => {
    latestValueRef.current = value;
  }, [value]);

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // Ignore teardown error
        }
      }
    };
  }, []);

  const stopRecording = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore stop errors
      }
      recognitionRef.current = null;
    }
    setIsRecording(false);
    setInterimText('');
    onListeningChange(false);
  };

  useEffect(() => {
    if ((disabled || isComplete) && isRecording) {
      stopRecording();
    }
  }, [disabled, isComplete, isRecording]);

  useEffect(() => {
    if (isRecording) {
      stopRecording();
    }
    setSpeechNotice(null);
  }, [locale]);

  const toggleVoiceInput = () => {
    if (isRecording) {
      stopRecording();
      return;
    }

    setSpeechNotice(null);
    const win = window as WindowWithSpeech;
    const SpeechCtor = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!SpeechCtor) {
      setSpeechNotice(copy.noSpeechApi);
      return;
    }

    try {
      const recognition = new SpeechCtor();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = locale === 'ru' ? 'ru-RU' : 'en-US';

      recognition.onresult = (event) => {
        let finalChunk = '';
        let interimChunk = '';

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const res = event.results[i];
          const transcript = res[0]?.transcript ?? '';
          if (res.isFinal) {
            finalChunk += transcript;
          } else {
            interimChunk += transcript;
          }
        }

        if (finalChunk.trim()) {
          const base = latestValueRef.current.trim();
          const joined = base ? `${base} ${finalChunk.trim()}` : finalChunk.trim();
          onChange(joined);
        }
        setInterimText(interimChunk.trim());
      };

      recognition.onerror = (event) => {
        if (event.error === 'not-allowed') {
          setSpeechNotice(copy.micDenied);
        } else if (event.error !== 'aborted') {
          setSpeechNotice(copy.micError(event.error));
        }
        stopRecording();
      };

      recognition.onend = () => {
        setIsRecording(false);
        setInterimText('');
        onListeningChange(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
      setSpeechNotice(copy.micActive);
      setIsRecording(true);
      onListeningChange(true);
    } catch {
      setSpeechNotice(copy.micStartFailed);
      stopRecording();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      if (!disabled && value.trim()) {
        onSubmit();
      }
    }
  };

  return (
    <div className="border-t-2 border-slate-900 bg-slate-50/80 p-4 rounded-b-2xl">
      <label htmlFor="candidate-answer-input" className="sr-only">
        {copy.label}
      </label>

      {interimText && (
        <div className="mb-2 rounded-xl border border-rose-300 bg-rose-50 px-3 py-1.5 text-xs font-medium text-rose-900">
          {copy.hearing} <span className="italic">{interimText}</span>
        </div>
      )}

      {speechNotice && (
        <div
          role="status"
          className="mb-2 rounded-xl border border-amber-400 bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-950"
        >
          {speechNotice}
        </div>
      )}

      <textarea
        id="candidate-answer-input"
        rows={3}
        maxLength={4000}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={handleKeyDown}
        disabled={disabled || isComplete}
        placeholder={isComplete ? copy.placeholderComplete : copy.placeholderActive}
        className="w-full resize-none rounded-xl border-2 border-slate-900 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#4F46E5] disabled:bg-slate-100 disabled:text-slate-500"
      />

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={toggleVoiceInput}
            disabled={disabled || isComplete}
            aria-label={isRecording ? copy.voiceStop : copy.voiceStart}
            aria-pressed={isRecording}
            className={`tactile-btn inline-flex items-center gap-2 rounded-xl border-2 border-slate-900 px-3.5 py-2 text-xs font-bold whitespace-nowrap disabled:opacity-50 ${
              isRecording
                ? 'bg-[#F43F5E] text-white'
                : 'bg-[#FACC15] text-slate-900 hover:bg-yellow-300'
            }`}
          >
            {isRecording ? (
              <>
                <MicOff className="h-4 w-4" aria-hidden="true" />
                <span>{copy.voiceStop}</span>
              </>
            ) : (
              <>
                <Mic className="h-4 w-4" aria-hidden="true" />
                <span>{copy.voiceStart}</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onInsertSample}
            disabled={disabled || isComplete}
            className="inline-flex items-center gap-1.5 rounded-xl border-2 border-slate-900 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition-colors whitespace-nowrap disabled:opacity-50"
          >
            <Wand2 className="h-3.5 w-3.5 text-[#4F46E5]" aria-hidden="true" />
            <span>{copy.sampleAnswer}</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            if (isRecording) stopRecording();
            onSubmit();
          }}
          disabled={disabled || isComplete || !value.trim()}
          className="tactile-btn inline-flex items-center gap-2 rounded-xl border-2 border-slate-900 bg-[#4F46E5] px-5 py-2 text-xs font-extrabold text-white hover:bg-indigo-700 whitespace-nowrap disabled:opacity-45 disabled:shadow-none"
        >
          <span>{copy.sendAnswer}</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
