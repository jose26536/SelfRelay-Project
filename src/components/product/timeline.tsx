"use client";

import { motion } from "framer-motion";

export type TimelineItem = {
  id: string;
  title: string;
  detail?: string;
  at: string;
  tone?: "neutral" | "ok" | "warn" | "bad" | "live";
};

const DOT: Record<NonNullable<TimelineItem["tone"]>, string> = {
  neutral: "bg-[#6b7280]",
  ok: "bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.6)]",
  warn: "bg-amber-300 shadow-[0_0_8px_rgba(251,191,36,0.5)]",
  bad: "bg-rose-400 shadow-[0_0_8px_rgba(244,63,94,0.5)]",
  live: "bg-[#3330b9] shadow-[0_0_10px_rgba(51,48,185,0.7)]",
};

export function ActivityTimeline({
  title = "Timeline",
  items,
  emptyLabel = "No history recorded for this module yet.",
}: {
  title?: string;
  items: TimelineItem[];
  emptyLabel?: string;
}) {
  return (
    <div className="rounded-2xl border border-[#0b152a]/[0.08] bg-[#ffffff]/90 p-4">
      <p className="mb-4 text-[11px] uppercase tracking-[0.16em] text-[#6b7280]">
        {title}
      </p>
      {items.length === 0 ? (
        <p className="text-[13px] text-[#5a6479]">{emptyLabel}</p>
      ) : (
        <ol className="relative space-y-4 border-l border-[#0b152a]/[0.08] pl-4">
          {items.map((item, i) => (
            <motion.li
              key={item.id}
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.04, duration: 0.3 }}
              className="relative"
            >
              <span
                className={`absolute -left-[1.35rem] top-1.5 h-2.5 w-2.5 rounded-full ${DOT[item.tone ?? "neutral"]}`}
              />
              <p className="text-[13px] font-medium text-[var(--fg-1)]">{item.title}</p>
              {item.detail ? (
                <p className="mt-0.5 text-[12px] leading-relaxed text-[#5a6479]">
                  {item.detail}
                </p>
              ) : null}
              <p className="mt-1 text-[10px] text-[#6b7280]">
                {formatWhen(item.at)}
              </p>
            </motion.li>
          ))}
        </ol>
      )}
    </div>
  );
}

function formatWhen(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
