import { ArrowUpRight, BookOpen } from "lucide-react";

export function Whitepaper() {
  return (
    <section id="whitepaper" aria-labelledby="whitepaper-heading" className="scroll-mt-20 border-t border-ink/10 py-20 md:py-28">
      <div className="container-content">
        <div className="rounded-2xl border border-field/20 bg-field/[0.05] p-6 sm:p-10 lg:flex lg:items-center lg:justify-between lg:gap-10">
          <div className="max-w-2xl">
            <BookOpen className="mb-4 size-6 text-field" aria-hidden="true" />
            <h2 id="whitepaper-heading" className="font-display text-4xl tracking-tight text-ink sm:text-5xl">
              Verdaro Whitepaper
            </h2>
            <p className="mt-4 max-w-prose text-ink/75">
              See how farmers document a practice across three visits, what reviewers check,
              and how approved USDC payouts settle on Arc. The whitepaper also covers
              sponsor budgets, governance, and the pilot roadmap.
            </p>
          </div>
          <a
            href="https://verdaro.gitbook.io/verdaro-docs/"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 inline-flex min-h-11 w-fit shrink-0 items-center gap-2 rounded-full bg-field px-5 py-3 text-sm text-paper transition-colors hover:bg-field-dark lg:mt-0"
          >
            Read on GitBook
            <ArrowUpRight className="size-4" aria-hidden="true" />
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </div>
      </div>
    </section>
  );
}
