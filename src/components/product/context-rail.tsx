"use client";

import type { ReactNode } from "react";
import { CircleAlert, Radio, Sparkles } from "lucide-react";
import { StatusPill } from "./primitives";

export type ContextFact = {
  label: string;
  value: string;
  tone?: "neutral" | "live" | "ok" | "warn" | "bad";
};

export function ContextRail({
  title = "Context",
  state,
  facts,
  blockers,
  nextAction,
  children,
}: {
  title?: string;
  state?: string;
  facts?: ContextFact[];
  blockers?: string[];
  nextAction?: string;
  children?: ReactNode;
}) {
  return (
    <aside className="flex h-full flex-col gap-4 overflow-y-auto p-4">
      <div>
        <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#3330b9]">
          {title}
        </p>
        {state ? (
          <div className="mt-3">
            <StatusPill label={state} tone="live" />
          </div>
        ) : null}
      </div>

      {facts && facts.length > 0 ? (
        <div className="rounded-2xl border border-[#0b152a]/[0.08] bg-[#ffffff]/90 p-4">
          <p className="mb-3 flex items-center gap-1.5 text-[11px] uppercase tracking-[0.16em] text-[#6b7280]">
            <Radio className="h-3 w-3" /> Now
          </p>
          <ul className="space-y-3">
            {facts.map((f) => (
              <li key={f.label} className="flex items-start justify-between gap-3">
                <span className="text-[12px] text-[#5a6479]">{f.label}</span>
                <span className="text-right text-[12px] font-medium text-[var(--fg-1)]">
                  {f.value}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {blockers && blockers.length > 0 ? (
        <div className="rounded-2xl border border-rose-500/20 bg-rose-500/5 p-4">
          <p className="mb-2 flex items-center gap-1.5 text-[11px] uppercase tracking-[0.16em] text-rose-700">
            <CircleAlert className="h-3 w-3" /> Blocking
          </p>
          <ul className="space-y-1.5">
            {blockers.map((b) => (
              <li key={b} className="text-[12px] leading-relaxed text-[#3a4660]">
                {b}
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {nextAction ? (
        <div className="rounded-2xl border border-[rgba(51,48,185,0.25)] bg-[rgba(51,48,185,0.08)] p-4">
          <p className="mb-2 flex items-center gap-1.5 text-[11px] uppercase tracking-[0.16em] text-[#4f46e5]">
            <Sparkles className="h-3 w-3" /> Suggested next
          </p>
          <p className="text-[13px] leading-relaxed text-[var(--fg-1)]">{nextAction}</p>
        </div>
      ) : null}

      {children}
    </aside>
  );
}
