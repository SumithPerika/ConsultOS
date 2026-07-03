import React from 'react';
import { Check } from 'lucide-react';

interface WizardProgressProps {
  currentStep: number;
  steps: string[];
}

export default function WizardProgress({ currentStep, steps }: WizardProgressProps) {
  return (
    <div className="w-full py-6 border-b border-zinc-900 bg-zinc-950/50 backdrop-blur-md sticky top-0 z-20 px-6">
      <div className="max-w-4xl mx-auto flex items-center justify-between">
        {steps.map((step, idx) => {
          const stepNumber = idx + 1;
          const isCompleted = currentStep > stepNumber;
          const isActive = currentStep === stepNumber;

          return (
            <React.Fragment key={step}>
              <div className="flex items-center gap-3">
                <div
                  className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-mono font-medium border transition-all duration-300 ${
                    isCompleted
                      ? 'bg-indigo-500/10 border-indigo-500 text-indigo-400'
                      : isActive
                      ? 'bg-zinc-100 border-zinc-100 text-zinc-950 shadow-lg shadow-white/5'
                      : 'bg-zinc-900/50 border-zinc-800 text-zinc-500'
                  }`}
                >
                  {isCompleted ? <Check size={14} strokeWidth={2.5} /> : stepNumber}
                </div>
                <span
                  className={`text-xs font-medium tracking-tight hidden sm:inline transition-colors duration-300 ${
                    isActive ? 'text-zinc-100' : isCompleted ? 'text-zinc-400' : 'text-zinc-600'
                  }`}
                >
                  {step}
                </span>
              </div>
              {idx < steps.length - 1 && (
                <div
                  className={`h-[1px] flex-1 mx-4 transition-colors duration-500 ${
                    currentStep > stepNumber ? 'bg-indigo-500/30' : 'bg-zinc-800/60'
                  }`}
                />
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
}