import { useEffect, useSyncExternalStore } from "react";
import rawData from "@/data/lost-phone-data.json";
import type { ParsedWhatsAppChat } from "@/types/iphone";
import { currentRiyadhMessageTime } from "./messageTime";
import { startRingtone, stopRingtone } from "./ringtone";

function record(value: unknown): Record<string, unknown> {
  return typeof value === "object" && value !== null ? (value as Record<string, unknown>) : {};
}
function text(value: unknown): string {
  return typeof value === "string" ? value : "";
}
export function parseIncomingCall(raw: unknown) {
  const files = record(raw)["files"];
  const call = record(Array.isArray(files) ? record(files[0])["incomingCall"] : null);
  const message = record(call["thenMessage"]);
  if (!text(call["from"]) || !text(call["chat"])) return null;
  return {
    from: text(call["from"]),
    chat: text(call["chat"]),
    trigger: text(call["trigger"]),
    delaySeconds: typeof call["delaySeconds"] === "number" ? Math.max(0, call["delaySeconds"]) : 0,
    vibrate: call["vibrate"] === true,
    thenMessage: {
      from: text(message["from"]),
      text: text(message["text"]),
      t: text(message["t"]),
      chat: text(message["chat"]),
    },
  };
}
export const INCOMING_CALL = parseIncomingCall(rawData);
export interface CallEvent {
  callTime: string;
  messageTime: string;
}
type CallPhase = "idle" | "ringing" | "connecting" | "ended";
interface WhatsAppSession {
  hydrated: boolean;
  readChats: readonly string[];
  callPhase: CallPhase;
  callEvent: CallEvent | null;
  callBanner: boolean;
}
const emptySession: WhatsAppSession = {
  hydrated: false,
  readChats: [],
  callPhase: "idle",
  callEvent: null,
  callBanner: false,
};
let state = emptySession;
let callDone = false;
let callTime = "";
const listeners = new Set<() => void>();
const timers = new Set<ReturnType<typeof setTimeout>>();
let answerTimer: ReturnType<typeof setTimeout> | undefined;
let vibrationTimer: ReturnType<typeof setInterval> | undefined;
function vibrate(pattern: number | number[]) {
  if (typeof navigator === "undefined" || !("vibrate" in navigator) || typeof navigator.vibrate !== "function") return;
  try { navigator.vibrate(pattern); } catch { /* Unsupported device or denied user activation. */ }
}
function stopVibration() {
  stopRingtone();
  if (vibrationTimer === undefined) return;
  clearInterval(vibrationTimer);
  vibrationTimer = undefined;
  vibrate(0);
}
function update(patch: Partial<WhatsAppSession>) {
  state = { ...state, ...patch };
  listeners.forEach((listener) => listener());
}
function later(fn: () => void, ms: number) {
  const timer = setTimeout(() => {
    timers.delete(timer);
    fn();
  }, ms);
  timers.add(timer);
  return timer;
}
export function subscribeWhatsAppSession(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
export function getWhatsAppSession() {
  return state;
}
export function hydrateWhatsAppSession() {
  if (state.hydrated || typeof window === "undefined") return;
  let readChats: string[] = [];
  let callEvent: CallEvent | null = null;
  try {
    const stored: unknown = JSON.parse(sessionStorage.getItem("serb.readChats") ?? "[]");
    if (Array.isArray(stored))
      readChats = stored.filter((id): id is string => typeof id === "string");
  } catch {
    /* Memory-only session when storage is blocked. */
  }
  try {
    const stored = localStorage.getItem("serb.lamaCallDone");
    callDone = Boolean(stored);
    if (stored) {
      const event = record(JSON.parse(stored));
      if (typeof event["callTime"] === "string" && typeof event["messageTime"] === "string")
        callEvent = { callTime: event["callTime"], messageTime: event["messageTime"] };
    }
  } catch {
    /* Memory-only call when storage is blocked. */
  }
  update({ hydrated: true, readChats, callEvent });
}
export function useWhatsAppSession() {
  const session = useSyncExternalStore(
    subscribeWhatsAppSession,
    getWhatsAppSession,
    () => emptySession,
  );
  useEffect(hydrateWhatsAppSession, []);
  return session;
}
function saveReadChats() {
  try {
    sessionStorage.setItem("serb.readChats", JSON.stringify(state.readChats));
  } catch {
    /* Keep the in-memory session. */
  }
}
export function markChatRead(id: string) {
  hydrateWhatsAppSession();
  if (state.readChats.includes(id)) return;
  update({ readChats: [...state.readChats, id] });
  saveReadChats();
}
export function scheduleIncomingCall() {
  hydrateWhatsAppSession();
  if (!INCOMING_CALL || INCOMING_CALL.trigger !== "after-unlock" || callDone) return;
  callDone = true;
  try {
    localStorage.setItem("serb.lamaCallDone", "1");
  } catch {
    /* Once in memory. */
  }
  later(() => {
    callTime = currentRiyadhMessageTime();
    update({ callPhase: "ringing" });
    startRingtone();
    if (INCOMING_CALL.vibrate) {
      const pattern = [500, 300, 500, 300, 500, 1200];
      vibrate(pattern);
      vibrationTimer = setInterval(() => vibrate(pattern), 3300);
    }
    answerTimer = later(finishIncomingCall, 10000);
  }, INCOMING_CALL.delaySeconds * 1000);
}
export function finishIncomingCall() {
  if (state.callPhase === "idle") return;
  stopVibration();
  clearTimeout(answerTimer);
  const callEvent = { callTime, messageTime: currentRiyadhMessageTime() };
  const chat = INCOMING_CALL?.thenMessage.chat || INCOMING_CALL?.chat;
  update({
    callPhase: "idle",
    callEvent,
    callBanner: true,
    readChats: state.readChats.filter((id) => id !== chat),
  });
  saveReadChats();
  try {
    localStorage.setItem("serb.lamaCallDone", JSON.stringify(callEvent));
  } catch {
    /* Keep the call history in memory. */
  }
  later(dismissCallBanner, 4000);
}
export function acceptIncomingCall() {
  if (state.callPhase !== "ringing") return;
  stopVibration();
  clearTimeout(answerTimer);
  update({ callPhase: "connecting" });
  later(() => {
    update({ callPhase: "ended" });
    later(finishIncomingCall, 1000);
  }, 1500);
}
export function dismissCallBanner() {
  update({ callBanner: false });
}
export function withCallMessages(
  chat: ParsedWhatsAppChat,
  event = state.callEvent,
): ParsedWhatsAppChat {
  const call = INCOMING_CALL;
  if (!event || !call || chat.id !== (call.thenMessage.chat || call.chat)) return chat;
  const missed = {
    id: "lama-missed-call",
    from: "",
    text: "",
    t: event.callTime,
    pinned: false,
    system: true,
  };
  const message = {
    id: "lama-then-message",
    from: call.thenMessage.from,
    text: call.thenMessage.text,
    t: event.messageTime,
    pinned: false,
  };
  const days = chat.days.map((day) => ({ ...day, messages: [...day.messages] }));
  const lastDay = days[days.length - 1];
  if (lastDay?.label === "اليوم") lastDay.messages.push(missed, message);
  else days.push({ label: "اليوم", messages: [missed, message] });
  return { ...chat, days, previewText: message.text, lastTime: message.t };
}
export function resetWhatsAppSession() {
  stopVibration();
  timers.forEach((timer) => clearTimeout(timer));
  timers.clear();
  answerTimer = undefined;
  callDone = false;
  callTime = "";
  try {
    localStorage.removeItem("serb.lamaCallDone");
  } catch {
    /* No storage to reset. */
  }
  try {
    sessionStorage.removeItem("serb.readChats");
  } catch {
    /* No storage to reset. */
  }
  update({ ...emptySession, hydrated: typeof window !== "undefined" });
}
