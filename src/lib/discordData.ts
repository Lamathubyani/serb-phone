import rawData from "@/data/lost-phone-data.json";

export interface DiscordCopyInvite {
  label: string;
  url: string;
}

export interface DiscordHistoryMessage {
  from: string;
  t: string;
  text: string;
}

export interface ParsedDiscordChannel {
  id: string;
  name: string;
  badge: string;
  topicText: string;
  pinnedText: string;
  lockGated: boolean;
  lockedText: string;
  unlockedMessages: string[];
  copyInvite: DiscordCopyInvite | null;
  category: string;
  kind: string;
  locked: boolean;
  unread: boolean;
  /** Earlier community discussion shown above the composer (never the gated announce feed). */
  history: DiscordHistoryMessage[];
}

export interface ParsedDiscordServer {
  id: string;
  name: string;
  inviteDisabled: boolean;
  channels: ParsedDiscordChannel[];
  categories: string[];
}

export interface ParsedDiscordData {
  owner: string;
  servers: ParsedDiscordServer[];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readString(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function readText(value: unknown): string {
  if (typeof value === "string") return value;
  if (isRecord(value) && typeof value["text"] === "string") return value["text"];
  return "";
}

export function parseDiscordData(raw: unknown): ParsedDiscordData {
  const root = isRecord(raw) ? raw : {};
  const owner = isRecord(root["lock"]) ? readString(root["lock"]["owner"]) : "";
  const discord = isRecord(root["discord"]) ? root["discord"] : {};
  const rawServers = Array.isArray(discord["servers"]) ? discord["servers"] : [];

  const servers: ParsedDiscordServer[] = [];
  for (const s of rawServers) {
    if (!isRecord(s)) continue;
    const id = readString(s["id"]);
    const name = readString(s["name"]);
    if (!id) continue;
    const inviteDisabled = s["invite"] === null;
    const rawChannels = Array.isArray(s["channels"]) ? s["channels"] : [];
    const channels: ParsedDiscordChannel[] = [];

    for (const c of rawChannels) {
      if (!isRecord(c)) continue;
      const chId = readString(c["id"]);
      if (!chId) continue;
      const unlocked = isRecord(c["unlocked"]) ? c["unlocked"] : null;
      const rawMessages = unlocked && Array.isArray(unlocked["messages"]) ? unlocked["messages"] : [];
      const unlockedMessages: string[] = [];
      for (const m of rawMessages) {
        const msgText = readText(m);
        if (msgText.length > 0) unlockedMessages.push(msgText);
      }

      let copyInvite: DiscordCopyInvite | null = null;
      if (!inviteDisabled && unlocked && isRecord(unlocked["copyInvite"])) {
        const label = readString(unlocked["copyInvite"]["label"]);
        const url = readString(unlocked["copyInvite"]["url"]);
        if (label && url) copyInvite = { label, url };
      }

      channels.push({
        id: chId,
        name: readString(c["name"]),
        badge: readString(c["badge"]),
        topicText: readText(c["topic"]),
        pinnedText: readText(c["pinned"]),
        lockGated:
          typeof c["lockedUntil"] === "string" ||
          isRecord(c["lockedText"]) ||
          unlocked !== null,
        lockedText: readText(c["lockedText"]),
        unlockedMessages,
        copyInvite,
        category: readString(c["category"]),
        kind: readString(c["kind"]) || "text",
        locked: c["locked"] === true,
        unread: c["unread"] === true,
        history: (Array.isArray(c["messages"]) ? c["messages"] : []).flatMap((m) =>
          isRecord(m) && readString(m["text"])
            ? [{ from: readString(m["from"]), t: readString(m["t"]), text: readString(m["text"]) }]
            : [],
        ),
      });
    }

    const categories = Array.isArray(s["categories"])
      ? s["categories"].filter((value): value is string => typeof value === "string") : [];
    servers.push({ id, name, inviteDisabled, channels, categories });
  }

  return { owner, servers };
}

export const DISCORD_DATA: ParsedDiscordData = parseDiscordData(rawData);

export async function copyTextToClipboard(value: string): Promise<boolean> {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(value);
      return true;
    } catch {
      // Fallback to textarea + execCommand below.
    }
  }
  if (typeof document === "undefined") return false;
  const textarea = document.createElement("textarea");
  textarea.value = value;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();
  textarea.setSelectionRange(0, value.length);
  let copied = false;
  try {
    copied = document.execCommand("copy");
  } catch {
    copied = false;
  }
  document.body.removeChild(textarea);
  return copied;
}