import React from 'react';
import { StepComponentProps, ProjectFormData } from '@/components/project/types';
import { ArrowLeft, ArrowRight, Sparkles } from 'lucide-react';

export default function OutputSelection({ formData, updateFormData, onNext, onBack }: StepComponentProps) {
  const availableOutputs: { key: keyof ProjectFormData['outputs']; title: string; desc: string }[] = [
    { key: 'brd', title: 'Business Requirements (BRD)', desc: 'High-level commercial alignments and ROI mappings' },
    { key: 'prd', title: 'Product Specification (PRD)', desc: 'Core feature epics, edge cases, and user expectations' },
    { key: 'srs', title: 'Software Requirements (SRS)', desc: 'Explicit interface compliance standards and functional limits' },
    { key: 'architecture', title: 'Architecture Topology', desc: 'Cloud infrastructure graph vectors and data schemas' },
    { key: 'userStories', title: 'Agile Epics & User Stories', desc: 'Direct Linear/Jira compatible execution payloads' },
    { key: 'uiFlows', title: 'Functional UI Logic Flows', desc: 'Step-by-step interactive state routing definitions' },
    { key: 'testCases', title: 'QA Matrix & Test Scripts', desc: 'E2E test conditions and automated behavior trees' },
  ];

  const toggleOutput = (key: keyof ProjectFormData['outputs']) => {
    updateFormData({
      outputs: {
        ...formData.outputs,
        [key]: !formData.outputs[key],
      },
    });
  };

  return (
    <div className="space-y-6 max-w-xl mx-auto">
      <div className="space-y-1">
        <h2 className="text-xl font-semibold tracking-tight text-zinc-100">AI Synthesis Target Targets</h2>
        <p className="text-xs text-zinc-400">Select the modular target blueprints for the autonomous workforce to compile.</p>
      </div>

      <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1 border border-zinc-900 bg-zinc-900/10 rounded-xl p-2 divide-y divide-zinc-900/60">
        {availableOutputs.map((item) => (
          <div
            key={item.key}
            onClick={() => toggleOutput(item.key)}
            className={`p-3 flex items-start gap-3 rounded-lg cursor-pointer transition-all ${
              formData.outputs[item.key]
                ? 'bg-indigo-500/[0.02] text-zinc-100'
                : 'hover:bg-zinc-900/30 text-zinc-400'
            }`}
          >
            <input
              type="checkbox"
              checked={formData.outputs[item.key]}
              readOnly
              className="mt-1 accent-indigo-500 rounded border-zinc-800 bg-zinc-900 text-indigo-600 focus:ring-0 focus:ring-offset-0 pointer-events-none"
            />
            <div className="flex-1">
              <h4 className="text-xs font-medium text-zinc-200">{item.title}</h4>
              <p className="text-[11px] text-zinc-500 mt-0.5 leading-normal">{item.desc}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="pt-4 border-t border-zinc-900 flex justify-between">
        <button type="button" onClick={onBack} className="inline-flex items-center gap-1.5 text-zinc-400 hover:text-zinc-200 text-xs font-medium px-3 py-2 transition-colors">
          <ArrowLeft size={14} /> Back
        </button>
        <button type="button" onClick={onNext} className="inline-flex items-center gap-1.5 bg-zinc-100 hover:bg-white text-zinc-950 text-xs font-medium px-4 py-2 rounded-lg transition-colors shadow-sm">
          Review Blueprint <Sparkles size={13} className="ml-0.5 text-indigo-500" />
        </button>
      </div>
    </div>
  );
}