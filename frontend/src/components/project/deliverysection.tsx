import React from 'react';
import { StepComponentProps } from '@/components/project/types';
import { ArrowLeft, ArrowRight } from 'lucide-react';

export default function DeliverySection({ formData, updateFormData, onNext, onBack }: StepComponentProps) {
  const priorities = ['low', 'medium', 'high', 'critical'] as const;

  return (
    <div className="space-y-6 max-w-xl mx-auto">
      <div className="space-y-1">
        <h2 className="text-xl font-semibold tracking-tight text-zinc-100">Delivery Parameters</h2>
        <p className="text-xs text-zinc-400">Define pipeline urgency thresholds and structural resourcing limits.</p>
      </div>

      <div className="space-y-4 pt-2">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-[11px] font-medium uppercase tracking-wider text-zinc-400">Target Timeline Window</label>
            <select
              value={formData.timeline}
              onChange={(e) => updateFormData({ timeline: e.target.value })}
              className="w-full bg-zinc-900/60 border border-zinc-800/80 rounded-lg px-3 py-2 text-sm text-zinc-300 focus:outline-none focus:border-indigo-500/80 transition-colors"
            >
              <option value="2-weeks">Rapid Discovery (2 Weeks)</option>
              <option value="1-month">Standard Sprint Block (1 Month)</option>
              <option value="3-months">Quarterly Enterprise Mapping (3 Months)</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-[11px] font-medium uppercase tracking-wider text-zinc-400">Allocated Team Footprint</label>
            <input
              type="number"
              min={1}
              max={50}
              value={formData.teamSize}
              onChange={(e) => updateFormData({ teamSize: parseInt(e.target.value) || 1 })}
              className="w-full bg-zinc-900/60 border border-zinc-800/80 rounded-lg px-3 py-2 text-sm text-zinc-200 focus:outline-none focus:border-indigo-500/80 transition-colors"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-[11px] font-medium uppercase tracking-wider text-zinc-400">Compute Priority Weighting</label>
          <div className="grid grid-cols-4 gap-2">
            {priorities.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => updateFormData({ priority: p })}
                className={`py-2 text-xs font-medium rounded-lg capitalize border transition-all ${
                  formData.priority === p
                    ? 'bg-zinc-100 border-zinc-100 text-zinc-950 font-semibold'
                    : 'bg-zinc-900/40 border-zinc-800/60 text-zinc-400 hover:border-zinc-700'
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>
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
