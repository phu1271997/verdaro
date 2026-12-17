"use client";

import Image from "next/image";
import { useEffect, useState, useSyncExternalStore } from "react";
import { ArrowDown, Copy, MapPin, PackageCheck, ShieldCheck } from "lucide-react";
import QRCode from "qrcode";
import { useWorkspace } from "@/lib/demo-workspace";
import { escrowAddress, loadArcOrder } from "@/lib/arc";
import { COOPERATIVE, DISPLAY_ORIGIN, PREMIUM_STATUS, publicPassport, readShare, shareFragment, type PublicPassport } from "@/lib/passport";
import { Panel, StatusPill, WorkspaceHeading } from "./studio";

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

  return passport
    ? <PassportDetails passport={passport} origin={url?.origin ?? ""} orderId={url?.searchParams.get("order") ?? ""} shared={!!shared} />
    : <WorkspaceHeading title="Lot passport" description={url ? "Passport unavailable. Ask the cooperative for the complete shared link." : "Loading passport…"} />;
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
    <>
      <WorkspaceHeading title={passport.grade} eyebrow={<><span>{passport.id}</span><span>· {passport.sample ? "Sample passport" : shared ? "Shared demo snapshot" : "Local demo passport"}</span></>}
        description={<><p className="flex items-center gap-2"><MapPin size={16} className="shrink-0 text-[#d1e6a8]" aria-hidden="true" /> {DISPLAY_ORIGIN}</p><p className="mt-1">{COOPERATIVE}</p></>}
        actions={matchedAnchor && <StatusPill><ShieldCheck size={16} aria-hidden="true" /> Arc anchor matched</StatusPill>} />
      <div className="grid items-start gap-5 min-[1100px]:grid-cols-[1.15fr_0.85fr]">
        <div className="min-w-0 space-y-5">
          <Panel title="Lot details">
            <dl className="grid grid-cols-2 gap-3 text-sm">
              <div className="workspace-card p-3"><dt className="text-xs text-[#a8bdaa]">Net mass</dt><dd className="mt-1 font-mono text-lg font-medium">{passport.kg.toLocaleString("en-US")} kg</dd></div>
              <div className="workspace-card p-3"><dt className="text-xs text-[#a8bdaa]">Moisture</dt><dd className="mt-1 font-mono text-lg font-medium">{passport.moisture}%</dd></div>
              <div className="workspace-card col-span-2 p-3"><dt className="text-xs text-[#a8bdaa]">Harvest window</dt><dd className="mt-1 font-mono">{passport.harvestStart} → {passport.harvestEnd}</dd></div>
            </dl>
          </Panel>
          <Panel title="Chain of custody">
            <ol className="divide-y divide-[#314435]" role="list">
              {passport.custody.map(({ holder, date }, index) => (
                <li key={holder} className="flex flex-wrap items-center gap-2.5 py-3 first:pt-0 sm:gap-3">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-md border border-[#40583e] bg-[#233421] text-[#d6e9a5]"><PackageCheck size={17} aria-hidden="true" /></span>
                  <div className="min-w-0 flex-1"><p className="text-sm font-medium">{holder}</p><time dateTime={date} className="font-mono text-xs text-[#a8bdaa]">{date}</time></div>
                  {index === passport.custody.length - 1 && <StatusPill>Latest handover</StatusPill>}
                </li>
              ))}
            </ol>
            <p className="mt-2 flex flex-wrap gap-2 border-t border-[#314435] pt-4 text-sm text-[#abbfac]">Premium status <strong className="text-[#d3e9ad]">{matchedAnchor?.status ?? passport.premiumStatus} · {matchedAnchor ? "Arc" : "demo"}</strong></p>
          </Panel>
        </div>
        <Panel title="Share this passport">
          <div className="space-y-4">
            <div className="workspace-card grid justify-items-center gap-3 p-4">
              {qr && <Image alt={"QR code for " + passport.id} width={240} height={240} unoptimized src={qr} className="h-auto w-44 max-w-full rounded-lg bg-[#fffdf6]" />}
              <div className="flex flex-wrap justify-center gap-2">
                <button className="workspace-secondary" type="button" disabled={!publicUrl} onClick={copy}><Copy size={16} aria-hidden="true" /> Copy link</button>
                {qr && <a className="workspace-secondary" href={qr} download={passport.id + "-qr.png"}><ArrowDown size={16} aria-hidden="true" /> QR PNG</a>}
              </div>
            </div>
            {copyStatus && <p role="status" className="text-sm text-[#d3e9ad]">{copyStatus}</p>}
            <label className="grid min-w-0 gap-1.5 text-xs font-medium text-[#c8d8c7]">Public link <input className="workspace-input font-mono sm:text-xs" readOnly value={publicUrl} onFocus={(event) => event.currentTarget.select()} /></label>
            <div className="border-t border-[#314435] pt-4">
              <p className="text-sm font-medium">{matchedAnchor ? "Arc-anchored SHA-256" : "Passport SHA-256 · demo"}</p>
              <code className="mt-2 block break-all text-xs leading-relaxed text-[#d3e9ad]">{hash}</code>
            </div>
          </div>
        </Panel>
      </div>
    </>
  );
}
