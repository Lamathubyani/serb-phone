import { createPhoneStore } from "./phoneStore";

/** Preferences a visitor can change in the Settings app; each one changes the phone for real. */
export interface PhoneSettings {
  airplane: boolean;
  wifi: boolean;
  wifiNetwork: string;
  bluetooth: boolean;
  lowPower: boolean;
  dnd: boolean;
  reduceMotion: boolean;
  haptics: boolean;
  keyboardClicks: boolean;
  brightness: number;
  showPreviews: boolean;
}

export const DEFAULT_SETTINGS: PhoneSettings = {
  airplane: false,
  wifi: true,
  wifiNetwork: "Tuwaiq Academy",
  bluetooth: true,
  lowPower: false,
  dnd: false,
  reduceMotion: false,
  haptics: true,
  keyboardClicks: true,
  brightness: 100,
  showPreviews: true,
};

export const phoneSettings = createPhoneStore<PhoneSettings>(DEFAULT_SETTINGS, "serb.settings");
export const usePhoneSettings = () => phoneSettings.use();

/** Light haptic tick, honouring Settings › Sounds & Haptics. Android only; iOS ignores vibrate. */
export function haptic(ms = 8) {
  if (!phoneSettings.get().haptics) return;
  try {
    navigator.vibrate?.(ms);
  } catch {
    /* Unsupported. */
  }
}

export function prefersReducedMotion() {
  if (phoneSettings.get().reduceMotion) return true;
  return typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
}
