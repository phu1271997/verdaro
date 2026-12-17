import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { VerdaroBrand } from "@/components/verdaro-brand";

export function LaunchButton({ className = "launch-button" }: { className?: string }) {
  return (
    <Link href="/launch" target="_blank" rel="noopener noreferrer" className={className}>
      Launch App <ArrowUpRight size={17} aria-hidden="true" />
      <span className="sr-only"> (opens in a new tab)</span>
    </Link>
  );
}

export function MarketingHeader({ paper = false }: { paper?: boolean }) {
  return (
    <header className="border-b border-[#1e3428]/10 bg-[#f7f7ef]">
      <div className="container-content flex min-h-[72px] items-center justify-between gap-3 max-sm:px-4">
        <Link href="/" className="shrink-0" aria-label="Verdaro home"><VerdaroBrand /></Link>
        <nav aria-label="Site navigation" className="hidden items-center gap-5 text-sm font-medium text-[#526357] sm:flex lg:gap-8">
          <Link href="/#product" className="hover:text-ink">Product</Link>
          <Link href="/#workflow" className="hover:text-ink">Workflow</Link>
          <Link href="/#settlement" className="hidden hover:text-ink md:inline">Settlement</Link>
          <Link href="/#arc" className="hidden hover:text-ink lg:inline">Arc Mainnet</Link>
          <Link href="/whitepaper" aria-current={paper ? "page" : undefined} className="hover:text-ink aria-[current=page]:text-ink aria-[current=page]:underline">Whitepaper</Link>
        </nav>
        <LaunchButton className="launch-button px-3 sm:px-5" />
      </div>
    </header>
  );
}

export function MarketingFooter() {
  return (
    <footer className="border-t border-[#1e3428]/10 bg-[#f7f7ef]">
      <div className="container-content flex flex-wrap items-center justify-between gap-5 py-8">
        <Link href="/" aria-label="Verdaro home"><VerdaroBrand /></Link>
        <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-5 text-sm font-medium text-[#526357]">
          <Link href="/whitepaper" className="underline-offset-4 hover:underline">Whitepaper</Link>
          <Link href="/passport/DL-2601" className="underline-offset-4 hover:underline">Sample passport</Link>
          <Link href="/#faq" className="underline-offset-4 hover:underline">FAQ</Link>
          <a href="https://github.com/phu1271997/verdaro/tree/pivot/lot-passport" className="underline-offset-4 hover:underline">GitHub</a>
        </nav>
      </div>
    </footer>
  );
}
