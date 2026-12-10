import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Mic, MicOff, Wand2 } from 'lucide-react';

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
  onChange: (nextValue: string) => void;
  onSubmit: () => void;
  onInsertSample: () => void;
  onListeningChange: (listening: boolean) => void;
  disabled: boolean;
  isComplete: boolean;
}

export function AnswerComposer({
  value,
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

  const toggleVoiceInput = () => {
    if (isRecording) {
      stopRecording();
      return;
    }

    setSpeechNotice(null);
    const win = window as WindowWithSpeech;
    const SpeechCtor = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!SpeechCtor) {
      setSpeechNotice(
        'Voice input requires Chrome, Edge, or Safari Web Speech API. Type your answer below or click Sample Answer.'
      );
      return;
    }

    try {
      const recognition = new SpeechCtor();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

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
          setSpeechNotice('Microphone permission was denied. Allow mic access or type your response.');
        } else if (event.error !== 'aborted') {
          setSpeechNotice(`Voice capture stopped (${event.error}). You can continue typing.`);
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
      setIsRecording(true);
      onListeningChange(true);
    } catch {
      setSpeechNotice('Could not start voice recognition in this browser context.');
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
        Your interview answer
      </label>

      {interimText && (
        <div className="mb-2 rounded-xl border border-rose-300 bg-rose-50 px-3 py-1.5 text-xs font-medium text-rose-900">
          Hearing: <span className="italic">{interimText}</span>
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
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={handleKeyDown}
        disabled={disabled || isComplete}
        placeholder={
          isComplete
            ? 'Interview complete! Click "Start New Interview" to practice another round.'
            : 'Explain your architecture, trade-offs, and edge cases... (Ctrl/Cmd + Enter to send)'
        }
        className="w-full resize-none rounded-xl border-2 border-slate-900 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#4F46E5] disabled:bg-slate-100 disabled:text-slate-500"
      />

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={toggleVoiceInput}
            disabled={disabled || isComplete}
            aria-label={isRecording ? 'Stop voice recording' : 'Start voice answer'}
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
                <span>Stop Mic</span>
              </>
            ) : (
              <>
                <Mic className="h-4 w-4" aria-hidden="true" />
                <span>Voice Answer</span>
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
            <span>Sample Answer</span>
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
          <span>Send Answer</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
