/**
 * Synthesised ringtone for the incoming call. iPhone Safari cannot vibrate, so sound
 * replaces the vibration there. Browsers only allow audio after a user gesture, so the
 * audio context is unlocked on the visitor's first tap (the unlock tap) and reused later.
 */
type AudioSessionNavigator = Navigator & { audioSession?: { type: string } };

let ctx: AudioContext | undefined;
let master: GainNode | undefined;
let loop: ReturnType<typeof setInterval> | undefined;

function ensureContext(): AudioContext | undefined {
  if (typeof window === "undefined") return undefined;
  const Ctor =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return undefined;
  if (!ctx) {
    try {
      const nav = navigator as AudioSessionNavigator;
      // iOS 17+: play even when the ringer switch is on silent, like a real call would vibrate.
      if (nav.audioSession) nav.audioSession.type = "playback";
    } catch {
      /* Older Safari. */
    }
    ctx = new Ctor();
    master = ctx.createGain();
    master.gain.value = 0.35;
    master.connect(ctx.destination);
  }
  return ctx;
}

function unlock() {
  const audio = ensureContext();
  if (!audio) return;
  if (audio.state === "suspended") void audio.resume();
  // A silent buffer started inside the gesture unlocks output on iOS.
  const buffer = audio.createBuffer(1, 1, 22050);
  const source = audio.createBufferSource();
  source.buffer = buffer;
  source.connect(audio.destination);
  source.start(0);
}

if (typeof window !== "undefined") {
  const once = () => {
    unlock();
    window.removeEventListener("touchend", once, true);
    window.removeEventListener("click", once, true);
    window.removeEventListener("keydown", once, true);
  };
  window.addEventListener("touchend", once, true);
  window.addEventListener("click", once, true);
  window.addEventListener("keydown", once, true);
}

function note(at: number, freq: number, length: number) {
  if (!ctx || !master) return;
  const osc = ctx.createOscillator();
  const env = ctx.createGain();
  osc.type = "sine";
  osc.frequency.value = freq;
  env.gain.setValueAtTime(0.0001, at);
  env.gain.exponentialRampToValueAtTime(1, at + 0.015);
  env.gain.exponentialRampToValueAtTime(0.0001, at + length);
  osc.connect(env);
  env.connect(master);
  osc.start(at);
  osc.stop(at + length + 0.02);
}

function phrase() {
  if (!ctx) return;
  const t = ctx.currentTime + 0.05;
  const notes = [880, 1174.66, 1318.51, 1174.66];
  notes.forEach((freq, i) => note(t + i * 0.16, freq, 0.28));
  notes.forEach((freq, i) => note(t + 0.9 + i * 0.16, freq, 0.28));
}

export function startRingtone() {
  const audio = ensureContext();
  if (!audio || loop !== undefined) return;
  if (audio.state === "suspended") void audio.resume();
  phrase();
  loop = setInterval(phrase, 3300);
}

export function stopRingtone() {
  if (loop === undefined) return;
  clearInterval(loop);
  loop = undefined;
  if (master && ctx) {
    const now = ctx.currentTime;
    master.gain.cancelScheduledValues(now);
    master.gain.setValueAtTime(master.gain.value, now);
    master.gain.linearRampToValueAtTime(0, now + 0.08);
    const restore = master;
    setTimeout(() => {
      restore.gain.value = 0.35;
    }, 200);
  }
}
