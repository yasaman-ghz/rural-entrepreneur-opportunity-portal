// Demo state for REOP: seeded data kept in this browser's localStorage, shared by every view.
import { useSyncExternalStore } from "react";
import {
  SEED_STATE,
  approveJob,
  rejectJob,
  setBusinessVerified,
  submitJob,
  type NewJobInput,
  type ReopState,
} from "./reop-data";

const STORAGE_KEY = "reop-demo-state-v1";

let cache: ReopState | null = null;
const listeners = new Set<() => void>();

function isState(value: unknown): value is ReopState {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  return Array.isArray(v["jobs"]) && Array.isArray(v["businesses"]);
}

function read(): ReopState {
  if (cache) return cache;
  let next = SEED_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed: unknown = JSON.parse(raw);
      if (isState(parsed)) next = parsed;
    }
  } catch {
    // Storage blocked or corrupt: fall back to the seed.
  }
  cache = next;
  return next;
}

function write(next: ReopState) {
  cache = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Storage blocked: the demo still works for this page view.
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key !== null && event.key !== STORAGE_KEY) return;
    cache = null;
    listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

const getServerSnapshot = () => SEED_STATE;

export function useReopState(): ReopState {
  return useSyncExternalStore(subscribe, read, getServerSnapshot);
}

function newId(): string {
  return `job-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export const reopActions = {
  submitJob(input: NewJobInput): string {
    const id = newId();
    write(submitJob(read(), input, id, new Date().toISOString()));
    return id;
  },
  approveJob(jobId: string) {
    write(approveJob(read(), jobId, new Date().toISOString()));
  },
  rejectJob(jobId: string, reason: string) {
    write(rejectJob(read(), jobId, reason, new Date().toISOString()));
  },
  setBusinessVerified(businessId: string, verified: boolean) {
    write(setBusinessVerified(read(), businessId, verified));
  },
  reset() {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    cache = SEED_STATE;
    listeners.forEach((listener) => listener());
  },
};

const noopSubscribe = () => () => {};

/** The site's own address, empty until the page is running in the browser. */
export function useOrigin(): string {
  return useSyncExternalStore(
    noopSubscribe,
    () => window.location.origin,
    () => "",
  );
}
