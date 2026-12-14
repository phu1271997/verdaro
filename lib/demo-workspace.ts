"use client";

import { useSyncExternalStore } from "react";
import {
  GRADES, REVIEW_DAYS, passportHash, shiftDay, today,
  type Custody, type Lot, type Order, type Plot, type Workspace,
} from "./passport";

export const LOT_EXAMPLE = "DL-2601";
const STORAGE_KEY = "verdaro:lot-passport:v1";
const EVENT = "verdaro:workspace";
const empty: Workspace = { plots: [], lots: [], orders: [] };
let cachedRaw: string | null | undefined;
let cachedState: Workspace | undefined;

export function seedWorkspace(day = today()): Workspace {
  const plots: Plot[] = Array.from({ length: 20 }, (_, index) => {
    const suffix = String(index + 1).padStart(2, "0");
    return {
      id: "P-DL-" + suffix,
      crop: index < 14 ? "Robusta" : "Arabica",
      lat: Number((12.59 + (index % 5) * 0.016 + Math.floor(index / 5) * 0.006).toFixed(6)),
      lng: Number((108.04 + Math.floor(index / 5) * 0.022 + (index % 5) * 0.004).toFixed(6)),
      areaHa: Number((0.65 + (index % 7) * 0.19).toFixed(2)),
      legalityRef: "DEMO-LR-" + suffix,
      landUseRef: "DEMO-LU-" + suffix,
    };
  });
  const lots: Lot[] = [0, 1, 2].map((index) => {
    const id = "DL-" + (2601 + index);
    const custody: Custody[] = [
      { holder: "Farmer", date: "2026-12-04", ref: id + "-HARVEST" },
      { holder: "Cooperative", date: "2026-12-05", ref: id + "-IN" },
      { holder: "Exporter", date: "2026-12-08", ref: id + "-OUT" },
    ];
    return {
      id, kg: [2400, 1800, 960][index], grade: GRADES[index], moisture: [11.6, 12.1, 11.2][index],
      harvestStart: "2026-11-21", harvestEnd: "2026-12-04", custody: custody.slice(0, 3 - index),
      plotIds: plots.slice([0, 7, 14][index], [7, 14, 20][index]).map(({ id }) => id),
      salt: "illustration-" + id, sample: true,
    };
  });
  return {
    plots, lots,
    orders: [
      {
        id: "DEMO-101", kg: 2500, grade: GRADES[0], from: shiftDay(day, -2), to: shiftDay(day, 10),
        rate: "300000", status: "Delivered", lotId: lots[0].id, hash: passportHash(lots[0], plots), deliveredKg: 2400,
      },
      { id: "DEMO-102", kg: 1800, grade: GRADES[1], from: day, to: shiftDay(day, 16), rate: "220000", status: "Funded" },
    ],
  };
}

function getSnapshot() {
  let raw = null;
  try { raw = window.localStorage.getItem(STORAGE_KEY); } catch { return cachedState ??= seedWorkspace(); }
  if (cachedState && raw === cachedRaw) return cachedState;
  cachedRaw = raw;
  try {
    const parsed = raw ? JSON.parse(raw) as Workspace : undefined;
    if (parsed && Array.isArray(parsed.plots) && Array.isArray(parsed.lots) && Array.isArray(parsed.orders)) {
      return cachedState = parsed;
    }
  } catch {}
  return cachedState = seedWorkspace();
}

function subscribe(notify: () => void) {
  const storage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY || event.key === null) notify();
  };
  window.addEventListener("storage", storage);
  window.addEventListener(EVENT, notify);
  return () => {
    window.removeEventListener("storage", storage);
    window.removeEventListener(EVENT, notify);
  };
}

export const useWorkspace = () => useSyncExternalStore(subscribe, getSnapshot, () => empty);

export function updateWorkspace(update: (state: Workspace) => Workspace) {
  const next = update(getSnapshot());
  const raw = JSON.stringify(next);
  try { window.localStorage.setItem(STORAGE_KEY, raw); }
  catch { throw new Error("Browser storage is unavailable. The change could not be saved."); }
  cachedRaw = raw;
  cachedState = next;
  window.dispatchEvent(new Event(EVENT));
}

export function updateOrder(id: string, transition: (order: Order, state: Workspace) => Order) {
  updateWorkspace((state) => {
    const order = state.orders.find((candidate) => candidate.id === id);
    if (!order) throw new Error("This order could not be found.");
    const next = transition(order, state);
    return { ...state, orders: state.orders.map((item) => item.id === id ? next : item) };
  });
}

export function reviewExpired(order: Order, day = today()) {
  return day > shiftDay(order.to, order.status === "Delivered" ? REVIEW_DAYS : 0);
}
