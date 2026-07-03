import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { StepComponentProps } from '@/components/project/types';
import { ArrowLeft, Rocket, ShieldCheck } from 'lucide-react';

export default function ReviewWorkspace({ formData, onBack }: Omit<StepComponentProps, 'updateFormData' | 'onNext'>) {
  const router = useRouter();
  const [isPending, setIsPending] = useState(false);

  const selectedOutputs = Object.entries(formData.outputs)
    .filter(([_, enabled]) => enabled)
    .map(([key]) => key.toUpperCase());

  const handleCreateProject = async () => {
    setIsPending(true);
    // Simulate orchestration sequence prior to page flip
    setTimeout(() => {
      router.push('/projects/demo/discovery');
    }, 800);
  };

  return (
    <div className="space-y-6 max-w-xl mx-auto">
      <div className="space-y-1">
        <h2 className="text-xl font-semibold tracking-tight text-zinc-100">Final Verification</h2>
        <p className="text-xs text-zinc-400">Confirm parameters prior to executing workspace agent allocation.</p>
      </div>

      <div className="border border-zinc-800/60 bg-gradient-to-b from-zinc-900/40 to-zinc-900/10 rounded-xl p-5 space-y-4 divide-y divide-zinc-900">
        <div className="grid grid-cols-2 gap-y-3 gap-x-4 text-xs">
          <div>
            <span className="text-[10px] uppercase tracking-wider text-zinc-500 block">Project Identity</span>
            <span className="font-medium text-zinc-200">{formData.projectName || 'Unnamed Instance'}</span>
          </div>
          <div>
            <span className="text-[10px] uppercase tracking-wider text-zinc-500 block">Client Entity</span>
            <span className="font-medium text-zinc-200">{formData.clientName || 'N/A'}</span>
          </div>
          <div>
            <span className="text-[10px] uppercase tracking-wider text-zinc-500 block">Compute Urgency</span>
            <span className="font-medium text-amber-400 uppercase tracking-wide font-mono text-[11px]">{formData.priority}</span>
          </div>
          <div>
            <span className="text-[10px] uppercase tracking-wider text-zinc-500 block">Timeline Scope</span>
            <span className="font-medium text-zinc-200">{formData.timeline}</span>
          </div>
        </div>

        <div className="pt-3">
          <span className="text-[10px] uppercase tracking-wider text-zinc-500 block mb-1">Target Synthesis Payload</span>
          <div className="flex flex-wrap gap-1.5 mt-1.5">
            {selectedOutputs.length > 0 ? (
              selectedOutputs.map((out) => (
                <span key={out} className="text-[10px] font-mono bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 px-2 py-0.5 rounded">
                  {out}
                </span>
              ))
            ) : (
              <span className="text-[11px] text-zinc-500 italic">No targets selected (System Default Mode)</span>
            )}
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-zinc-900 bg-zinc-950 p-3.5 flex items-center gap-3">
        <ShieldCheck className="text-emerald-500 shrink-0" size={18} />
        <p className="text-[11px] text-zinc-400 leading-normal">
          Allocating this node spins up 3 background workflows to map your ingestion data against core architectural frameworks.
        </p>
      </div>

      <div className="pt-4 border-t border-zinc-900 flex justify-between">
        <button 
          type="button" 
          onClick={onBack} 
          disabled={isPending}
          className="inline-flex items-center gap-1.5 text-zinc-400 hover:text-zinc-200 text-xs font-medium px-3 py-2 transition-colors disabled:opacity-40"
        >
          <ArrowLeft size={14} /> Back
        </button>
        <button
          type="button"
          onClick={handleCreateProject}
          disabled={isPending}
          className="inline-flex items-center gap-1.5 bg-indigo-500 hover:bg-indigo-400 text-white text-xs font-medium px-5 py-2.5 rounded-lg transition-colors shadow-lg shadow-indigo-500/10 disabled:opacity-50"
        >
          {isPending ? 'Provisioning Runtime...' : 'Provision Project Workspace'} <Rocket size={14} />
        </button>
      </div>
    </div>
  );
}