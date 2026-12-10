import { LaunchAppLink } from "@/components/site/LaunchAppLink";
import { SectionEyebrow } from "./Problem";

const examples = [
  { area: "Đắk Lắk highlands", crop: "Robusta", practice: "Mulching", decision: "Approved", payout: "12.00 USDC" },
  { area: "Lâm Đồng terraces", crop: "Arabica", practice: "Cover crops", decision: "Under review", payout: "—" },
  { area: "Gia Lai plots", crop: "Pepper", practice: "Shade trees", decision: "Rejected", payout: "0.00 USDC" },
];

export function Ledger() {
  return (
    <section id="ledger" className="py-24 md:py-36">
      <div className="container-content">
        <SectionEyebrow number="03" label="The verification ledger" />
        <div className="mt-8 grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-12">
          <h2 className="font-display text-display-lg text-ink lg:col-span-7">
            Every review records its <span className="italic text-field">decision</span>.
          </h2>
          <p className="max-w-prose leading-relaxed text-ink/75 lg:col-span-5">
            See the reviewer, decision, and payment amount for each submission in the Arc Mainnet workspace.
          </p>
        </div>

        <div className="mt-10 overflow-hidden rounded-xl border border-ink/15 bg-bone/70 sm:mt-14">
          <h3 className="border-b border-ink/15 bg-paper/50 px-5 py-4 font-mono text-xs font-medium uppercase tracking-widest text-field sm:px-6">
            Example review outcomes
          </h3>
          <ul className="grid gap-px bg-ink/10 md:grid-cols-3">
            {examples.map(({ area, crop, practice, decision, payout }) => (
              <li key={area} className="min-w-0 bg-bone px-5 py-5 sm:px-6">
                <h4 className="font-display text-xl text-ink">{area}</h4>
                <p className="mt-1 text-sm text-ink/75">{crop} · {practice}</p>
                <dl className="mt-4 space-y-2 text-sm">
                  <div className="flex items-baseline justify-between gap-x-3">
                    <dt className="text-ink/70">Decision</dt>
                    <dd className="text-right font-medium text-ink">{decision}</dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-x-3">
                    <dt className="text-ink/70">Payout</dt>
                    <dd className="text-right font-mono tabular-nums text-field">{payout}</dd>
                  </div>
                </dl>
              </li>
            ))}
          </ul>
          <div className="border-t border-ink/15 bg-paper/50 px-5 py-2 sm:px-6">
            <LaunchAppLink className="inline-flex min-h-11 items-center text-sm font-medium text-field underline-offset-4 hover:underline">
              Open on-chain submissions
            </LaunchAppLink>
          </div>
        </div>
      </div>
    </section>
  );
}
