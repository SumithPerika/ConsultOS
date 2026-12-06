"use client";

import { useRef, useState } from "react";
import { useParams } from "next/navigation";
import { Loader2, Mic, MicOff, Sparkles, Upload } from "lucide-react";

import { submitVoiceDiscovery } from "@/services/workspace.service";

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionLike {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

interface VoiceCapturePanelProps {
  onCaptured?: () => void;
}

export function VoiceCapturePanel({ onCaptured }: VoiceCapturePanelProps) {
  const params = useParams();
  const projectId =
    typeof params.projectId === "string" ? params.projectId : "";

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const audioInputRef = useRef<HTMLInputElement | null>(null);

  const [transcript, setTranscript] = useState("");
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [listening, setListening] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const toggleDictation = () => {
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: SpeechRecognitionCtor;
      webkitSpeechRecognition?: SpeechRecognitionCtor;
    };
    const Recognition = win.SpeechRecognition ?? win.webkitSpeechRecognition;

    if (!Recognition) {
      setError(
        "Live microphone dictation is unavailable in this browser. Paste notes or upload an audio recording instead."
      );
      return;
    }

    setError(null);
    const recognition = new Recognition();
    recognition.continuous = true;
    recognition.interimResults = false;
    recognition.lang = "en-US";

    recognition.onresult = (event) => {
      const parts: string[] = [];
      for (let i = 0; i < event.results.length; i += 1) {
        if (event.results[i].isFinal) {
          parts.push(event.results[i][0].transcript);
        }
      }
      if (parts.length > 0) {
        setTranscript((prev) =>
          `${prev} ${parts.join(" ")}`.trim()
        );
      }
    };

    recognition.onerror = () => {
      setListening(false);
    };

    recognition.onend = () => {
      setListening(false);
    };

    recognitionRef.current = recognition;
    recognition.start();
    setListening(true);
  };

  const handleSubmit = async () => {
    if (!projectId) return;
    if (!transcript.trim() && !audioFile) {
      setError("Enter a voice note or select an audio recording first.");
      return;
    }

    try {
      setSubmitting(true);
      setError(null);
      setMessage(null);

      await submitVoiceDiscovery(projectId, {
        transcript: transcript.trim(),
        audio: audioFile,
        runAnalysis: true,
      });

      setMessage("Voice discovery saved and AI analysis queued.");
      setTranscript("");
      setAudioFile(null);
      if (onCaptured) {
        onCaptured();
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to process voice discovery."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="rounded-[2rem] border border-white/10 bg-zinc-950/70 p-6 shadow-[0_0_0_1px_rgba(255,255,255,0.02)]">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Mic className="h-5 w-5 text-cyan-400" />
          <div>
            <h3 className="text-lg font-semibold text-white">
              Voice & Meeting Capture
            </h3>
            <p className="text-xs text-zinc-400">
              Dictate discovery notes live or upload an audio recording for Gemini transcription.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={toggleDictation}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition ${
              listening
                ? "border-red-500/40 bg-red-500/15 text-red-200"
                : "border-white/10 bg-white/5 text-zinc-200 hover:bg-white/10"
            }`}
          >
            {listening ? (
              <>
                <MicOff className="h-3.5 w-3.5" />
                Stop Dictation
              </>
            ) : (
              <>
                <Mic className="h-3.5 w-3.5" />
                Start Dictation
              </>
            )}
          </button>

          <input
            ref={audioInputRef}
            type="file"
            accept="audio/*,.mp3,.wav,.m4a,.webm,.ogg"
            className="hidden"
            onChange={(event) => {
              const file = event.target.files?.[0] ?? null;
              setAudioFile(file);
              setError(null);
            }}
          />

          <button
            type="button"
            onClick={() => audioInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-medium text-zinc-200 transition hover:bg-white/10"
          >
            <Upload className="h-3.5 w-3.5" />
            {audioFile ? audioFile.name : "Upload Audio"}
          </button>
        </div>
      </div>

      <textarea
        id="voice-transcript"
        name="voice-transcript"
        rows={3}
        value={transcript}
        onChange={(event) => setTranscript(event.target.value)}
        placeholder="Dictated text or meeting summary appears here..."
        className="mt-4 w-full resize-none rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-white outline-none placeholder:text-zinc-500 focus:border-cyan-400/40"
      />

      {error && (
        <p className="mt-3 text-xs text-red-300">{error}</p>
      )}
      {message && (
        <p className="mt-3 text-xs text-emerald-300">{message}</p>
      )}

      <div className="mt-4 flex justify-end">
        <button
          type="button"
          onClick={handleSubmit}
          disabled={submitting}
          className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-4 py-2 text-xs font-medium text-zinc-950 transition hover:bg-cyan-400 disabled:opacity-50"
        >
          {submitting ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Sparkles className="h-3.5 w-3.5" />
          )}
          {submitting ? "Transcribing & Saving..." : "Save & Analyze Voice Notes"}
        </button>
      </div>
    </section>
  );
}
