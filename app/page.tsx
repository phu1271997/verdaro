import Link from "next/link";
import { ArrowRight, FileDown, MapPin, ShieldCheck } from "lucide-react";
import { PassportSpecimen, StudioHeader } from "@/components/passport/studio";

const steps = [
  { title: "Record origin", icon: MapPin, text: "The cooperative links every lot to source plots, harvest dates and custody handovers." },
  { title: "Commit the premium", icon: ShieldCheck, text: "The buyer sets a USDC premium per kilogram and commits it to escrow for the order." },
  { title: "Verify and settle", icon: FileDown, text: "After delivery, the buyer reviews the passport and confirms the accepted weight. Escrow pays the cooperative and refunds any shortfall." },
];

export default function Home() {
  return (
    <>
      <StudioHeader />
      <main>
        <section className="overflow-hidden bg-[#203b31] text-[#f7f3e6]">
          <div className="container-content grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-[1.25fr_1fr] lg:gap-14 lg:py-24">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.17em] text-[#e4cf9b]">Coffee traceability · USDC escrow on Arc</p>
              <h1 className="mt-5 max-w-2xl text-balance font-display text-[clamp(2.8rem,7vw,5.25rem)] leading-[0.98] tracking-tight">A passport for every coffee lot.</h1>
              <p className="mt-6 max-w-xl text-base leading-relaxed text-[#e3e9dc] sm:text-lg">
                Trace coffee from the plot to the exporter. Buyers commit a premium and release it after checking the lot and accepting delivery.
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link href="/buyer" className="studio-button bg-[#efdfb3] text-field-dark hover:bg-[#faedc7]">Open buyer demo <ArrowRight size={16} aria-hidden="true" /></Link>
                <Link href="/cooperative" className="studio-secondary border-white/45 bg-transparent text-white hover:bg-white/15">Cooperative demo</Link>
              </div>
              <p className="mt-4 text-sm text-[#d8e1d7]">Illustrative lots. Simulated escrow.</p>
            </div>
            <PassportSpecimen />
          </div>
        </section>

        <section className="container-content py-12 sm:py-16" aria-labelledby="workflow">
          <h2 id="workflow" className="font-display text-display-md text-field-dark">From harvest to settlement</h2>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {steps.map(({ title, text, icon: Icon }) => (
              <article key={title} className="studio-panel">
                <Icon size={23} className="mb-4 text-field" aria-hidden="true" />
                <h3 className="font-display text-2xl text-field-dark">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink/75">{text}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="border-y border-field/15 bg-[#e7e8dd]">
          <div className="container-content grid gap-6 py-10 md:grid-cols-2 md:gap-12">
            <div>
              <h2 className="font-display text-3xl text-field-dark">Public passport</h2>
              <p className="mt-2 max-w-prose text-sm leading-relaxed text-ink/75">A QR link shows the region, harvest window, custody roles, and premium status. Exact plot coordinates and evidence references stay in the cooperative and buyer workspace.</p>
              <Link className="mt-4 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-field-dark underline" href="/passport/DL-2601">View sample passport <ArrowRight size={16} aria-hidden="true" /></Link>
            </div>
            <div>
              <h2 className="font-display text-3xl text-field-dark">Buyer evidence export</h2>
              <p className="mt-2 max-w-prose text-sm leading-relaxed text-ink/75">Download geolocation, harvest, evidence references and handover IDs to support EUDR due diligence. The operator remains responsible for assessment and submission.</p>
              <a className="mt-4 inline-flex min-h-11 items-center text-sm font-semibold text-field-dark underline" href="https://environment.ec.europa.eu/topics/forests/eu-deforestation-regulation-eudr_en">European Commission EUDR guidance</a>
            </div>
          </div>
        </section>
      </main>
      <footer className="container-content flex flex-wrap justify-between gap-3 py-6 text-sm text-ink/75">
        <span>Verdaro · Coffee lot passports</span>
        <a className="underline" href="https://github.com/phu1271997/verdaro/tree/pivot/lot-passport">Project repository</a>
      </footer>
    </>
  );
}
