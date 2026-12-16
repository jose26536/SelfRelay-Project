import { ProductWorkspace } from "@/components/noro-data/ProductWorkspace";
import { Suspense } from "react";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "SelfRelay Leads",
  description: "Find companies that match your ICP and see exactly why they qualify. Free plan: 10 qualified companies a month, no card needed.",
  alternates: { canonical: "https://selfrelay.com/data/leads" },
};

export default function LeadsPage() {
  return (
    <>
    
    <Suspense fallback={<p className="px-8 py-16 text-[13px] text-[var(--fg-3)]">Loading SelfRelay Leads…</p>}>
      <ProductWorkspace product="leads" />
    </Suspense>
    </>
  );
}
