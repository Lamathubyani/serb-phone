import { createPhoneStore } from "./phoneStore";

/** Glitch in the Phone: puzzle rules and progress. Every answer comes from a clue shown earlier. */

export const SIGNAL_TARGET = 100.7;
export const SIGNAL_MIN = 87.5;
export const SIGNAL_MAX = 108;
export const CIPHER_TEXT = "WKH SURPSW";
export const CIPHER_KEY = 3;
export const WORD_TILES = ["PROMPT", "BEFORE", "THE", "INSIDE", "BEYOND", "PROMPTS"] as const;
export const PHRASE = ["BEYOND", "THE", "PROMPT"] as const;
export const LOCK_CODE = PHRASE.map((word) => word.length).join("");
/** The ✦ restore symbol on a 3×3 grid (row by row): a plus through the centre. */
export const SYMBOL = [1, 3, 4, 5, 7] as const;

export type Stage = 0 | 1 | 2 | 3 | 4 | 5;
export type ClueId = "first-word" | "key" | "decoded" | "phrase" | "symbol";
export interface GlitchState {
  stage: Stage;
  clues: ClueId[];
  hints: number;
  startedAt: number;
  finishedAt: number;
}
const INITIAL: GlitchState = { stage: 0, clues: [], hints: 0, startedAt: 0, finishedAt: 0 };
export const glitchGame = createPhoneStore<GlitchState>(INITIAL, "serb.glitch");

export const CLUE_TEXT: Record<ClueId, string> = {
  "first-word": "الجزء الأول من الجملة: BEYOND",
  key: "المفتاح = عدد حروف كلمة «سرب»",
  decoded: "الرسالة المفكوكة: THE PROMPT",
  phrase: "الجملة كاملة: BEYOND THE PROMPT",
  symbol: "رمز الاستعادة ✦",
};

export function startGame() {
  glitchGame.set({ ...INITIAL, stage: 1, startedAt: Date.now() });
}
export function restartGame() {
  glitchGame.set(INITIAL);
}
export function addClues(...ids: ClueId[]) {
  glitchGame.set((s) => ({ ...s, clues: [...new Set([...s.clues, ...ids])] }));
}
export function advance(to: Stage) {
  glitchGame.set((s) => ({ ...s, stage: to, finishedAt: to === 5 ? Date.now() : s.finishedAt }));
}
export function takeHint() {
  glitchGame.set((s) => ({ ...s, hints: s.hints + 1 }));
}

/** 0 when tuned exactly, 1 when as far as possible. */
export function signalDistance(freq: number) {
  return Math.min(1, Math.abs(freq - SIGNAL_TARGET) / 8);
}
export const isTuned = (freq: number) => Math.abs(freq - SIGNAL_TARGET) <= 0.3;

/** Shift each Latin letter back by `key` (undoes a Caesar shift forward). */
export function decode(text: string, key: number) {
  return text.replace(/[A-Z]/g, (c) => String.fromCharCode(((c.charCodeAt(0) - 65 - key + 26 * 4) % 26) + 65));
}

export type PhraseVerdict = "ok" | "first" | "plural" | "order" | "incomplete";
export function checkPhrase(words: string[]): PhraseVerdict {
  if (words.length < PHRASE.length) return "incomplete";
  if (words.every((w, i) => w === PHRASE[i])) return "ok";
  if (words[0] !== "BEYOND") return "first";
  if (words.includes("PROMPTS") || words.includes("BEFORE") || words.includes("INSIDE")) return "plural";
  return "order";
}

export function checkSymbol(cells: number[]) {
  const set = new Set(cells);
  const missing = SYMBOL.filter((c) => !set.has(c)).length;
  const extra = [...set].filter((c) => !(SYMBOL as readonly number[]).includes(c)).length;
  return { ok: missing === 0 && extra === 0, missing, extra };
}

/** Replace a share of characters with noise glyphs; share = distance (0 → clear text). */
const NOISE = "▓▒░█▚▞#%&*/\\<>";
export function scramble(text: string, amount: number, seed: number) {
  let n = seed;
  return Array.from(text)
    .map((ch) => {
      if (ch === "\n" || ch === " ") return ch;
      n = (n * 9301 + 49297) % 233280;
      return n / 233280 < amount ? (NOISE[n % NOISE.length] ?? "▓") : ch;
    })
    .join("");
}
