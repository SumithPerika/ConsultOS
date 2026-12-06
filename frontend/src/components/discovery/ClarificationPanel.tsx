"use client";

import { MessageSquareWarning } from "lucide-react";

import { useDiscoveryStore } from "@/store/discovery";

export function ClarificationPanel() {
  const questions = useDiscoveryStore(
    (state) => state.clarificationQuestions
  );

  return (
    <section className="rounded-[2rem] border border-white/10 bg-zinc-950/70 p-6 shadow-[0_0_0_1px_rgba(255,255,255,0.02)]">
      <div className="flex items-center gap-2">
        <MessageSquareWarning className="h-5 w-5 text-amber-400" />

        <h3 className="text-lg font-semibold text-white">
          Clarification Questions
        </h3>
      </div>

      {questions.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-white/10 p-8 text-center">
          <p className="text-sm text-zinc-400">
            AI-generated clarification questions will appear here after discovery analysis.
          </p>
        </div>
      ) : (
        <div className="mt-6 space-y-3">
          {questions.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl border border-white/10 bg-white/5 p-4"
            >
              <p className="text-sm font-medium text-white">
                {item.question}
              </p>

              {item.answer ? (
                <p className="mt-3 text-sm leading-6 text-zinc-400">
                  {item.answer}
                </p>
              ) : (
                <p className="mt-3 text-xs text-amber-300">
                  Awaiting response
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}