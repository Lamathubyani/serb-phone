import { createPhoneStore, uid } from "./phoneStore";

/** Shots taken with the Camera app. Kept in memory only: data URLs are too large for storage. */
export interface CapturedPhoto {
  id: string;
  url: string;
  takenAt: number;
  kind: "photo" | "video";
}

export const cameraRoll = createPhoneStore<{ shots: CapturedPhoto[] }>({ shots: [] });
export const useCameraRoll = () => cameraRoll.use().shots;

export function addCapture(url: string, kind: CapturedPhoto["kind"] = "photo") {
  const shot = { id: uid("shot"), url, takenAt: Date.now(), kind };
  cameraRoll.set((state) => ({ shots: [...state.shots, shot] }));
  return shot;
}

export function removeCapture(id: string) {
  cameraRoll.set((state) => ({ shots: state.shots.filter((shot) => shot.id !== id) }));
}
