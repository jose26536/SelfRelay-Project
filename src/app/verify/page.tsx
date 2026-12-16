import { LaunchOffer } from "@/components/noro-data/LaunchOffer";
import type { Metadata } from "next";
import Link from "next/link";
import VerifyDemo from "./verify-demo";
import exampleProfileJson from "@/lib/noro-data/verify/example-profile.json";
import type { VerifiedProfile } from "@/lib/noro-data/verify/types";
import { PLANS } from "@/lib/noro-data/plans";
import { Check, CircleDashed, GitMerge, Landmark } from "lucide-react";
import { PageHeader, StatusBadge } from "@/components/n0ro/brand";

const exampleProfile = exampleProfileJson as VerifiedProfile;

export const metadata: Metadata = {
  title: "SelfRelay Verify — evidence-backed company verification",
  description:
    "Give SelfRelay a company name. Get a verified profile with source and confidence on every field. Free: 25 checks a month, no card needed.",
  openGraph: {
    title: "SelfRelay Verify — evidence-backed company verification",
    description:
      "Company identity checks with GLEIF + SEC EDGAR evidence. Free: 25 checks a month, no card needed.",
    url: "https://selfrelay.com/verify",
    siteName: "SelfRelay",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "SelfRelay Verify",
    description: "Evidence-backed company identity. Start free: 25 checks a month, no card needed.",
  },
};

const SEGMENTS = [
  "Solo / small VC & PE analysts doing diligence by hand",
  "Agencies building target-account research for clients",
  "Small compliance / KYC-adjacent teams without enterprise tooling",
  "Founders who want a short list of accounts they can trust",
];

const SOURCES = [
  {
    name: "GLEIF",
    role: "Legal Entity Identifier records — primary identity source for Verify today",
  },
  {
    name: "SEC EDGAR",
    role: "US issuer CIK / ticker match when a close title exists (single-source, not cross-proven)",
  },
];

const METHOD = [
  { status: "OFFICIAL_SOURCE", meaning: "Read directly from the official registry record." },
  { status: "CROSS_VERIFIED", meaning: "Two independent sources agree." },
  { status: "SINGLE_SOURCE", meaning: "One source reports it; not cross-proven." },
  { status: "CONFLICTING", meaning: "Sources disagree. Both values are shown." },
  { status: "REPORTED_NOT_PROVEN", meaning: "Absent from the source — absence is not proof." },
  { status: "AMBIGUOUS", meaning: "Several entities match. You choose." },
  { status: "NOT_FOUND", meaning: "Searched and not found." },
];

const FAQ = [
  { q: "Is this scraped?", a: "No — official registries only for this product path (GLEIF and SEC EDGAR today)." },
  { q: "How fresh is the data?", a: "Per field. Each result shows the source and the retrieval timestamp inline." },
  { q: "Can I check any company?", a: "Legal-entity identity and registration facts are in scope. Funding rounds, hiring signals and personal contacts are out of scope for this product." },
  { q: "What happens when names collide?", a: "SelfRelay lists the matching official records and lets you pick. It never merges entities on your behalf." },
];

