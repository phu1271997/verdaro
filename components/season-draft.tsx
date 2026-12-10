"use client";

import { useEffect, useMemo, useRef, useState, type ComponentPropsWithoutRef, type FormEvent } from "react";
import { Download, CalendarDays, Check, ChevronDown } from "lucide-react";
import {
  completeSeason, emptyDraft, MILESTONES, NOTE_LIMIT, PHOTO_ACCEPT,
  photoFingerprint, PRACTICES, readSeasonDraft, type SeasonDossier, type SeasonDraft,
} from "@/lib/season";
import { CROPS, REGIONS } from "@/lib/verify";

const DRAFT_KEY = "verdaro:season-draft:v1";
const FIELD = "block min-h-11 w-full rounded-md border border-ink/25 bg-paper px-3 py-2 text-sm text-ink";
const INPUT = `mt-1 ${FIELD}`;
const BUTTON = "inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-field px-4 py-2 text-sm text-paper hover:bg-field-dark disabled:opacity-50";
const DOWNLOAD = "inline-flex min-h-11 items-center gap-2 rounded-md border border-ink/25 px-4 py-2 text-sm hover:bg-ink/5 disabled:opacity-50";
type MilestoneId = (typeof MILESTONES)[number]["id"];

function SeasonSelect(props: ComponentPropsWithoutRef<"select">) {
  return (
    <span className="relative mt-1 block">
      <select {...props} className={`${FIELD} appearance-none pe-11 forced-colors:appearance-auto`} />
      <ChevronDown className="pointer-events-none absolute end-4 top-1/2 size-4 -translate-y-1/2 text-ink forced-colors:hidden" aria-hidden="true" />
    </span>
  );
}

