"use client";

import Link from "next/link";
import { ArrowUpRight, Menu } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { LaunchAppLink } from "@/components/site/LaunchAppLink";
import { VerdaroBrand } from "@/components/verdaro-brand";
import { cn } from "@/lib/utils";

const sections = [
  { href: "#problem", label: "Problem" },
  { href: "#how", label: "How it works" },
  { href: "#ledger", label: "Ledger" },
  { href: "#stack", label: "Stack" },
  { href: "#whitepaper", label: "Whitepaper" },
];
const github = "https://github.com/phu1271997/verdaro";

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const menu = useRef<HTMLDetailsElement>(null);
  const menuToggle = useRef<HTMLElement>(null);

  function closeMenu() {
    if (menu.current) menu.current.open = false;
  }

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "sticky top-0 z-50 border-b transition-colors duration-300",
        scrolled ? "border-ink/10 bg-paper/90 backdrop-blur-md" : "border-transparent bg-transparent"
      )}
    >
      <div className="container-content flex h-16 items-center justify-between max-sm:px-4">
        <Link href="/" aria-label="Verdaro home">
          <VerdaroBrand />
        </Link>

        <nav aria-label="Site sections" className="hidden items-center gap-5 font-mono text-xs uppercase tracking-widest text-ink/75 lg:flex xl:gap-8">
          {sections.map(({ href, label }) => (
            <a key={href} href={href} className="inline-flex min-h-11 items-center whitespace-nowrap transition-colors hover:text-ink">
              {label}
            </a>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <a
            href={github}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden font-mono text-xs uppercase tracking-widest text-ink/75 transition-colors hover:text-ink xl:inline-flex xl:min-h-11 xl:items-center"
          >
            GitHub
          </a>
          <details
            ref={menu}
            className="lg:hidden"
            onKeyDown={(event) => {
              if (event.key === "Escape" && menu.current?.open) {
                closeMenu();
                menuToggle.current?.focus();
              }
            }}
          >
            <summary ref={menuToggle} className="flex size-11 cursor-pointer list-none items-center justify-center rounded-full text-field hover:bg-ink/5 [&::-webkit-details-marker]:hidden">
              <Menu className="size-5" aria-hidden="true" />
              <span className="sr-only">Site menu</span>
            </summary>
            <nav aria-label="Site sections" className="absolute right-4 top-full z-10 w-48 rounded-xl border border-ink/15 bg-paper p-2 shadow-lg sm:right-8">
              {sections.map(({ href, label }) => (
                <a key={href} href={href} onClick={closeMenu} className="flex min-h-11 items-center rounded-md px-3 text-sm text-ink hover:bg-ink/5">
                  {label}
                </a>
              ))}
              <a href={github} target="_blank" rel="noopener noreferrer" onClick={closeMenu} className="flex min-h-11 items-center rounded-md px-3 text-sm text-ink hover:bg-ink/5">
                GitHub
              </a>
            </nav>
          </details>
          <LaunchAppLink
            className="inline-flex min-h-11 items-center gap-1.5 whitespace-nowrap rounded-full bg-field px-3 text-sm text-paper transition-colors hover:bg-field-dark sm:px-4"
          >
            Launch app
            <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={2.2} aria-hidden="true" />
          </LaunchAppLink>
        </div>
      </div>
    </header>
  );
}
