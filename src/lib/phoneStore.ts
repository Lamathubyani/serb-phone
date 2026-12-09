import { useSyncExternalStore } from "react";

/**
 * Tiny browser-safe external store shared by the simulated apps.
 * State survives app close/reopen (module scope) and, when a key is given,
 * a page reload within the tab (sessionStorage). Storage failures fall back to memory.
 */
export interface PhoneStore<T extends object> {
  get: () => T;
  set: (patch: Partial<T> | ((state: T) => T)) => void;
  reset: () => void;
  subscribe: (listener: () => void) => () => void;
  use: () => T;
}

export function createPhoneStore<T extends object>(initial: T, key?: string): PhoneStore<T> {
  let state = initial;
  let loaded = !key;
  const listeners = new Set<() => void>();
  const load = () => {
    if (loaded) return;
    loaded = true;
    if (typeof window === "undefined" || !key) return;
    try {
      const raw = window.sessionStorage.getItem(key);
      if (raw) state = { ...initial, ...(JSON.parse(raw) as Partial<T>) };
    } catch {
      /* Private mode or malformed value: keep defaults. */
    }
  };
  const persist = () => {
    if (!key || typeof window === "undefined") return;
    try {
      window.sessionStorage.setItem(key, JSON.stringify(state));
    } catch {
      /* Storage unavailable: memory only. */
    }
  };
  const get = () => {
    load();
    return state;
  };
  const set: PhoneStore<T>["set"] = (patch) => {
    load();
    state = typeof patch === "function" ? patch(state) : { ...state, ...patch };
    persist();
    listeners.forEach((listener) => listener());
  };
  const subscribe = (listener: () => void) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  };
  return {
    get,
    set,
    subscribe,
    reset: () => {
      state = initial;
      persist();
      listeners.forEach((listener) => listener());
    },
    use: () => useSyncExternalStore(subscribe, get, () => initial),
  };
}

let idCounter = 0;
export const uid = (prefix: string) => `${prefix}-${Date.now().toString(36)}-${(idCounter += 1)}`;