export default function VerifyLandingPage() {
  return (
    <main className="mx-auto w-full max-w-[1320px] px-4 py-6 sm:px-8 sm:py-8">
      <PageHeader
        product="verify"
        eyebrow="Verify · Company verification"
        title="Verify a company with evidence"
        description="Give SelfRelay a company name. Get the legal identity from official registries, with status, source, link and retrieval time on every field — not a guess, not a scrape."
      />
      <div id="verify-box" className="scroll-mt-24">
        <LaunchOffer product="verify" />
        <VerifyDemo exampleProfile={exampleProfile} />
      </div>

      <section id="method" className="mt-16 scroll-mt-24 border-t border-[var(--line-1)] pt-12">
        <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <p className="n-eyebrow">Method</p>
            <h2 className="n-h2 mt-3">Verification status is the headline, not a footnote.</h2>
            <ol className="mt-8 space-y-5">
              {[
                ["You give a name", "Legal name, brand or domain."],
                ["SelfRelay resolves the entity", "GLEIF first; SEC EDGAR issuer match where a close title exists."],
                ["You get every field with its receipt", "Status, source, link and retrieval time — including honest gaps."],
              ].map(([t, b], i) => (
                <li key={t} className="flex gap-4">
                  <span className="n-mono grid h-7 w-7 flex-none place-items-center rounded-lg border border-[var(--line-2)] text-[12px] text-[#15803d]">{String(i + 1).padStart(2, "0")}</span>
                  <span>
                    <span className="block text-[16px] font-semibold">{t}</span>
                    <span className="mt-0.5 block text-[14px] text-[var(--fg-3)]">{b}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
          <div className="n-panel p-6">
            <p className="text-[14px] font-semibold">Status vocabulary</p>
            <ul className="mt-5 space-y-3">
              {METHOD.map((m) => (
                <li key={m.status} className="grid grid-cols-[140px_1fr] items-center gap-3">
                  <StatusBadge status={m.status} className="justify-self-start" />
                  <span className="text-[13px] text-[var(--fg-2)]">{m.meaning}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {[
            { icon: Landmark, t: "Official registries", b: "Identity facts come from registry records, linked back at source." },
            { icon: CircleDashed, t: "Gaps stay visible", b: "A missing parent is “not proven”, never filled in." },
            { icon: GitMerge, t: "No silent merges", b: "Ambiguous names return candidates. You pick the entity." },
          ].map((c) => (
            <div key={c.t} className="n-card p-5">
              <c.icon className="h-5 w-5 text-[#15803d]" strokeWidth={1.7} />
              <p className="mt-3 text-[14px] font-semibold">{c.t}</p>
              <p className="mt-1 text-[13px] text-[var(--fg-3)]">{c.b}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="sources" className="mt-16 scroll-mt-24 border-t border-[var(--line-1)] pt-12">
        <p className="n-eyebrow">Registry sources</p>
        <h2 className="n-h2 mt-3">Sources in this product</h2>
        <p className="n-body mt-3 max-w-2xl">Verify queries these registries directly. Other SelfRelay sources exist in the broader platform but are not claimed here until this path uses them.</p>
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {SOURCES.map((s) => (
            <div key={s.name} className="n-card flex items-start gap-4 p-5">
              <span className="n-product-icon n-product-icon--lg" style={{ ["--accent" as string]: "#15803d" }}><Landmark strokeWidth={1.8} /></span>
              <div>
                <p className="text-[16px] font-semibold">{s.name}</p>
                <p className="mt-1 text-[13px] text-[var(--fg-3)]">{s.role}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-10">
          <p className="n-eyebrow">Who it’s for</p>
          <ul className="mt-4 grid gap-2 md:grid-cols-2">
            {SEGMENTS.map((seg) => (
              <li key={seg} className="flex items-center gap-3 rounded-xl border border-[var(--line-1)] px-4 py-3 text-[14px] text-[var(--fg-2)]">
                <Check className="h-4 w-4 flex-none text-[#15803d]" /> {seg}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="pricing" className="mt-16 scroll-mt-24 border-t border-[var(--line-1)] pt-12">
        <div className="grid gap-10 lg:grid-cols-[1fr_1fr]">
          <div>
            <p className="n-eyebrow">Plan</p>
            <h2 className="n-h2 mt-3">Start free. Every field with its receipt.</h2>
            <p className="n-body mt-3 max-w-md">Every account includes {PLANS.free.checks} checks a month with no card. Paid plans add volume and the API; prices in USD, billed monthly.</p>
            <dl className="mt-8 space-y-5">
              {FAQ.map((f) => (
                <div key={f.q}>
                  <dt className="text-[14px] font-semibold">{f.q}</dt>
                  <dd className="mt-1 text-[14px] text-[var(--fg-3)]">{f.a}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="n-frame self-start p-7">
            <p className="text-[13px] font-semibold text-[#15803d]">SelfRelay Verify</p>
            <p className="mt-4 flex items-baseline gap-1.5">
              <span className="text-[48px] font-semibold tracking-[-0.04em]">$0</span>
              <span className="text-[14px] text-[var(--fg-3)]">to start · no card</span>
            </p>
            <ul className="mt-5 space-y-2.5 text-[14px] text-[var(--fg-2)]">
              <li className="flex gap-2.5"><Check className="mt-0.5 h-4 w-4 text-[#15803d]" /> {PLANS.free.checks} checks a month on Free</li>
              <li className="flex gap-2.5"><Check className="mt-0.5 h-4 w-4 text-[#15803d]" /> {PLANS.starter.checks} checks on Starter (${PLANS.starter.monthlyUsd}/month), {PLANS.growth.checks.toLocaleString("en-US")} with the API on Growth (${PLANS.growth.monthlyUsd}/month)</li>
              <li className="flex gap-2.5"><Check className="mt-0.5 h-4 w-4 text-[#15803d]" /> Source, status and retrieval time on every field</li>
            </ul>
            <a href="/auth?next=%2Fverify" className="n-btn n-btn--primary mt-7 w-full">Start free</a>
            <Link href="/#pricing" className="n-btn n-btn--ghost mt-2 w-full">Compare all plans</Link>
          </div>
        </div>
      </section>
    </main>
  );
}
