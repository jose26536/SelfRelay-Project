"use client";

import type { ReactNode } from "react";
import Image from "next/image";
import { motion } from "framer-motion";

export type OsNavGroup = {
  label: string;
  items: Array<{ id: string; label: string }>;
};

export function OsShell({
  brand,
  projectName,
  activeId,
  groups,
  onNavigate,
  context,
  statusBar,
  children,
}: {
  brand?: string;
  projectName: string;
  activeId: string;
  groups: OsNavGroup[];
  onNavigate: (id: string) => void;
  context?: ReactNode;
  statusBar?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="relative min-h-dvh bg-[#f6f7fb] text-[var(--fg-1)]">
      <div
        className="pointer-events-none absolute inset-0"
        aria-hidden
        style={{
          background:
            "radial-gradient(ellipse 50% 40% at 10% 0%, rgba(51,48,185,0.12), transparent 55%), radial-gradient(ellipse 40% 35% at 90% 10%, rgba(37,99,235,0.08), transparent 50%)",
        }}
      />

      <div className="relative z-10 mx-auto grid min-h-dvh max-w-[1600px] lg:grid-cols-[240px_minmax(0,1fr)_280px]">
        {/* Left nav */}
        <aside className="hidden border-r border-[#0b152a]/[0.08] bg-[#ffffff]/80 backdrop-blur-xl lg:flex lg:flex-col">
          <div className="flex items-center gap-2.5 border-b border-[#0b152a]/[0.08] px-4 py-4">
            <Image
              src="/selfrelay-mark.png"
              alt="SelfRelay"
              width={28}
              height={28}
              unoptimized
              className="h-7 w-7 bg-transparent object-contain"
            />
            <div className="min-w-0">
              <p className="text-[13px] font-semibold tracking-tight">
                {brand ?? "SelfRelay"}
              </p>
              <p className="truncate text-[11px] text-[#6b7280]">{projectName}</p>
            </div>
          </div>
          <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4" aria-label="OS modules">
            {groups.map((group) => (
              <div key={group.label}>
                <p className="mb-1.5 px-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#6b7280]">
                  {group.label}
                </p>
                <ul className="space-y-0.5">
                  {group.items.map((item) => {
                    const active = item.id === activeId;
                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          onClick={() => onNavigate(item.id)}
                          className={`w-full rounded-xl px-3 py-2 text-left text-[13px] transition ${
                            active
                              ? "bg-gradient-to-r from-[rgba(51,48,185,0.25)] to-[rgba(37,99,235,0.12)] font-medium text-white shadow-[inset_0_0_0_1px_rgba(51,48,185,0.35)]"
                              : "text-[#5a6479] hover:bg-[#0b152a]/[0.04] hover:text-[var(--fg-1)]"
                          }`}
                        >
                          {item.label}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </nav>
        </aside>

        {/* Center workspace */}
        <main className="flex min-w-0 flex-col overflow-x-hidden">
          {statusBar}
          <motion.div
            key={activeId}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="min-h-0 flex-1"
          >
            {children}
          </motion.div>
        </main>

        {/* Right context */}
        <div className="hidden border-l border-[#0b152a]/[0.08] bg-[#ffffff]/60 backdrop-blur-xl lg:block">
          {context}
        </div>
      </div>
    </div>
  );
}
