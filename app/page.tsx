import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, BookOpen, Check, FileDown, Fingerprint, Layers, LockKeyhole, MapPin, Minus, PackageCheck, Plus, ScanLine, ShieldCheck, Wallet } from "lucide-react";
import { LaunchButton, MarketingFooter, MarketingHeader } from "@/components/site/marketing";
import { SettlementCalculator } from "@/components/site/settlement-calculator";
import { ARC_EXPLORER, escrowAddress } from "@/lib/arc";
import { DISPLAY_ORIGIN } from "@/lib/passport";

const features = [
  { title: "Cooperatives", icon: MapPin, text: "Register the source plots, combine their harvest into a lot and share one passport with the buyer.", href: "/cooperative", action: "Open cooperative workspace" },
  { title: "Buyers and roasters", icon: Wallet, text: "Set a per-kilo premium, examine the source evidence and approve the weight that meets the agreement.", href: "/buyer", action: "Open buyer workspace" },
  { title: "Exporters and reviewers", icon: PackageCheck, text: "Follow the custody history and match the passport to the delivery record and its supporting documents.", href: "/passport/DL-2601", action: "Explore the sample passport" },
];

const steps = [
  { icon: MapPin, title: "Register the source plots", description: "The cooperative records plot locations and references to supporting documents." },
  { icon: PackageCheck, title: "Build the lot passport", description: "Link plots, harvest dates, grade, weight and handovers from farm to exporter." },
  { icon: Wallet, title: "Fund the order", description: "The buyer sets the quantity, delivery window and USDC premium per kilogram." },
  { icon: Fingerprint, title: "Record delivery", description: "The cooperative submits the delivered weight and passport hash to the escrow." },
  { icon: Check, title: "Approve and settle", description: "The buyer approves the eligible weight. The contract pays the premium and returns the remainder." },
];

const sampleSettlement = [
  { title: "USDC deposited", amount: "0.002 USDC" },
  { title: "Paid to cooperative", amount: "0.000975 USDC" },
  { title: "Returned to buyer", amount: "0.001 USDC" },
  { title: "Platform fee", amount: "0.000025 USDC" },
];

const sampleTransactions = [
  { title: "Funded", hash: "0x674b18c732383eb3ffb6461d0bac053530267246f47d7d61dfbb601f94aff75a" },
  { title: "Accepted", hash: "0x38eb3fb3e2fd9af6f504b37e406cc6ba08974f77387e4c7ed27e712a1c5357c1" },
  { title: "Passport anchored", hash: "0xb5ffe7c57c20847a9cc1511cf74aa5ca0ce1d1fee1b468b301db0772e5dfd560" },
  { title: "Settled", hash: "0x6212890027e60e5bc8ea9fb91c2c7f75ffe4f4f853ddbc50c533a10dd9539c09" },
];

