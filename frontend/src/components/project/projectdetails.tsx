import React from 'react';
import { StepComponentProps } from '@/components/project/types';
import { ArrowRight } from 'lucide-react';

export default function ProjectDetails({ formData, updateFormData, onNext }: Omit<StepComponentProps, 'onBack'>) {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onNext();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-xl mx-auto">
      <div className="space-y-1">
        <h2 className="text-xl font-semibold tracking-tight text-zinc-100">Project Core Matrix</h2>
        <p className="text-xs text-zinc-400">Initialize the metadata blueprint for your project instance.</p>
      </div>

      <div className="space-y-4 pt-2">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-[11px] font-medium uppercase tracking-wider text-zinc-400">Project Name</label>
            <input
              required
              type="text"
              placeholder="e.g., Quantum API Engine"
              value={formData.projectName}
              onChange={(e) => updateFormData({ projectName: e.target.value })}
              className="w-full bg-zinc-900/60 border border-zinc-800/80 rounded-lg px-3 py-2 text-sm text-zinc-200 focus:outline-none focus:border-indigo-500/80 transition-colors placeholder:text-zinc-600"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-[11px] font-medium uppercase tracking-wider text-zinc-400">Client Entity</label>
            <input
              required
              type="text"
              placeholder="e.g., StarkCorp Labs"
              value={formData.clientName}
              onChange={(e) => updateFormData({ clientName: e.target.value })}
              className="w-full bg-zinc-900/60 border border-zinc-800/80 rounded-lg px-3 py-2 text-sm text-zinc-200 focus:outline-none focus:border-indigo-500/80 transition-colors placeholder:text-zinc-600"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-[11px] font-medium uppercase tracking-wider text-zinc-400">Industry Vertical</label>
          <select
            value={formData.industry}
            onChange={(e) => updateFormData({ industry: e.target.value })}
            className="w-full bg-zinc-900/60 border border-zinc-800/80 rounded-lg px-3 py-2 text-sm text-zinc-300 focus:outline-none focus:border-indigo-500/80 transition-colors"
          >
            <option value="Fintech">Fintech & Asset Engineering</option>
            <option value="Healthcare">Healthcare & BioTech</option>
            <option value="SaaS">SaaS & Enterprise Infrastructure</option>
            <option value="AI">Artificial Intelligence & LLMOps</option>
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="text-[11px] font-medium uppercase tracking-wider text-zinc-400">Brief Intent & Architecture Scope</label>
          <textarea
            required
            rows={4}
            placeholder="Outline the high-level infrastructure objective, constraints, and operational goals..."
            value={formData.description}
            onChange={(e) => updateFormData({ description: e.target.value })}
            className="w-full bg-zinc-900/60 border border-zinc-800/80 rounded-lg px-3 py-2 text-sm text-zinc-200 focus:outline-none focus:border-indigo-500/80 transition-colors placeholder:text-zinc-600 resize-none"
          />
        </div>
      </div>

      <div className="pt-4 border-t border-zinc-900 flex justify-end">
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 bg-zinc-100 hover:bg-white text-zinc-950 text-xs font-medium px-4 py-2 rounded-lg transition-colors shadow-sm"
        >
          Continue <ArrowRight size={14} />
        </button>
      </div>
    </form>
  );
}