"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { type Address, type Hash } from "viem";
import {
  MILESTONES, PHOTO_ACCEPT, photoFingerprint, readSeasonFile,
  seasonFingerprint, type SeasonDossier,
} from "@/lib/season";
import { CROPS, REGIONS } from "@/lib/verify";

const INPUT = "mt-1 block min-h-11 w-full rounded-md border border-ink/25 bg-paper px-3 py-2 text-sm";
type MilestoneId = (typeof MILESTONES)[number]["id"];
type Reference = { farmer: Address; crop: number; region: number; evidenceHash: Hash };

export function SeasonEvidenceCheck({ reference, children }: {
  reference?: Reference;
  children?: (matched: boolean) => ReactNode;
}) {
  const [legacy, setLegacy] = useState(false);
  return (
    <div className="space-y-3">
      {reference && (
        <label className="block text-sm">Evidence format
          <select className={INPUT} value={legacy ? "photo" : "season"} onChange={(event) => setLegacy(event.target.value === "photo")}>
            <option value="season">Three-milestone season record</option>
            <option value="photo">Earlier single-photo submission</option>
          </select>
        </label>
      )}
      {legacy && reference
        ? <LegacyPhotoCheck expected={reference.evidenceHash}>{children}</LegacyPhotoCheck>
        : <SeasonFileCheck reference={reference}>{children}</SeasonFileCheck>}
    </div>
  );
}

function SeasonFileCheck({ reference, children }: {
  reference?: Reference;
  children?: (matched: boolean) => ReactNode;
}) {
  const [record, setRecord] = useState<{ dossier: SeasonDossier; loadId: number }>();
  const [status, setStatus] = useState("");
  const loads = useRef(0);

  async function loadRecord(file?: File) {
    const loadId = ++loads.current;
    setRecord(undefined);
    setStatus("");
    if (!file) return;
    try {
      const dossier = await readSeasonFile(file);
      if (loadId !== loads.current) return;
      if (reference && (
        dossier.crop !== reference.crop || dossier.region !== reference.region
        || seasonFingerprint(dossier, reference.farmer) !== reference.evidenceHash
      )) {
        throw new Error("This season record does not match the selected Arc submission.");
      }
      setRecord({ dossier, loadId });
      setStatus(reference ? "Season record matches Arc. Next, compare the original photos." : "Season record loaded. Add the original photos to check their fingerprints.");
    } catch (error) {
      if (loadId === loads.current) setStatus(error instanceof Error ? error.message : "Unable to read the season record.");
    }
  }

  return (
    <div className="space-y-3">
      <label className="block text-sm">Season record file
        <input className={INPUT} type="file" accept=".json,application/json" onChange={(event) => loadRecord(event.target.files?.[0])} />
      </label>
      {status && <p className="text-sm text-ink/75" role="status">{status}</p>}
      {record
        ? <MilestonePhotos key={record.loadId} dossier={record.dossier}>{children}</MilestonePhotos>
        : children?.(false)}
    </div>
  );
}

function MilestonePhotos({ dossier, children }: {
  dossier: SeasonDossier;
  children?: (matched: boolean) => ReactNode;
}) {
  const [results, setResults] = useState<Partial<Record<MilestoneId, { message: string; photo?: File }>>>({});
  const requests = useRef({ before: 0, after: 0, followUp: 0 });

  async function match(id: MilestoneId, file?: File) {
    const request = ++requests.current[id];
    setResults((previous) => ({ ...previous, [id]: { message: file ? "Checking photo…" : "" } }));
    if (!file) return;
    try {
      const fingerprint = await photoFingerprint(file);
      if (request !== requests.current[id]) return;
      const result = fingerprint === dossier.milestones[id].photoHash
        ? { message: "Photo matches.", photo: file }
        : { message: "This photo does not match this milestone." };
      setResults((previous) => ({ ...previous, [id]: result }));
    } catch (error) {
      if (request !== requests.current[id]) return;
      const message = error instanceof Error ? error.message : "Could not read this photo.";
      setResults((previous) => ({ ...previous, [id]: { message } }));
    }
  }

  const matchedCount = MILESTONES.filter(({ id }) => results[id]?.photo).length;
  return (
    <div className="space-y-3">
      <div>
        <h4 className="font-display text-xl">{dossier.practice}</h4>
        <p className="text-sm text-ink/70">{CROPS[dossier.crop]} · {REGIONS[dossier.region]}</p>
      </div>
      <p className="text-sm text-ink/70">Dates are reported by the farmer. Compare the plot and practice across all three photos before approving.</p>
      <ul className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
        {MILESTONES.map(({ id, title }) => {
          const milestone = dossier.milestones[id];
          const result = results[id];
          return (
            <li key={id} className="min-w-0 rounded-md border border-ink/15 bg-paper p-3">
              <h5 className="font-display text-base">{title}</h5>
              <time dateTime={milestone.date} className="font-mono text-xs text-ink/65">{milestone.date}</time>
              {milestone.note && <p className="mt-1 whitespace-pre-wrap break-words text-sm">{milestone.note}</p>}
              <label className="mt-2 block text-sm">Original photo
                <input aria-label={title + " original photo"} className={INPUT} type="file" accept={PHOTO_ACCEPT} onChange={(event) => match(id, event.target.files?.[0])} />
              </label>
              {result?.message && <p className="mt-2 text-sm" role="status">{result.message}</p>}
              {result?.photo && <PhotoPreview photo={result.photo} alt={title + " evidence"} />}
            </li>
          );
        })}
      </ul>
      <p className="text-sm font-medium text-field" role="status">{matchedCount} of 3 original photos matched</p>
      {children?.(matchedCount === 3)}
    </div>
  );
}

function LegacyPhotoCheck({ expected, children }: { expected: Hash; children?: (matched: boolean) => ReactNode }) {
  const [matched, setMatched] = useState(false);
  const [status, setStatus] = useState("");
  const requests = useRef(0);

  async function match(file?: File) {
    const request = ++requests.current;
    setMatched(false);
    setStatus("");
    if (!file) return;
    try {
      const agrees = await photoFingerprint(file) === expected;
      if (request !== requests.current) return;
      setMatched(agrees);
      setStatus(agrees ? "The original photo matches Arc." : "This photo does not match the Arc submission.");
    } catch (error) {
      if (request === requests.current) setStatus(error instanceof Error ? error.message : "Could not read this photo.");
    }
  }

  return (
    <div className="space-y-3">
      <label className="block text-sm">Compare the original photo
        <input className={INPUT} type="file" accept={PHOTO_ACCEPT} onChange={(event) => match(event.target.files?.[0])} />
      </label>
      {status && <p className="text-sm" role="status">{status}</p>}
      {children?.(matched)}
    </div>
  );
}

function PhotoPreview({ photo, alt }: { photo: File; alt: string }) {
  const [url, setUrl] = useState("");
  useEffect(() => {
    const source = URL.createObjectURL(photo);
    const timer = window.setTimeout(() => setUrl(source), 0);
    return () => {
      window.clearTimeout(timer);
      URL.revokeObjectURL(source);
    };
  }, [photo]);
  return url && <Image className="mt-2 aspect-[4/3] w-full rounded object-contain bg-bone" width={320} height={240} src={url} alt={alt} unoptimized />;
}
