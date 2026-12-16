import { ProductWorkspace } from "@/components/noro-data/ProductWorkspace";
import { Suspense } from "react";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "SelfRelay API",
  description: "Verified company data through one API, with evidence, provenance and confidence. Included from the Growth plan: $199/month for 2,000 checks shared with Verify.",
  alternates: { canonical: "https://selfrelay.com/data/api" },
};

export default function ApiPage() {
  return (
    <>
    
    <Suspense fallback={<p className="px-8 py-16 text-[13px] text-[var(--fg-3)]">Loading SelfRelay API…</p>}>
      <ProductWorkspace product="api" />
    </Suspense>
    </>
  );
}
