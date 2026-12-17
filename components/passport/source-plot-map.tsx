"use client";

import { useState } from "react";
import { ChevronDown, Crosshair, MapPinned } from "lucide-react";
import type { Plot } from "@/lib/passport";

const cropTone = {
  Robusta: "bg-[#d3ed91]",
  Arabica: "bg-[#7bd5cb]",
};

function plotPositions(plots: Plot[]) {
  let minLat = Infinity;
  let maxLat = -Infinity;
  let minLng = Infinity;
  let maxLng = -Infinity;
  for (const { lat, lng } of plots) {
    minLat = Math.min(minLat, lat);
    maxLat = Math.max(maxLat, lat);
    minLng = Math.min(minLng, lng);
    maxLng = Math.max(maxLng, lng);
  }
  const centerLat = (minLat + maxLat) / 2;
  const centerLng = (minLng + maxLng) / 2;
  const span = Math.max(maxLat - minLat, maxLng - minLng, 0.01);
  return plots.map((plot) => ({
    plot,
    x: 50 + (plot.lng - centerLng) / span * 76,
    y: 50 - (plot.lat - centerLat) / span * 72,
  }));
}

function coordinates({ lat, lng }: Plot) {
  return `${Math.abs(lat).toFixed(4)}° ${lat < 0 ? "S" : "N"} · ${Math.abs(lng).toFixed(4)}° ${lng < 0 ? "W" : "E"}`;
}

export function SourcePlotMap({ plots }: { plots: Plot[] }) {
  const [selectedId, setSelectedId] = useState("");
  const selected = plots.find((plot) => plot.id === selectedId) ?? plots[0];

  return (
    <section className="workspace-panel flex min-w-0 flex-col" aria-labelledby="source-map-title">
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 sm:px-5">
        <h2 id="source-map-title" className="flex items-center gap-2 text-lg font-semibold tracking-tight"><MapPinned size={18} className="text-[#bfdc86]" aria-hidden="true" /> Source plot map</h2>
        <span className="font-mono text-xs text-[#9fb5a2]">Local data</span>
      </div>
      <div className="flex flex-1 flex-col px-4 pb-4 sm:px-5">
        <div className="workspace-plot-grid relative min-h-[164px] flex-1 overflow-hidden rounded-lg border border-[#2f4936]" role="group" aria-label="Plot positions by latitude and longitude">
          <div className="pointer-events-none absolute inset-x-0 top-1/2 border-t border-dashed border-[#8fa889]/25" aria-hidden="true" />
          <div className="pointer-events-none absolute inset-y-0 left-1/2 border-l border-dashed border-[#8fa889]/25" aria-hidden="true" />
          <div className="pointer-events-none absolute inset-x-3 top-2.5 flex justify-between font-mono text-[10px] uppercase tracking-widest text-[#a6bba9]" aria-hidden="true"><span>Relative positions</span><span>↑ N</span></div>
          {plotPositions(plots).map(({ plot, x, y }) => (
            <button
              key={plot.id}
              type="button"
              aria-label={`${plot.id}, ${plot.crop}`}
              aria-pressed={selected?.id === plot.id}
              tabIndex={-1}
              onClick={() => setSelectedId(plot.id)}
              className="group absolute flex size-6 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full aria-pressed:z-10"
              style={{ left: `${x}%`, top: `${y}%` }}
              title={`${plot.id} · ${plot.crop}`}
            >
              <span className={`size-2 rounded-full transition group-hover:scale-125 group-aria-pressed:scale-125 group-aria-pressed:ring-4 group-aria-pressed:ring-[#dcefc1]/30 ${cropTone[plot.crop]}`} aria-hidden="true" />
            </button>
          ))}
          {!selected && <p className="absolute inset-0 grid place-items-center px-4 text-center text-sm text-[#b0c3af]">No source plots yet.</p>}
          <div className="pointer-events-none absolute inset-x-3 bottom-2.5 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-[#d3e0ce]" aria-hidden="true">
            {Object.entries(cropTone).map(([crop, tone]) => <span key={crop} className="flex items-center gap-1.5"><span className={`size-1.5 rounded-full ${tone}`} />{crop}</span>)}
          </div>
        </div>
        {selected && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2.5">
            <label className="relative inline-block">
              <span className="sr-only">Select source plot</span><Crosshair size={14} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-[#bbd29d]" aria-hidden="true" />
              <select className="workspace-control min-h-9 appearance-none pl-8 pr-7 font-mono sm:text-xs" value={selected.id} onChange={(event) => setSelectedId(event.target.value)}>
                {plots.map(({ id }) => <option key={id}>{id}</option>)}
              </select>
              <ChevronDown size={13} className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-[#a9bdab]" aria-hidden="true" />
            </label>
            <p className="font-mono text-[11px] leading-relaxed text-[#c9d8c5]" aria-live="polite">{selected.crop} <span className="text-[#a2b5a3]">· {coordinates(selected)}</span></p>
          </div>
        )}
      </div>
    </section>
  );
}
