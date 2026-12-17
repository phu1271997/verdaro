import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BookOpen, Check, FileDown, Fingerprint, Layers, MapPin, PackageCheck, ShieldCheck } from "lucide-react";
import { LaunchButton, MarketingFooter, MarketingHeader } from "@/components/site/marketing";
import { escrowAddress } from "@/lib/arc";

const features = [
  { title: "Trace the source", icon: MapPin, text: "Link each lot to its source plots, harvest window, grade and custody records." },
  { title: "Review the evidence", icon: FileDown, text: "Export coordinates, harvest dates and document references for buyer due diligence." },
  { title: "Settle the premium", icon: ShieldCheck, text: "Escrow a premium in USDC and settle against the weight the buyer accepts." },
];

export default function Home() {
  return (
    <div className="bg-[#f7f7ef]">
      <MarketingHeader />
      <main>
        <section className="container-content pb-12 pt-5 sm:pb-16 sm:pt-7">
          <div className="relative isolate grid min-w-0 overflow-hidden rounded-[28px] bg-[#16291f] text-[#f3f6e9] lg:grid-cols-[1.16fr_1fr]">
            <div className="relative z-10 flex flex-col justify-center p-6 py-11 sm:p-11 lg:p-14 xl:p-16">
              <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#d4e3a5]">
                <span className="size-2 rounded-full bg-[#d4e3a5]" aria-hidden="true" /> Coffee traceability
              </p>
              <h1 className="mt-6 max-w-[11ch] text-balance font-display text-[clamp(2.6rem,6.1vw,5.4rem)] leading-[0.98] tracking-[-0.055em]">
                A passport for every coffee lot.
              </h1>
              <p className="mt-6 max-w-md text-base leading-relaxed text-[#e1e9da]">
                Trace coffee from the plot to the exporter. Buyers can review origin evidence, commit a USDC premium and settle after delivery.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <LaunchButton className="launch-button bg-[#dbe9a8] text-[#19291e] hover:bg-[#edf5cc]" />
                <Link href="/whitepaper" className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-white/30 px-4 py-2.5 text-sm font-medium text-white hover:bg-white/10">
                  Read whitepaper <ArrowRight size={15} aria-hidden="true" />
                </Link>
              </div>
            </div>
            <div className="relative min-h-[320px] overflow-hidden sm:min-h-[420px] lg:min-h-[550px]">
              <Image src="/coffee-origin.webp" alt="Illustration of ripe coffee cherries in the Vietnamese Central Highlands" fill priority quality={88}
                sizes="(max-width: 1023px) 95vw, 48vw" className="object-cover object-[57%_48%]" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0c1711]/75 via-transparent to-transparent" />
              <div className="absolute inset-x-4 bottom-4 flex items-center justify-between gap-4 rounded-2xl border border-white/30 bg-[#17291e]/85 p-4 text-[#f7f7ef] backdrop-blur-md sm:inset-x-7 sm:bottom-7 sm:p-5">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-white/10"><Fingerprint size={21} aria-hidden="true" /></span>
                  <div>
                    <p className="text-xs font-medium text-[#dae7d4]">Sample lot · DL-2601</p>
                    <p className="mt-0.5 text-sm font-semibold">Đắk Lắk Robusta</p>
                  </div>
                </div>
                <Link href="/passport/DL-2601" className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-md px-2 text-sm font-medium hover:bg-white/10">
                  View passport <ArrowRight size={15} aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
          <div className="mt-5 grid gap-3 rounded-xl border border-[#1e3428]/10 bg-[#eff1e6] p-4 text-sm font-medium text-[#415548] md:grid-cols-3 md:gap-5 md:px-6">
            <span className="flex items-center gap-2"><MapPin size={17} aria-hidden="true" /> Plot-level origin</span>
            <span className="flex items-center gap-2"><Layers size={17} aria-hidden="true" /> Custody from farm to export</span>
            <span className="flex items-center gap-2"><ShieldCheck size={17} aria-hidden="true" /> USDC premium escrow on Arc</span>
          </div>
        </section>

        <section id="product" className="container-content pb-16 pt-2 sm:pb-24 sm:pt-7">
          <div className="grid items-end gap-4 md:grid-cols-[1fr_0.68fr]">
            <h2 className="max-w-[15ch] text-balance font-display text-display-lg text-[#192c22]">Origin, evidence, and payment in one workflow.</h2>
            <p className="max-w-md text-base leading-relaxed text-[#526357]">The passport travels with the coffee. The buyer uses it to review the shipment before releasing the agreed premium.</p>
          </div>
          <div className="mt-7 grid gap-4 md:grid-cols-3">
            {features.map(({ title, icon: Icon, text }) => (
              <article key={title} className="rounded-2xl border border-[#1e3428]/10 bg-white p-5 shadow-[0_10px_32px_#1e342808] sm:p-6">
                <span className="flex size-11 items-center justify-center rounded-xl bg-[#e7eedb] text-[#254535]"><Icon size={22} aria-hidden="true" /></span>
                <h3 className="mt-5 text-lg font-semibold text-[#192c22]">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#526357]">{text}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="workflow" className="bg-[#e9eee2]">
          <div className="container-content grid gap-8 py-12 sm:py-16 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14">
            <div className="self-center">
              <h2 className="text-balance font-display text-display-lg text-[#192c22]">From plot record to payout.</h2>
              <p className="mt-4 max-w-lg text-base leading-relaxed text-[#526357]">Try with sample records and simulated USDC in the workspace. {escrowAddress ? "Live orders use a separate wallet interface on Arc Mainnet." : "The demo runs locally in your browser."}</p>
              <div className="mt-6"><LaunchButton /></div>
            </div>
            <ol className="overflow-hidden rounded-2xl border border-[#1e3428]/10 bg-[#f9faf4]">
              {[
                { icon: MapPin, title: "Register the origin", description: "The cooperative records source plots and harvest dates." },
                { icon: PackageCheck, title: "Record the handover", description: "The lot passport follows the farmer, cooperative and exporter." },
                { icon: Check, title: "Accept delivery", description: "The buyer confirms the eligible weight. Escrow releases the premium and refunds the difference." },
              ].map(({ icon: Icon, title, description }) => (
                <li key={title} className="flex items-start gap-4 border-b border-[#1e3428]/10 p-5 last:border-b-0 sm:p-6">
                  <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg bg-[#e6eedb] text-[#254535]"><Icon size={18} aria-hidden="true" /></span>
                  <div><h3 className="font-semibold text-[#192c22]">{title}</h3><p className="mt-1 text-sm leading-relaxed text-[#526357]">{description}</p></div>
                </li>
              ))}
            </ol>
          </div>
        </section>
        <section className="container-content py-12 sm:py-16">
          <div className="flex flex-wrap items-center justify-between gap-5 rounded-2xl border border-[#1e3428]/10 bg-white p-6 sm:p-8">
            <div className="flex items-center gap-4">
              <BookOpen className="hidden text-field sm:block" size={29} aria-hidden="true" />
              <div><h2 className="font-display text-3xl text-[#192c22]">Verdaro Whitepaper</h2><p className="mt-2 text-sm leading-relaxed text-[#526357]">Passport data, custody, EUDR evidence, and the rules behind premium settlement.</p></div>
            </div>
            <Link href="/whitepaper" className="studio-secondary">Read whitepaper <ArrowRight size={16} aria-hidden="true" /></Link>
          </div>
        </section>
      </main>
      <MarketingFooter />
    </div>
  );
}
