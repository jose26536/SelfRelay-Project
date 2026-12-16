"use client";

/** Pure SVG charts from real numeric series — no placeholder data. */
export function HistoryChart({
  title,
  points,
  labels,
  emptyLabel = "No historical samples yet",
}: {
  title: string;
  points: number[];
  labels?: string[];
  emptyLabel?: string;
}) {
  const w = 320;
  const h = 120;
  const pad = 12;

  if (points.length === 0) {
    return (
      <div className="rounded-2xl border border-[#0b152a]/[0.08] bg-[#ffffff]/90 p-4">
        <p className="text-[11px] uppercase tracking-[0.16em] text-[#6b7280]">
          {title}
        </p>
        <p className="mt-6 text-[13px] text-[#5a6479]">{emptyLabel}</p>
      </div>
    );
  }

  const max = Math.max(...points, 1);
  const min = Math.min(...points, 0);
  const span = Math.max(1, max - min);
  const stepX = points.length === 1 ? 0 : (w - pad * 2) / (points.length - 1);
  const coords = points.map((v, i) => {
    const x = pad + i * stepX;
    const y = h - pad - ((v - min) / span) * (h - pad * 2);
    return { x, y, v };
  });
  const line = coords.map((c, i) => `${i === 0 ? "M" : "L"}${c.x},${c.y}`).join(" ");
  const area = `${line} L${coords[coords.length - 1]!.x},${h - pad} L${coords[0]!.x},${h - pad} Z`;

  return (
    <div className="rounded-2xl border border-[#0b152a]/[0.08] bg-[#ffffff]/90 p-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <p className="text-[11px] uppercase tracking-[0.16em] text-[#6b7280]">
          {title}
        </p>
        <p className="text-[13px] font-semibold text-[var(--fg-1)]">
          {points[points.length - 1]}
        </p>
      </div>
      <svg viewBox={`0 0 ${w} ${h}`} className="h-28 w-full" role="img" aria-label={title}>
        <defs>
          <linearGradient id="hist-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3330b9" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#3330b9" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="hist-stroke" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#c026d3" />
            <stop offset="50%" stopColor="#3330b9" />
            <stop offset="100%" stopColor="#2563eb" />
          </linearGradient>
        </defs>
        <path d={area} fill="url(#hist-fill)" />
        <path d={line} fill="none" stroke="url(#hist-stroke)" strokeWidth="2.5" />
        {coords.map((c, i) => (
          <circle key={i} cx={c.x} cy={c.y} r="3" fill="#ffffff" stroke="#3330b9" strokeWidth="1.5" />
        ))}
      </svg>
      {labels && labels.length === points.length ? (
        <div className="mt-2 flex justify-between gap-1">
          {labels.map((l) => (
            <span key={l} className="truncate text-[10px] text-[#6b7280]">
              {l}
            </span>
          ))}
        </div>
      ) : null}
    </div>
  );
}

export function BarChart({
  title,
  bars,
  emptyLabel = "No data yet",
}: {
  title: string;
  bars: Array<{ label: string; value: number; max?: number }>;
  emptyLabel?: string;
}) {
  if (bars.length === 0) {
    return (
      <div className="rounded-2xl border border-[#0b152a]/[0.08] bg-[#ffffff]/90 p-4">
        <p className="text-[11px] uppercase tracking-[0.16em] text-[#6b7280]">
          {title}
        </p>
        <p className="mt-6 text-[13px] text-[#5a6479]">{emptyLabel}</p>
      </div>
    );
  }

  const ceiling = Math.max(...bars.map((b) => b.max ?? b.value), 1);

  return (
    <div className="rounded-2xl border border-[#0b152a]/[0.08] bg-[#ffffff]/90 p-4">
      <p className="mb-4 text-[11px] uppercase tracking-[0.16em] text-[#6b7280]">
        {title}
      </p>
      <ul className="space-y-3">
        {bars.map((b) => (
          <li key={b.label}>
            <div className="mb-1 flex items-center justify-between text-[12px]">
              <span className="text-[#5a6479]">{b.label}</span>
              <span className="font-medium text-[var(--fg-1)]">{b.value}%</span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-[#0b152a]/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#c026d3] via-[#3330b9] to-[#2563eb]"
                style={{
                  width: `${Math.max(0, Math.min(100, (b.value / ceiling) * 100))}%`,
                }}
              />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
