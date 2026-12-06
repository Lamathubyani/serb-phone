import rawData from "@/data/lost-phone-data.json";
import type { AppId, BannerNotification } from "@/types/iphone";
import { resetWhatsAppSession } from "./whatsappSession";

export interface FileLink {
  server: string;
  channel: string;
}
export interface RevealLine {
  text: string;
  link: FileLink | null;
}
export interface FileNotice {
  app: AppId;
  text: string;
  from: string;
  chat: string;
  server: string;
  channel: string;
}
export interface LockedFile {
  name: string;
  passcode: string;
  hint: { text: string; chat: string };
  wrongAttempt1: string;
  openOnAttempt2: string;
  correct: string;
  lines: RevealLine[];
  afterOpen: {
    delaySeconds: number;
    onlyIfNotOpened: boolean;
    priority: AppId[];
    notifications: FileNotice[];
  };
}
const apps: readonly AppId[] = ["whatsapp", "discord", "notes", "photos", "files"];
function record(value: unknown): Record<string, unknown> {
  return typeof value === "object" && value !== null ? (value as Record<string, unknown>) : {};
}
function text(value: unknown): string {
  return typeof value === "string" ? value : "";
}
function app(value: unknown): value is AppId {
  return typeof value === "string" && apps.includes(value as AppId);
}
export function parseLockedFile(raw: unknown): LockedFile | null {
  const files = record(raw)["files"];
  if (!Array.isArray(files) || !files[0]) return null;
  const f = record(files[0]);
  const hint = record(f["hint"]);
  const after = record(f["afterOpen"]);
  const lines = record(f["reveal"])["lines"];
  const notices = after["notifications"];
  const priority = after["priority"];
  return {
    name: text(f["name"]),
    passcode: text(f["passcode"]),
    hint: { text: text(hint["text"]), chat: text(hint["chat"]) },
    wrongAttempt1: text(record(f["wrongAttempt1"])["text"]),
    openOnAttempt2: text(record(f["openOnAttempt2"])["text"]),
    correct: text(record(f["correct"])["text"]),
    lines: Array.isArray(lines)
      ? lines.map((item) => {
          const line = record(item);
          const link = record(line["link"]);
          return {
            text: text(line["text"]),
            link:
              link["app"] === "discord" &&
              typeof link["server"] === "string" &&
              typeof link["channel"] === "string"
                ? { server: link["server"], channel: link["channel"] }
                : null,
          };
        })
      : [],
    afterOpen: {
      delaySeconds:
        typeof after["delaySeconds"] === "number" ? Math.max(0, after["delaySeconds"]) : 0,
      onlyIfNotOpened: after["onlyIfNotOpened"] === true,
      priority: Array.isArray(priority) ? priority.filter(app) : [],
      notifications: Array.isArray(notices)
        ? notices.flatMap((item) => {
            const n = record(item);
            return app(n["app"])
              ? [
                  {
                    app: n["app"],
                    text: text(n["text"]),
                    from: text(n["from"]),
                    chat: text(n["chat"]),
                    server: text(n["server"]),
                    channel: text(n["channel"]),
                  },
                ]
              : [];
          })
        : [],
    },
  };
}
export const LOCKED_FILE = parseLockedFile(rawData);

// These helpers are called only from effects and event handlers, never during SSR.
const openedAppsMemory = new Set<AppId>();

export function isFileOpened(): boolean {
  try {
    return typeof window !== "undefined" && localStorage.getItem("serb.fileOpened") === "1";
  } catch {
    return false;
  }
}
export function getOpenedApps(): AppId[] {
  try {
    const value: unknown = JSON.parse(sessionStorage.getItem("serb.openedApps") ?? "[]");
    if (Array.isArray(value)) return Array.from(new Set([...openedAppsMemory, ...value.filter(app)]));
  } catch {
    /* Fall back to in-memory tracking. */
  }
  return Array.from(openedAppsMemory);
}
export function trackOpenedApp(id: AppId): void {
  openedAppsMemory.add(id);
  try {
    const value: unknown = JSON.parse(sessionStorage.getItem("serb.openedApps") ?? "[]");
    const stored = Array.isArray(value) ? value.filter(app) : [];
    sessionStorage.setItem("serb.openedApps", JSON.stringify([...new Set([...stored, id])]));
  } catch {
    /* Storage can be unavailable in private browsing. */
  }
}
let wrongAttempts = 0;
export function checkFileCode(code: string, file: LockedFile): "correct" | "wrong" | "second" {
  if (code === file.passcode) return "correct";
  try {
    wrongAttempts = Number(sessionStorage.getItem("serb.fileWrongAttempts") ?? "0") || 0;
  } catch {
    /* Fall back to memory. */
  }
  wrongAttempts += 1;
  try {
    sessionStorage.setItem("serb.fileWrongAttempts", String(wrongAttempts));
  } catch {
    /* Fall back to memory. */
  }
  return wrongAttempts >= 2 ? "second" : "wrong";
}
export function pickFileNotification(
  file: LockedFile,
  opened: readonly AppId[],
): FileNotice | null {
  const id = file.afterOpen.priority.find(
    (id) => !file.afterOpen.onlyIfNotOpened || !opened.includes(id),
  );
  return file.afterOpen.notifications.find((n) => n.app === id) ?? null;
}
let scheduled = false;
let notification: FileNotice | null = null;
let showTimer: ReturnType<typeof setTimeout> | undefined;
let hideTimer: ReturnType<typeof setTimeout> | undefined;
const listeners = new Set<() => void>();
function emit() {
  listeners.forEach((fn) => fn());
}
export function subscribeFileNotification(fn: () => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}
export function getFileNotification() {
  return notification;
}
export function dismissFileNotification() {
  notification = null;
  emit();
}
export function markFileOpened(file: LockedFile) {
  try {
    localStorage.setItem("serb.fileOpened", "1");
  } catch {
    /* Keep the flow usable without storage. */
  }
  if (scheduled) return;
  scheduled = true;
  showTimer = setTimeout(() => {
    notification = pickFileNotification(file, getOpenedApps());
    emit();
    if (notification) hideTimer = setTimeout(dismissFileNotification, 5000);
  }, file.afterOpen.delaySeconds * 1000);
}
export function resetFileExperience() {
  resetWhatsAppSession();
  try {
    localStorage.removeItem("serb.fileOpened");
  } catch {
    /* No localStorage to reset. */
  }
  try {
    sessionStorage.removeItem("serb.openedApps");
  } catch {
    /* No sessionStorage to reset. */
  }
  try {
    sessionStorage.removeItem("serb.fileWrongAttempts");
  } catch {
    /* No sessionStorage to reset. */
  }
  openedAppsMemory.clear();
  wrongAttempts = 0;
  scheduled = false;
  clearTimeout(showTimer);
  clearTimeout(hideTimer);
  dismissFileNotification();
}
export function asBanner(notice: FileNotice): BannerNotification {
  return {
    id: "file-after-open",
    appId: notice.app,
    appLabel: "",
    title: notice.from,
    body: notice.text,
    timeLabel: "",
    target: { appId: notice.app },
  };
}
