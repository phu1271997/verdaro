import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { Metadata } from "next";
import { BookOpen } from "lucide-react";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { LaunchButton, MarketingFooter, MarketingHeader } from "@/components/site/marketing";

export const metadata: Metadata = {
  title: "Whitepaper | Verdaro",
  description: "The Verdaro model for coffee-lot provenance, evidence exchange, and buyer premium escrow.",
};

function sectionId(title: string) {
  return title.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export default async function WhitepaperPage() {
  const source = await readFile(join(process.cwd(), "docs", "WHITEPAPER.md"), "utf8");
  const sections = [...source.matchAll(/^## (.+)$/gm)].map(([, title]) => title);
  return (
    <div className="min-h-screen bg-[#f7f7ef]">
      <MarketingHeader paper />
      <main className="container-content pb-16">
        <header className="my-6 rounded-[26px] bg-[#1c392b] px-6 py-10 text-[#eef5e8] sm:px-10 sm:py-14">
          <BookOpen size={26} className="text-[#dbeba9]" aria-hidden="true" />
          <h1 className="mt-4 max-w-3xl text-balance font-display text-display-lg">Verdaro Whitepaper</h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#dae7d7] sm:text-base">Coffee lot passports, EUDR evidence, and buyer-funded USDC premiums on Arc Mainnet.</p>
        </header>
        <div className="grid items-start gap-5 lg:grid-cols-[235px_minmax(0,1fr)] lg:gap-8">
          <nav aria-label="On this page" className="rounded-xl border border-field/15 bg-white p-4 lg:sticky lg:top-6">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-[#526357]">On this page</p>
            <ul className="grid gap-y-1 sm:grid-cols-2 lg:grid-cols-1">
              {sections.map((title) => (
                <li key={title}>
                  <a className="block rounded-md px-2 py-1.5 text-sm text-[#365645] hover:bg-[#eaf0e5]" href={"#" + sectionId(title)}>{title}</a>
                </li>
              ))}
            </ul>
          </nav>
          <article className="whitepaper-copy min-w-0 rounded-xl border border-field/15 bg-white p-5 sm:p-8 lg:p-10">
            <Markdown remarkPlugins={[remarkGfm]} components={{
              h2: ({ children }) => <h2 id={sectionId(String(children))}>{children}</h2>,
              table: ({ children }) => <div className="whitepaper-table"><table>{children}</table></div>,
            }}>{source.replace(/^# .+\r?\n\r?\n/, "")}</Markdown>
            <div className="mt-8"><LaunchButton /></div>
          </article>
        </div>
      </main>
      <MarketingFooter />
    </div>
  );
}