const questions = [
  { title: "Can I try Verdaro without a wallet?", answer: "Yes. The demo includes source plots, passports, and sample orders. Start with order DEMO-101 in the Buyer workspace to review an existing delivery and simulate a payout. Both demo roles share records stored in the same browser." },
  { title: "Do I need to upload photos of the farm?", answer: "You can create a passport using plot coordinates, harvest dates, handovers, and document references. If a buyer asks for farm or shipment photos, share them privately with that buyer." },
  { title: "What happens if the buyer approves only part of the delivery?", answer: "The escrow calculates the premium on the approved kilograms. It deducts the platform fee from that amount, pays the cooperative, and returns the rest of the deposit to the buyer." },
  { title: "What does the passport hash prove?", answer: "It lets someone check that the passport they are reading matches the record submitted at delivery. The buyer still checks the supporting documents, the coffee grade, and the weight received." },
  { title: "What do I need for a live order?", answer: "The buyer and cooperative use different wallet addresses on Arc Mainnet. Each needs USDC for gas, and the buyer also needs enough USDC to cover the premium deposit." },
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
                <Link href="#product" className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-white/30 px-4 py-2.5 text-sm font-medium text-white hover:bg-white/10">
                  Explore the product <ArrowRight size={15} aria-hidden="true" />
                </Link>
              </div>
            </div>
            <div className="relative min-h-[320px] overflow-hidden sm:min-h-[420px] lg:min-h-[550px]">
              <Image src="/coffee-origin.webp" alt="Illustration of ripe coffee cherries in the Vietnamese Central Highlands" fill priority
                sizes="(max-width: 1023px) 95vw, 48vw" className="object-cover object-[57%_48%]" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0c1711]/75 via-transparent to-transparent" />
              <div className="absolute inset-x-4 bottom-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-2xl border border-white/30 bg-[#17291e]/85 p-4 text-[#f7f7ef] backdrop-blur-md sm:inset-x-7 sm:bottom-7 sm:p-5">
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

        <section id="product" className="container-content pb-14 pt-2 sm:pb-20 sm:pt-7" aria-labelledby="product-title">
          <div className="grid items-end gap-4 md:grid-cols-[1fr_0.68fr]">
            <h2 id="product-title" className="max-w-[17ch] text-balance font-display text-display-lg text-[#192c22]">One lot record for everyone handling the coffee.</h2>
            <p className="max-w-md text-base leading-relaxed text-[#526357]">Everyone works from the same lot ID. A cooperative can hand over the passport with the shipment, and a buyer can use it to reconcile the evidence, accepted weight, and final premium.</p>
          </div>
          <div className="mt-7 grid gap-4 md:grid-cols-3">
            {features.map(({ title, icon: Icon, text, href, action }) => (
              <article key={title} className="flex flex-col rounded-2xl border border-[#1e3428]/10 bg-white p-5 shadow-[0_10px_32px_#1e342808] sm:p-6">
                <span className="flex size-11 items-center justify-center rounded-xl bg-[#e7eedb] text-[#254535]"><Icon size={22} aria-hidden="true" /></span>
                <h3 className="mt-5 text-lg font-semibold text-[#192c22]">{title}</h3>
                <p className="mb-4 mt-2 flex-1 text-sm leading-relaxed text-[#526357]">{text}</p>
                <Link href={href} className="inline-flex min-h-11 w-fit items-center gap-2 rounded-sm text-sm font-semibold text-[#254535] underline-offset-4 hover:underline">{action} <ArrowRight size={15} className="shrink-0" aria-hidden="true" /></Link>
              </article>
            ))}
          </div>
        </section>

        <section className="container-content pb-14 sm:pb-20" aria-labelledby="passport-title">
          <div className="grid items-stretch gap-5 lg:grid-cols-[1fr_1.04fr]">
            <div className="rounded-2xl border border-[#22382b]/10 bg-[#edf0e5] p-6 sm:p-9">
              <h2 id="passport-title" className="text-balance font-display text-display-md text-[#192c22]">What goes into a passport?</h2>
              <dl className="mt-7 space-y-5">
                <div className="grid grid-cols-[1.4rem_minmax(0,1fr)] gap-x-3">
                  <ScanLine size={20} className="mt-0.5 text-field" aria-hidden="true" />
                  <dt className="font-semibold text-[#192c22]">Public passport</dt>
                  <dd className="col-start-2 mt-1 text-sm leading-relaxed text-[#526357]">Share the lot’s region, grade, weight, harvest window and custody dates using a QR link.</dd>
                </div>
                <div className="grid grid-cols-[1.4rem_minmax(0,1fr)] gap-x-3">
                  <FileDown size={20} className="mt-0.5 text-field" aria-hidden="true" />
                  <dt className="font-semibold text-[#192c22]">Private evidence export</dt>
                  <dd className="col-start-2 mt-1 text-sm leading-relaxed text-[#526357]">Share exact plot coordinates and document references in a CSV or JSON package with the parties reviewing the lot.</dd>
                </div>
                <div className="grid grid-cols-[1.4rem_minmax(0,1fr)] gap-x-3">
                  <LockKeyhole size={20} className="mt-0.5 text-field" aria-hidden="true" />
                  <dt className="font-semibold text-[#192c22]">Arc delivery record</dt>
                  <dd className="col-start-2 mt-1 text-sm leading-relaxed text-[#526357]">Store the passport’s SHA-256 fingerprint with the delivered weight, so readers can compare a passport with the order.</dd>
                </div>
              </dl>
            </div>
            <article className="min-w-0 overflow-hidden rounded-2xl border border-[#22382b]/15 bg-[#fffef8] shadow-[0_10px_36px_#263e2510]">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#22382b]/15 bg-[#e1e9d0] p-6 sm:px-8">
                <div>
                  <p className="text-xs font-medium text-[#405640]">Sample passport</p>
                  <h3 className="mt-1 font-display text-3xl text-[#192c22]">DL-2601</h3>
                </div>
                <span className="rounded-lg border border-[#2c4935]/20 bg-[#fdfef4] px-3 py-2 text-xs font-semibold text-[#294233]">Robusta Grade 1</span>
              </div>
              <div className="p-6 sm:px-8">
                <dl className="grid gap-4 min-[400px]:grid-cols-2">
                  <div><dt className="text-xs text-[#526357]">Origin</dt><dd className="mt-1 font-medium text-[#192c22]">{DISPLAY_ORIGIN}</dd></div>
                  <div><dt className="text-xs text-[#526357]">Lot weight</dt><dd className="mt-1 font-medium text-[#192c22]">2,400 kg</dd></div>
                </dl>
                <h4 className="mt-6 text-sm font-semibold text-[#192c22]">Chain of custody</h4>
                <ol className="mt-3 grid grid-cols-3 gap-2 text-xs font-medium text-[#48604d]">
                  {["Farmer", "Cooperative", "Exporter"].map((name) => (
                    <li key={name} className="relative min-w-0 border-t border-field/20 pt-3 before:absolute before:-top-0.5 before:left-0 before:size-1.5 before:rounded-full before:bg-[#5b7954]">{name}</li>
                  ))}
                </ol>
                <Link href="/passport/DL-2601" className="studio-secondary mt-6">View sample passport <ArrowRight size={16} aria-hidden="true" /></Link>
              </div>
            </article>
          </div>
        </section>

        <section id="workflow" className="border-y border-field/10 bg-[#e9eee2]" aria-labelledby="workflow-title">
          <div className="container-content grid gap-8 py-12 sm:py-16 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14">
            <div className="self-center">
              <h2 id="workflow-title" className="text-balance font-display text-display-lg text-[#192c22]">From plot record to payout.</h2>
              <p className="mt-4 max-w-lg text-base leading-relaxed text-[#526357]">A buyer can offer a higher price for coffee with usable origin records. On Verdaro, the buyer funds that extra premium up front and settles after inspecting the delivery. The parties handle the base price in their trade agreement.</p>
              <Link href="/whitepaper#from-plot-to-lot-passport" className="studio-secondary mt-6">Read the full workflow <ArrowRight size={16} aria-hidden="true" /></Link>
            </div>
            <ol className="overflow-hidden rounded-2xl border border-[#1e3428]/10 bg-[#f9faf4]" role="list">
              {steps.map(({ icon: Icon, title, description }) => (
                <li key={title} className="flex items-start gap-4 border-b border-[#1e3428]/10 p-4 last:border-b-0 sm:px-6">
                  <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg bg-[#e6eedb] text-[#254535]"><Icon size={18} aria-hidden="true" /></span>
                  <div><h3 className="font-semibold text-[#192c22]">{title}</h3><p className="mt-1 text-sm leading-relaxed text-[#526357]">{description}</p></div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="settlement" className="container-content py-14 sm:py-20" aria-labelledby="settlement-title">
          <div className="grid min-w-0 items-center gap-8 rounded-[26px] bg-[#1b3226] bg-[radial-gradient(ellipse_at_0%_100%,#30523b_0%,transparent_62%)] p-5 text-[#f4f6e9] sm:p-9 lg:grid-cols-[0.8fr_1.2fr] lg:p-11">
            <div className="px-1 sm:px-0">
              <h2 id="settlement-title" className="max-w-[12ch] text-balance font-display text-display-lg">Pay the premium on accepted weight.</h2>
              <p className="mt-4 max-w-md text-base leading-relaxed text-[#e0ead8]">Change the ordered weight, accepted weight, or rate to see how escrow splits the deposit between the cooperative payout, buyer refund, and platform fee.</p>
            </div>
            <SettlementCalculator />
          </div>
        </section>

        <section id="arc" className="container-content pb-14 sm:pb-20" aria-labelledby="arc-title">
          <div className="grid overflow-hidden rounded-2xl border border-field/15 bg-white lg:grid-cols-[0.73fr_1.27fr]">
            <div className="border-b border-field/15 bg-[#e8ecdd] p-6 sm:p-9 lg:border-b-0 lg:border-r">
              <p className="flex items-center gap-2 text-xs font-semibold text-[#425947]"><ShieldCheck size={16} aria-hidden="true" /> Arc Mainnet</p>
              <h2 id="arc-title" className="mt-3 max-w-[14ch] text-balance font-display text-display-md text-[#192c22]">A settlement you can verify.</h2>
              <p className="mt-3 text-sm leading-relaxed text-[#526357]">We tested a 2 kg Robusta order using passport DL-2601. The buyer approved 1 kg and received the rest of the deposit back.</p>
              {escrowAddress && <Link href="/passport/DL-2601?order=2" className="studio-secondary mt-5">View the anchored passport <ArrowRight size={16} aria-hidden="true" /></Link>}
            </div>
            <div className="p-6 sm:p-9">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-lg font-semibold text-[#192c22]">Test order #2</h3>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e7efdc] px-3 py-1 text-xs font-semibold text-[#2c5038]"><Check size={14} aria-hidden="true" /> Settled</span>
              </div>
              <dl className="mt-4 grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-field/10 bg-field/10 min-[420px]:grid-cols-2">
                {sampleSettlement.map(({ title, amount }) => (
                  <div key={title} className="min-w-0 bg-[#f7f9f0] p-3 sm:p-4">
                    <dt className="text-xs text-[#526357]">{title}</dt>
                    <dd className="mt-1 break-words font-mono text-sm font-semibold text-[#192c22]">{amount}</dd>
                  </div>
                ))}
              </dl>
              <ul className="mt-4 flex flex-wrap gap-x-4" aria-label="Test order transactions on Arc Explorer">
                {sampleTransactions.map(({ title, hash }) => (
                  <li key={title}><a href={ARC_EXPLORER + "/tx/" + hash} className="inline-flex min-h-11 items-center gap-1 rounded-sm text-sm font-medium text-[#254535] underline-offset-4 hover:underline">{title} <ArrowUpRight size={14} aria-hidden="true" /></a></li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section id="faq" className="container-content pb-14 sm:pb-20" aria-labelledby="faq-title">
          <div className="grid gap-5 lg:grid-cols-[0.8fr_1.2fr] lg:gap-12">
            <div>
              <h2 id="faq-title" className="font-display text-display-md text-[#192c22]">Before you start</h2>
              <p className="mt-3 max-w-sm text-sm leading-relaxed text-[#526357]">Try the workflow with sample data, then decide which records and wallets you need for a live order.</p>
              <div className="mt-5"><LaunchButton /></div>
            </div>
            <div className="divide-y divide-field/15 border-y border-field/15">
              {questions.map(({ title, answer }) => (
                <details key={title} className="group">
                  <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 rounded-sm py-3 text-sm font-semibold text-[#192c22] [&::-webkit-details-marker]:hidden">
                    {title}
                    <Plus size={18} className="shrink-0 text-field group-open:hidden" aria-hidden="true" />
                    <Minus size={18} className="hidden shrink-0 text-field group-open:block" aria-hidden="true" />
                  </summary>
                  <p className="pb-4 pr-6 text-sm leading-relaxed text-[#526357]">{answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="container-content pb-14 sm:pb-20" aria-labelledby="docs-title">
          <div className="grid items-center gap-5 rounded-2xl border border-[#1e3428]/10 bg-[#eef1e4] p-6 sm:p-8 lg:grid-cols-[1fr_auto]">
            <div className="flex items-start gap-4">
              <BookOpen className="mt-1 hidden shrink-0 text-field sm:block" size={29} aria-hidden="true" />
              <div><h2 id="docs-title" className="font-display text-3xl text-[#192c22]">Verdaro Whitepaper</h2><p className="mt-2 max-w-xl text-sm leading-relaxed text-[#526357]">Read how the passport hash is assembled, what goes into an EUDR evidence export, and when the escrow can pay or refund the premium.</p></div>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link href="/whitepaper" className="studio-secondary">Read whitepaper <ArrowRight size={16} aria-hidden="true" /></Link>
              <a href="https://verdaro.gitbook.io/verdaro-docs/" className="studio-secondary">GitBook <ArrowUpRight size={16} aria-hidden="true" /></a>
            </div>
          </div>
        </section>
      </main>
      <MarketingFooter />
    </div>
  );
}