export function SeasonDraftForm({ canSubmit, working, onSubmit }: {
  canSubmit: boolean;
  working: boolean;
  onSubmit: (dossier: SeasonDossier) => Promise<boolean>;
}) {
  const [draft, setDraft] = useState<SeasonDraft>(emptyDraft);
  const [ready, setReady] = useState(false);
  const [storageStatus, setStorageStatus] = useState<"ready" | "error">("ready");
  const [photoStatus, setPhotoStatus] = useState<Partial<Record<MilestoneId, string>>>({});
  const [savedSubmission, setSavedSubmission] = useState<string>();
  const photoRequests = useRef({ before: 0, after: 0, followUp: 0 });

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const stored = localStorage.getItem(DRAFT_KEY);
        if (stored) setDraft(readSeasonDraft(JSON.parse(stored)));
      } catch {
        setStorageStatus("error");
      }
      setReady(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!ready || storageStatus === "error") return;
    const timer = window.setTimeout(() => {
      try {
        localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
      } catch {
        setStorageStatus("error");
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, [draft, ready, storageStatus]);

  const validation = useMemo(() => {
    try {
      return { dossier: completeSeason(draft), error: "" };
    } catch (error) {
      return { dossier: undefined, error: error instanceof Error ? error.message : "Check the season record." };
    }
  }, [draft]);
  const { dossier } = validation;
  const completed = MILESTONES.filter(({ id }) => !!draft.milestones[id].date && !!draft.milestones[id].photoHash).length;
  const alreadySubmitted = !!dossier && savedSubmission === JSON.stringify(dossier);

  function editMilestone(id: MilestoneId, change: Partial<SeasonDraft["milestones"][MilestoneId]>) {
    setDraft((previous) => ({
      ...previous, milestones: { ...previous.milestones, [id]: { ...previous.milestones[id], ...change } },
    }));
  }

  async function choosePhoto(id: MilestoneId, file?: File) {
    if (!file) return;
    const request = ++photoRequests.current[id];
    editMilestone(id, { photoHash: null });
    setPhotoStatus((previous) => ({ ...previous, [id]: "Reading photo…" }));
    try {
      const photoHash = await photoFingerprint(file);
      if (request !== photoRequests.current[id]) return;
      editMilestone(id, { photoHash });
      setPhotoStatus((previous) => ({ ...previous, [id]: "" }));
    } catch (error) {
      if (request !== photoRequests.current[id]) return;
      const status = error instanceof Error ? error.message : "Could not read this photo.";
      setPhotoStatus((previous) => ({ ...previous, [id]: status }));
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canSubmit || !dossier || alreadySubmitted) return;
    if (await onSubmit(dossier)) setSavedSubmission(JSON.stringify(dossier));
  }

  return (
    <section className="min-w-0 rounded-xl border border-ink/15 bg-bone/35 p-5 sm:p-6" aria-labelledby="season-heading">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="season-heading" className="font-display text-2xl">Season record</h2>
        <span className="inline-flex items-center gap-1.5 font-mono text-xs text-field" role="status">
          <CalendarDays className="size-4" aria-hidden="true" /> {completed} of 3 milestones
        </span>
      </div>
      <p className="mt-2 text-sm text-ink/75">Follow one practice on the same plot. Keep the three original photos and share them privately with your reviewer along with the downloaded record.</p>
      <p className="mt-2 text-sm text-ink/65" role="status">
        {!ready ? "Opening local draft…" : storageStatus === "error" ? "Local storage is unavailable. Keep this tab open until you download the completed record." : "Dates, notes, and fingerprints are saved in this browser. Photos stay with you."}
      </p>
      <form className="mt-5 space-y-4" onSubmit={submit}>
        <fieldset className="space-y-4" disabled={!ready || working}>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block text-sm">Crop
              <SeasonSelect required value={draft.crop || ""} onChange={(event) => setDraft((previous) => ({ ...previous, crop: Number(event.target.value) }))}>
                <option value="">Choose a crop</option>
                {CROPS.slice(1).map((name, index) => <option key={name} value={index + 1}>{name}</option>)}
              </SeasonSelect>
            </label>
            <label className="block text-sm">Growing area
              <SeasonSelect required value={draft.region || ""} onChange={(event) => setDraft((previous) => ({ ...previous, region: Number(event.target.value) }))}>
                <option value="">Choose an area</option>
                {REGIONS.slice(1).map((name, index) => <option key={name} value={index + 1}>{name}</option>)}
              </SeasonSelect>
            </label>
          </div>
          <label className="block text-sm">Farm practice
            <SeasonSelect required value={draft.practice} onChange={(event) => setDraft((previous) => ({ ...previous, practice: event.target.value }))}>
              <option value="">Choose a practice</option>
              {PRACTICES.map((practice) => <option key={practice}>{practice}</option>)}
            </SeasonSelect>
          </label>
          <ol className="space-y-3">
            {MILESTONES.map(({ id, title, hint }) => {
              const milestone = draft.milestones[id];
              return (
                <li key={id} className="rounded-lg border border-ink/15 bg-paper/80 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-xl">{title}</h3>
                    {milestone.date && milestone.photoHash && <Check className="size-4 text-field" aria-label="Milestone complete" />}
                  </div>
                  <p className="mt-1 text-sm text-ink/70">{hint}</p>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <label className="block min-w-0 text-sm">Date
                      <input aria-label={title + " date"} className={INPUT} type="date" required value={milestone.date} onChange={(event) => editMilestone(id, { date: event.target.value })} />
                    </label>
                    <label className="block min-w-0 text-sm">Evidence photo
                      <input aria-label={title + " photo"} className={INPUT} type="file" accept={PHOTO_ACCEPT} onChange={(event) => choosePhoto(id, event.target.files?.[0])} />
                    </label>
                    <label className="block min-w-0 text-sm sm:col-span-2">Notes <span className="text-ink/65">(optional)</span>
                      <textarea aria-label={title + " notes"} className={INPUT} rows={2} maxLength={NOTE_LIMIT} value={milestone.note} onChange={(event) => editMilestone(id, { note: event.target.value })} />
                    </label>
                  </div>
                  {(milestone.photoHash || photoStatus[id]) && <p className="mt-2 text-xs text-field" role="status">{photoStatus[id] || "Photo fingerprint saved."}</p>}
                </li>
              );
            })}
          </ol>
        </fieldset>
        {completed === 3 && validation.error && <p className="text-sm text-cherry" role="status">{validation.error}</p>}
        {alreadySubmitted && <p className="text-sm text-field" role="status">Season record registered on Arc.</p>}
        <div className="flex flex-wrap gap-2">
          {dossier && !working ? (
            <a className={DOWNLOAD} href={"data:application/json;charset=utf-8," + encodeURIComponent(JSON.stringify(dossier, null, 2))}
              download={`verdaro-season-${dossier.milestones.before.date}.json`}>
              <Download className="size-4" aria-hidden="true" /> Download season record
            </a>
          ) : (
            <button type="button" className={DOWNLOAD} disabled><Download className="size-4" aria-hidden="true" /> Download season record</button>
          )}
          <button className={BUTTON} disabled={!canSubmit || !dossier || alreadySubmitted}>Sign season submission</button>
        </div>
      </form>
    </section>
  );
}
