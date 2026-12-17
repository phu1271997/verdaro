"use client";

import Image from "next/image";
import { useEffect, useState, useSyncExternalStore } from "react";
import { ArrowDown, Copy, MapPin, PackageCheck } from "lucide-react";
import QRCode from "qrcode";
import { useWorkspace } from "@/lib/demo-workspace";
import { escrowAddress, loadArcOrder } from "@/lib/arc";
import { COOPERATIVE, DISPLAY_ORIGIN, PREMIUM_STATUS, publicPassport, readShare, shareFragment, type PublicPassport } from "@/lib/passport";
import { Panel, StatusPill, StudioHeader } from "./studio";

function subscribeLocation(notify: () => void) {
  window.addEventListener("hashchange", notify);
  window.addEventListener("popstate", notify);
  return () => {
    window.removeEventListener("hashchange", notify);
    window.removeEventListener("popstate", notify);
  };
}

export function PublicPassportPage({ id }: { id: string }) {
  const workspace = useWorkspace();
  const location = useSyncExternalStore(subscribeLocation, () => window.location.href, () => "");
  const url = location ? new URL(location) : undefined;
  const shared = readShare(id, url?.hash ?? "");
  const lot = workspace.lots.find((item) => item.id === id);
  const passport = shared ?? (lot ? publicPassport(lot, workspace) : undefined);

  return (
    <>
      <StudioHeader current={id === "DL-2601" ? "/passport/DL-2601" : undefined} />
      <main className="container-content pb-20 pt-9 sm:pt-12">
        {!passport ? <Panel title="Lot passport">{url ? "Passport unavailable. Ask the cooperative for the complete shared link." : "Loading passport…"}</Panel>
          : <PassportDetails passport={passport} origin={url?.origin ?? ""} orderId={url?.searchParams.get("order") ?? ""} shared={!!shared} />}
      </main>
    </>
  );
}

function PassportDetails({ passport, origin, orderId, shared }: { passport: PublicPassport; origin: string; orderId: string; shared: boolean }) {
  const [qr, setQr] = useState("");
  const [copyStatus, setCopyStatus] = useState("");
  const [anchor, setAnchor] = useState<{ status: string; order: string; hash: string }>();
  const publicUrl = origin ? origin + "/passport/" + passport.id
    + (escrowAddress && /^\d{1,22}$/.test(orderId) ? "?order=" + orderId : "") + shareFragment(passport) : "";
  const hash = passport.hash;
  const matchedAnchor = anchor?.order === orderId && anchor.hash === hash ? anchor : undefined;
  useEffect(() => {
    let completed = false;
    if (publicUrl) QRCode.toDataURL(publicUrl, { width: 240, margin: 3, errorCorrectionLevel: "M",
      color: { dark: "#203b31", light: "#fffdf6" } }).then((data) => { if (!completed) setQr(data); })
      .catch(() => { if (!completed) setCopyStatus("QR unavailable. Copy the passport link below."); });
    return () => { completed = true; };
  }, [publicUrl]);

  useEffect(() => {
    let current = true;
    if (escrowAddress && /^\d{1,22}$/.test(orderId)) {
      loadArcOrder(BigInt(orderId)).then((order) => {
        if (current && order.passportHash === hash) setAnchor({ status: PREMIUM_STATUS[order.status], order: orderId, hash });
      }).catch(() => {});
    }
    return () => { current = false; };
  }, [hash, orderId]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(publicUrl);
      setCopyStatus("Passport link copied.");
    } catch { setCopyStatus("Copy the link from the field below."); }
  }

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[1.25fr_0.75fr]">
      <div className="space-y-5">
        <section className="rounded-xl bg-[#203b31] p-6 text-[#f7f3e6] sm:p-9">
          <div className="flex flex-wrap items-center gap-3 text-sm text-[#e9daad]">
            <span className="font-mono">{passport.id}</span>
            <span>{matchedAnchor ? "Arc anchor matched" : passport.sample ? "Sample passport" : shared ? "Shared demo snapshot" : "Local demo passport"}</span>
          </div>
          <h1 className="mt-3 font-display text-display-md">{passport.grade}</h1>
          <p className="mt-4 flex gap-2 text-sm text-[#e3e9dc]"><MapPin size={17} aria-hidden="true" /> {DISPLAY_ORIGIN}</p>
          <p className="mt-1 text-sm text-[#e3e9dc]">{COOPERATIVE}</p>
          <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-white/20 pt-5 text-sm">
            <div><dt className="text-[#d8e1d7]">Net mass</dt><dd className="mt-1 text-lg font-medium">{passport.kg.toLocaleString("en-US")} kg</dd></div>
            <div><dt className="text-[#d8e1d7]">Moisture</dt><dd className="mt-1 text-lg font-medium">{passport.moisture}%</dd></div>
            <div className="col-span-2"><dt className="text-[#d8e1d7]">Harvest window</dt><dd className="mt-1">{passport.harvestStart} → {passport.harvestEnd}</dd></div>
          </dl>
        </section>
        <Panel title="Chain of custody">
          <ol className="space-y-4">
            {passport.custody.map(({ holder, date }, index) => (
              <li key={holder} className="flex items-center gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-field/10 text-field"><PackageCheck size={17} aria-hidden="true" /></span>
                <div><p className="text-sm font-medium">{holder}</p><time dateTime={date} className="text-xs text-ink/75">{date}</time></div>
                {index === passport.custody.length - 1 && <StatusPill>Latest handover</StatusPill>}
              </li>
            ))}
          </ol>
          <p className="mt-5 text-sm text-ink/75">Premium status <strong className="ml-2 text-field-dark">{matchedAnchor?.status ?? passport.premiumStatus} · {matchedAnchor ? "Arc" : "demo"}</strong></p>
        </Panel>
      </div>
      <Panel title="Share this passport">
        <div className="space-y-4">
          {qr && <Image alt={"QR code for " + passport.id} width={240} height={240} unoptimized src={qr} className="h-auto w-44 rounded-lg border border-field/15" />}
          <div className="flex flex-wrap gap-2">
            <button className="studio-secondary" type="button" disabled={!publicUrl} onClick={copy}><Copy size={16} aria-hidden="true" /> Copy link</button>
            {qr && <a className="studio-secondary" href={qr} download={passport.id + "-qr.png"}><ArrowDown size={16} aria-hidden="true" /> QR PNG</a>}
          </div>
          {copyStatus && <p role="status" className="text-sm text-field">{copyStatus}</p>}
          <label className="grid gap-1 text-xs font-medium">Public link <input className="studio-input text-xs" readOnly value={publicUrl} onFocus={(event) => event.currentTarget.select()} /></label>
          <div className="border-t border-field/15 pt-4">
            <p className="text-sm font-medium">{matchedAnchor ? "Arc-anchored SHA-256" : "Passport SHA-256 · demo"}</p>
            <code className="mt-2 block break-all text-xs leading-relaxed text-field-dark">{hash}</code>
          </div>
        </div>
      </Panel>
    </div>
  );
}
