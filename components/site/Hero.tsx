import { ArrowUpRight } from "lucide-react";
import { LaunchAppLink } from "@/components/site/LaunchAppLink";
import { taglineLead, taglineNetwork } from "@/lib/site";

export function Hero() {
  return (
    <section className="relative isolate overflow-hidden pb-16 pt-14 md:pb-24 md:pt-24">
      <div className="container-content relative z-10 grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-8">
          <h1 className="text-balance font-display text-[clamp(2.25rem,10.75vw,2.625rem)] leading-[1.02] tracking-tight text-ink sm:text-[clamp(2.625rem,6vw,5.75rem)]">
            {taglineLead}{" "}
            <span className="block italic text-field [font-variation-settings:'SOFT'_100,'WONK'_1,'opsz'_144]">
              {taglineNetwork}.
            </span>
          </h1>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-ink/80 sm:text-lg">
            Smallholder farmers document the same plot before a change, after it,
            and at follow-up. Reviewers check the original photos privately and
            can release approved USDC payments directly to the farmer’s wallet.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <LaunchAppLink
              className="group inline-flex items-center gap-2 rounded-full bg-field px-6 py-3.5 text-[0.95rem] text-paper hover:bg-field-dark transition-colors"
            >
              Launch app
              <ArrowUpRight
                className="w-4 h-4 transition-transform group-hover:translate-x-0.5"
                strokeWidth={2}
                aria-hidden="true"
              />
            </LaunchAppLink>
            <a
              href="#whitepaper"
              className="inline-flex items-center gap-1.5 rounded-full border border-ink/20 px-6 py-3.5 text-[0.95rem] text-ink hover:bg-ink/5 transition-colors"
            >
              Read the whitepaper
            </a>
          </div>
        </div>
        <div className="min-w-0 max-w-lg lg:col-span-4">
          <SettlementExample />
        </div>
      </div>

      {/* Ambient topographic pattern */}
      <TopographicBackdrop />
    </section>
  );
}

function SettlementExample() {
  return (
    <div className="relative rounded-2xl border border-field/20 bg-bone/70 p-5 sm:p-6">
      {/* Corner marks */}
      <CornerMarks />

      <div className="flex items-center justify-between mb-6">
        <span className="font-mono text-[0.7rem] uppercase tracking-[0.18em] text-field">
          Example settlement
        </span>
      </div>

      <div className="font-display italic text-[1.75rem] leading-tight text-ink [font-variation-settings:'SOFT'_100,'WONK'_1]">
        Đắk Lắk highlands
      </div>
      <p className="mt-1 text-sm text-ink/70">Đắk Lắk, Việt Nam</p>

      <div className="my-6 h-px bg-ink/10" />

      <dl className="space-y-3 font-mono text-xs sm:text-sm">
        <div className="flex items-baseline justify-between gap-3">
          <dt className="text-ink/70">Crop</dt>
          <dd className="text-right">Robusta</dd>
        </div>
        <div className="flex items-baseline justify-between gap-3">
          <dt className="text-ink/70">Practice</dt>
          <dd className="text-right">Mulching</dd>
        </div>
        <div className="flex items-baseline justify-between gap-3">
          <dt className="text-ink/70">Payout</dt>
          <dd className="font-semibold tabular-nums text-field">12.00 USDC</dd>
        </div>
      </dl>

      <div className="mt-5 border-t border-ink/10 pt-2">
        <a
          href="#ledger"
          className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-field underline-offset-4 hover:underline"
        >
          See ledger example
          <ArrowUpRight className="size-4" aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}

function CornerMarks() {
  return (
    <>
      <span className="absolute top-2 left-2 w-2.5 h-2.5 border-t border-l border-ink/30" />
      <span className="absolute top-2 right-2 w-2.5 h-2.5 border-t border-r border-ink/30" />
      <span className="absolute bottom-2 left-2 w-2.5 h-2.5 border-b border-l border-ink/30" />
      <span className="absolute bottom-2 right-2 w-2.5 h-2.5 border-b border-r border-ink/30" />
    </>
  );
}

function TopographicBackdrop() {
  return (
    <svg
      className="pointer-events-none absolute -right-40 -top-40 w-[720px] h-[720px] opacity-[0.06] text-field"
      viewBox="0 0 720 720"
      fill="none"
      aria-hidden
    >
      {[280, 240, 200, 160, 120, 80, 40].map((r, i) => (
        <circle
          key={i}
          cx="360"
          cy="360"
          r={r + i * 8}
          stroke="currentColor"
          strokeWidth="1"
          fill="none"
        />
      ))}
    </svg>
  );
}
