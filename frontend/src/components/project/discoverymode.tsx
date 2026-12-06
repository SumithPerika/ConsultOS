import React from 'react';
import { StepComponentProps } from '@/components/project/types';
import { UploadCloud, Mic, Keyboard, FileText, ArrowLeft, ArrowRight } from 'lucide-react';

export default function DiscoveryMode({ formData, updateFormData, onNext, onBack }: StepComponentProps) {
  const methods = [
    { id: 'upload', label: 'Meeting Upload', desc: 'Process audio/video files via AI transcription', icon: <UploadCloud size={16} /> },
    { id: 'voice', label: 'Voice Notes', desc: 'Stream dictation directly into workspace context', icon: <Mic size={16} /> },
    { id: 'manual', label: 'Manual Input', desc: 'Raw structuring using rich text parameters', icon: <Keyboard size={16} /> },
    { id: 'documents', label: 'Existing Docs', desc: 'Ingest Legacy PDFs, Markdown, or spec files', icon: <FileText size={16} /> },
  ] as const;

  return (
    <div className="space-y-6 max-w-xl mx-auto">
      <div className="space-y-1">
        <h2 className="text-xl font-semibold tracking-tight text-zinc-100">Context Discovery Mode</h2>
        <p className="text-xs text-zinc-400">Choose how the AI engine should ingest project background constraints.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
        {methods.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => updateFormData({ discoveryMethod: m.id })}
            className={`p-4 rounded-xl border text-left transition-all relative ${
              formData.discoveryMethod === m.id
                ? 'bg-indigo-500/5 border-indigo-500/80 shadow-md shadow-indigo-500/5'
                : 'bg-zinc-900/30 border-zinc-800/60 hover:border-zinc-700/80'
            }`}
          >
            <div className={`p-2 rounded-lg w-fit ${formData.discoveryMethod === m.id ? 'bg-indigo-500/10 text-indigo-400' : 'bg-zinc-800 text-zinc-400'}`}>
              {m.icon}
            </div>
            <h3 className="text-xs font-medium text-zinc-200 mt-3">{m.label}</h3>
            <p className="text-[11px] text-zinc-500 mt-0.5 leading-normal">{m.desc}</p>
          </button>
        ))}
      </div>

      <div className="space-y-1.5">
        <label className="text-[11px] font-medium uppercase tracking-wider text-zinc-400">Contextual Raw Log / Notes</label>
        <textarea
          rows={3}
          placeholder="Paste meeting logs, transcript snippets, or raw assumptions here..."
          value={formData.discoveryNotes}
          onChange={(e) => updateFormData({ discoveryNotes: e.target.value })}
          className="w-full bg-zinc-900/60 border border-zinc-800/80 rounded-lg px-3 py-2 text-sm text-zinc-200 focus:outline-none focus:border-indigo-500/80 transition-colors placeholder:text-zinc-600 resize-none"
        />
      </div>

      <div className="pt-4 border-t border-zinc-900 flex justify-between">
        <button type="button" onClick={onBack} className="inline-flex items-center gap-1.5 text-zinc-400 hover:text-zinc-200 text-xs font-medium px-3 py-2 transition-colors">
          <ArrowLeft size={14} /> Back
        </button>
        <button type="button" onClick={onNext} className="inline-flex items-center gap-1.5 bg-zinc-100 hover:bg-white text-zinc-950 text-xs font-medium px-4 py-2 rounded-lg transition-colors shadow-sm">
          Continue <ArrowRight size={14} />
        </button>
      </div>
    </div>
  );
}
