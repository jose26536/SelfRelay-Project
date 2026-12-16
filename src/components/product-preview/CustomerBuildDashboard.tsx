"use client";

import { BlueprintView } from "@/components/brain/BlueprintView";
import { StatusPill } from "@/components/product/primitives";
import { TestModePaymentNotice } from "@/components/payments/TestModePaymentNotice";

/**
 * Post-test-payment customer dashboard.
 * Fake mark-paid opens this shell. Operational Blueprint modes stay gated.
 */
export function CustomerBuildDashboard({ projectId }: { projectId: string }) {
  return (
    <div className="min-h-dvh bg-[#f6f7fb]">
      <div className="border-b border-[#0b152a]/[0.08] bg-[#ffffff]/90 px-4 py-3 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1600px] flex-wrap items-center gap-2">
          <StatusPill label="Test payment confirmed" tone="ok" />
          <StatusPill label="Execution contract = approved preview" tone="live" />
          <TestModePaymentNotice className="text-[12px] font-medium text-amber-800/95" />
          <p className="text-[12px] text-[#5a6479]">
            Test mode dashboard — no real payment was processed.
          </p>
        </div>
      </div>
      <BlueprintView projectId={projectId} />
    </div>
  );
}
