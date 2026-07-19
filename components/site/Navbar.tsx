"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "sticky top-0 z-50 transition-colors duration-300",
        scrolled ? "bg-paper/85 backdrop-blur-md border-b border-ink/8" : "bg-transparent"
      )}
    >
      <div className="container-content flex h-16 items-center justify-between">
        <Link href="/" className="flex items-center gap-2 group" aria-label="Verdaro home">
          <VerdaroMark />
          <span className="font-display text-[1.35rem] leading-none tracking-tight text-ink">
            Verdaro
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-8 font-mono text-xs uppercase tracking-[0.15em] text-ink/70">
          <a href="#problem" className="hover:text-ink transition-colors">
            Problem
          </a>
          <a href="#how" className="hover:text-ink transition-colors">
            How it works
          </a>
          <a href="#ledger" className="hover:text-ink transition-colors">
            Ledger
          </a>
          <a href="#stack" className="hover:text-ink transition-colors">
            Stack
          </a>
        </nav>

        <div className="flex items-center gap-3">
          <a
            href="https://github.com/phu1271997/verdaro"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:block font-mono text-xs uppercase tracking-[0.15em] text-ink/70 hover:text-ink transition-colors"
          >
            GitHub
          </a>
          <Link
            href="/launch"
            className="inline-flex items-center gap-1.5 rounded-full bg-field px-4 py-2 text-sm text-paper hover:bg-field-dark transition-colors"
          >
            Launch app
            <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={2.2} />
          </Link>
        </div>
      </div>
    </header>
  );
}

function VerdaroMark() {
  // A stylized coffee bean / seed: two curves forming a verdaro
  return (
    <svg
      width="26"
      height="26"
      viewBox="0 0 26 26"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="text-field"
      aria-hidden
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
  );
}
