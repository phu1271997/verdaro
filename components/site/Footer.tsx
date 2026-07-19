import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-ink/10 bg-paper">
      <div className="container-content py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          <div className="md:col-span-5">
            <div className="flex items-center gap-2">
              <svg
                width="22"
                height="22"
                viewBox="0 0 26 26"
                fill="none"
                className="text-field"
              >
                <path
                  d="M13 2.5C6.5 2.5 2.5 7.5 2.5 13S6.5 23.5 13 23.5c6.5 0 10.5-5 10.5-10.5S19.5 2.5 13 2.5Z"
                  stroke="currentColor"
                  strokeWidth="1.6"
                />
                <path
                  d="M13 3C11.5 6.5 11.5 19.5 13 23"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
              </svg>
              <span className="font-display text-xl leading-none text-ink">
                Verdaro
              </span>
            </div>
            <p className="mt-5 font-sans text-sm text-ink/60 leading-relaxed max-w-sm">
              Agentic carbon credit settlement for smallholder farmers. Built
              on Arc for the Programmable Money Hackathon 2026.
            </p>
          </div>

          <div className="md:col-span-2">
            <div className="font-mono text-[0.65rem] uppercase tracking-[0.15em] text-ink/50 mb-4">
              Product
            </div>
            <ul className="space-y-2.5 font-sans text-sm text-ink/75">
              <li>
                <a href="#how" className="hover:text-field transition-colors">
                  How it works
                </a>
              </li>
              <li>
                <a href="#ledger" className="hover:text-field transition-colors">
                  Ledger
                </a>
              </li>
              <li>
                <Link
                  href="/launch"
                  className="hover:text-field transition-colors"
                >
                  Launch app
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <div className="font-mono text-[0.65rem] uppercase tracking-[0.15em] text-ink/50 mb-4">
              Build
            </div>
            <ul className="space-y-2.5 font-sans text-sm text-ink/75">
              <li>
                <a
                  href="https://docs.arc.network"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-field transition-colors"
                >
                  Arc docs
                </a>
              </li>
              <li>
                <a
                  href="https://developers.circle.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-field transition-colors"
                >
                  Circle developers
                </a>
              </li>
              <li>
                <a
                  href="https://github.com/phu1271997/verdaro"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-field transition-colors"
                >
                  GitHub
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <div className="font-mono text-[0.65rem] uppercase tracking-[0.15em] text-ink/50 mb-4">
              Context
            </div>
            <p className="font-sans text-sm text-ink/60 leading-relaxed">
              Vietnam has 640,000 smallholder coffee farms and the EU CBAM
              regime begins financial adjustment in 2027. We&rsquo;re building
              the settlement layer for that moment.
            </p>
          </div>
        </div>

        <div className="mt-16 pt-8 border-t border-ink/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="font-mono text-[0.7rem] text-ink/45">
            © 2026 Verdaro. Hackathon project. Testnet only.
          </div>
          <div className="font-mono text-[0.7rem] text-ink/45 flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-field/60" />
            <span>Made in Việt Nam</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
