import rawData from "./lost-phone-data.json";
import faisalPatentAsset from "@/assets/faisal-patent-post.webp.asset.json";
import faisalPrizeAsset from "@/assets/faisal-tuwaiqthon-prize.webp.asset.json";
import saudLatencyAsset from "@/assets/saud-latency-talk.webp.asset.json";
import eveningMeeting1 from "@/assets/photos/evening-first-meeting-1.webp";
import eveningMeeting2 from "@/assets/photos/evening-first-meeting-2.webp";
import worldFoodDay from "@/assets/photos/world-food-day.webp";
import muathSession from "@/assets/photos/muath-community-session.webp";
import stratumGraph from "@/assets/photos/stratum-graph-view.webp";
import type {
  AppId,
  CoreAppId,
  DiscordChannel,
  LockNotificationItem,
  LostPhoneData,
  NoteItem,
  ParsedHomeData,
  ParsedLockData,
  ParsedLostPhoneData,
  ParsedNoteItem,
  ParsedPhotoItem,
  ParsedWhatsAppChat,
  ParsedWhatsAppData,
  PhonePhotoItem,
  TeamMember,
  VirtualFileItem,
  WhatsAppDay,
  WhatsAppDayMessage,
  WhatsAppMember,
} from "@/types/iphone";

export const PHOTO_ASSET_MAP: Record<string, readonly string[]> = {
  PHOTO_1: [eveningMeeting1, eveningMeeting2],
  PHOTO_2: [faisalPrizeAsset.url, faisalPatentAsset.url],
  PHOTO_3: [saudLatencyAsset.url],
  PHOTO_4: [stratumGraph],
  PHOTO_5: [worldFoodDay],
  PHOTO_6: [muathSession],
};

const VALID_APP_IDS: readonly CoreAppId[] = ["whatsapp", "discord", "notes", "photos", "files"];
const RESERVED_WA_KEYS = new Set([
  "status",
  "order",
  "pinned",
  "chats",
  "src",
  "approx",
  "composed",
]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readExactString(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function readTextField(value: unknown): string {
  if (typeof value === "string") return value;
  if (isRecord(value) && typeof value["text"] === "string") return value["text"];
  return "";
}

function normalizeAppId(value: unknown): CoreAppId | null {
  if (typeof value !== "string") return null;
  const lower = value.toLowerCase();
  return (VALID_APP_IDS as readonly string[]).includes(lower) ? (lower as CoreAppId) : null;
}

function parseBadgeApps(badge: unknown): AppId[] {
  if (!badge) return [];
  if (badge === true || (typeof badge === "number" && badge > 0)) return ["files"];
  if (typeof badge === "string") {
    const matched = normalizeAppId(badge);
    return matched ? [matched] : badge.length > 0 ? ["files"] : [];
  }
  if (Array.isArray(badge)) {
    const apps = badge.map(normalizeAppId).filter((id): id is CoreAppId => id !== null);
    return Array.from(new Set(apps));
  }
  if (isRecord(badge)) {
    const result: AppId[] = [];
    const directTarget = normalizeAppId(badge["app"] ?? badge["id"] ?? badge["target"]);
    if (directTarget) result.push(directTarget);
    for (const appId of VALID_APP_IDS) {
      const val = badge[appId];
      if (
        val === true ||
        (typeof val === "number" && val > 0) ||
        (typeof val === "string" && val.length > 0)
      ) {
        result.push(appId);
      }
    }
    if (
      result.length === 0 &&
      (badge["dot"] === true || badge["show"] === true || badge["active"] === true)
    ) {
      result.push("files");
    }
    return Array.from(new Set(result));
  }
  return [];
}

function parseMessages(
  rawMessages: unknown,
  chatId: string,
  dayIndex: number,
): WhatsAppDayMessage[] {
  if (!Array.isArray(rawMessages)) return [];
  const result: WhatsAppDayMessage[] = [];
  rawMessages.forEach((item, msgIndex) => {
    if (!isRecord(item)) return;
    const rawId = readExactString(item["id"]);
    result.push({
      id: rawId.length > 0 ? rawId : `${chatId}-d${dayIndex}-m${msgIndex}`,
      from: readExactString(item["from"]),
      text: readExactString(item["text"]),
      t: readExactString(item["t"]),
      pinned: item["pinned"] === true,
      image: item["type"] === "image" || typeof item["image"] === "string" || typeof item["file"] === "string",
    });
  });
  return result;
}

function parseMembers(rawMembers: unknown): WhatsAppMember[] {
  if (!Array.isArray(rawMembers)) return [];
  const result: WhatsAppMember[] = [];
  for (const item of rawMembers) {
    if (typeof item === "string") {
      result.push({ name: item, role: "" });
    } else if (isRecord(item)) {
      result.push({
        name: readExactString(item["name"]),
        role: readExactString(item["role"]),
      });
    }
  }
  return result;
}

export function parseLostPhoneData(raw: unknown): ParsedLostPhoneData {
  const root = isRecord(raw) ? raw : {};

  // Lock screen
  const rawLock = isRecord(root["lock"]) ? root["lock"] : undefined;
  const rawNotifs = Array.isArray(rawLock?.["notifications"]) ? rawLock["notifications"] : [];
  const notifications: LockNotificationItem[] = [];
  for (const item of rawNotifs) {
    if (!isRecord(item)) continue;
    notifications.push({
      app: item["app"] === "battery" || item["app"] === "calendar" ? item["app"] : "whatsapp",
      from: readExactString(item["from"]),
      text: readExactString(item["text"]),
      t: readExactString(item["t"]),
      chat: readExactString(item["chat"]),
    });
  }

  const lock: ParsedLockData = {
    owner: readExactString(rawLock?.["owner"]),
    title: readTextField(rawLock?.["title"]),
    sublineText: readTextField(rawLock?.["subline"]),
    wallpaperText: readTextField(rawLock?.["wallpaper"]),
    notifications,
    ...(rawLock?.["stackSameChat"] === true ? { stackSameChat: true } : {}),
  };

  // Home screen + files[0].widget.text
  const rawHome = isRecord(root["home"]) ? root["home"] : undefined;
  const rawActiveApps = Array.isArray(rawHome?.["activeApps"]) ? rawHome["activeApps"] : [];
  const activeApps: AppId[] = [];
  for (const entry of rawActiveApps) {
    const appId = normalizeAppId(entry);
    if (appId && !activeApps.includes(appId)) activeApps.push(appId);
  }

  const rawFiles = Array.isArray(root["files"]) ? root["files"] : [];
  const firstFile = rawFiles[0];
  const filesWidgetText = isRecord(firstFile) ? readTextField(firstFile["widget"]) : "";

  const home: ParsedHomeData = {
    activeApps,
    badgeApps: parseBadgeApps(rawHome?.["badge"]),
    filesWidgetText,
  };

  // WhatsApp
  const rawWa = isRecord(root["whatsapp"]) ? root["whatsapp"] : undefined;
  const statusText = readTextField(rawWa?.["status"]);
  const waPinned = rawWa?.["pinned"];
  const chatMap = new Map<string, Record<string, unknown>>();

  const rawChats = rawWa?.["chats"] ?? root["chats"];
  if (Array.isArray(rawChats)) {
    for (const entry of rawChats) {
      if (!isRecord(entry)) continue;
      const id = readExactString(entry["id"]);
      if (id.length > 0) chatMap.set(id, entry);
    }
  } else if (isRecord(rawChats)) {
    for (const [key, val] of Object.entries(rawChats)) {
      if (isRecord(val)) chatMap.set(key, val);
    }
  }

  const rawOrder = Array.isArray(rawWa?.["order"])
    ? rawWa["order"].filter((item): item is string => typeof item === "string")
    : null;

  if (rawOrder && rawWa) {
    for (const id of rawOrder) {
      if (!chatMap.has(id) && !RESERVED_WA_KEYS.has(id)) {
        const direct = rawWa[id];
        if (isRecord(direct)) chatMap.set(id, direct);
      }
    }
  }

  const orderedIds = rawOrder
    ? rawOrder.filter((id) => chatMap.has(id))
    : Array.from(chatMap.keys());

  const chats: ParsedWhatsAppChat[] = [];
  for (const id of orderedIds) {
    const entry = chatMap.get(id);
    if (!entry) continue;

    const members = parseMembers(entry["members"]);
    const isGroup =
      entry["type"] !== "private" &&
      (entry["group"] === true ||
        entry["isGroup"] === true ||
        entry["type"] === "group" ||
        members.length > 0);

    const days: WhatsAppDay[] = [];
    if (Array.isArray(entry["days"])) {
      entry["days"].forEach((rawDay, dayIndex) => {
        if (!isRecord(rawDay)) return;
        days.push({
          label: readExactString(rawDay["label"]),
          messages: parseMessages(rawDay["messages"], id, dayIndex),
        });
      });
    } else if (Array.isArray(entry["messages"])) {
      days.push({
        label: "",
        messages: parseMessages(entry["messages"], id, 0),
      });
    }

    let lastMsg: WhatsAppDayMessage | undefined;
    for (let i = days.length - 1; i >= 0; i -= 1) {
      const day = days[i];
      if (day && day.messages.length > 0) {
        lastMsg = day.messages[day.messages.length - 1];
        break;
      }
    }

    const isPinned =
      entry["pinned"] === true ||
      waPinned === id ||
      (Array.isArray(waPinned) && waPinned.includes(id));

    const name = readExactString(entry["name"]) || readExactString(entry["title"]);
    const explicitLastTime = readExactString(entry["t"]) || readExactString(entry["lastTime"]);
    const explicitPreview = readExactString(entry["preview"]);
    const unread = typeof entry["unread"] === "number" && entry["unread"] > 0 ? entry["unread"] : 0;

    chats.push({
      id,
      name,
      isGroup,
      pinned: isPinned,
      unread,
      lastTime: explicitLastTime.length > 0 ? explicitLastTime : (lastMsg?.t ?? ""),
      previewText: explicitPreview.length > 0 ? explicitPreview : (lastMsg?.text ?? ""),
      members,
      days,
    });
  }

  const whatsapp: ParsedWhatsAppData = {
    statusText,
    order: orderedIds,
    chats,
  };
  for (const notification of notifications) {
    const sourceChat = chatMap.get(notification.chat);
    const parsedChat = chats.find((chat) => chat.id === notification.chat);
    notification.group =
      sourceChat?.["type"] === "private" ? false : (parsedChat?.isGroup ?? false);
  }

  // Photos (map "file" field PHOTO_1..PHOTO_4; skip missing; ignore caption_for_designers & metadata)
  const rawPhotos = Array.isArray(root["photos"]) ? root["photos"] : [];
  const photos: ParsedPhotoItem[] = [];
  rawPhotos.forEach((entry, sourceIndex) => {
    if (!isRecord(entry)) return;
    const file = readExactString(entry["file"]);
    const urls = PHOTO_ASSET_MAP[file];
    if (!urls || urls.length === 0) return;
    const explicitId = readExactString(entry["id"]);
    const baseId = explicitId.length > 0 ? explicitId : `${file}-${sourceIndex}`;
    urls.forEach((url, subIndex) => {
      photos.push({
        id: urls.length > 1 ? `${baseId}-${subIndex}` : baseId,
        file,
        url,
        sourceIndex,
      });
    });
  });

  // Notes (exact title + body byte-for-byte; ignore src & internal fields)
  const rawNotes = Array.isArray(root["notes"]) ? root["notes"] : [];
  const notes: ParsedNoteItem[] = [];
  rawNotes.forEach((entry, index) => {
    if (!isRecord(entry)) return;
    const explicitId = readExactString(entry["id"]);
    notes.push({
      id: explicitId.length > 0 ? explicitId : `note-${index}`,
      title: readExactString(entry["title"]),
      body: readExactString(entry["body"]),
    });
  });

  return { lock, home, whatsapp, photos, notes };
}

const data = rawData as unknown as LostPhoneData;

export const PARSED_DATA: ParsedLostPhoneData = parseLostPhoneData(rawData);
export const LOCK_DATA: ParsedLockData = PARSED_DATA.lock;
export const LOCK_OWNER: string = LOCK_DATA.owner;
export const HOME_DATA: ParsedHomeData = PARSED_DATA.home;
export const WHATSAPP_DATA: ParsedWhatsAppData = PARSED_DATA.whatsapp;
export const PHOTOS_DATA: ParsedPhotoItem[] = PARSED_DATA.photos;
export const NOTES_DATA: ParsedNoteItem[] = PARSED_DATA.notes;

export const DISCORD_SERVER_NAME: string = data.discordServerName ?? "سرب";
export const DISCORD_CHANNELS: DiscordChannel[] = data.discordChannels ?? [];
export const TEAM_MEMBERS: Record<string, TeamMember> = data.teamMembers ?? {};
export const TEAM_LIST: TeamMember[] = Object.values(TEAM_MEMBERS);
export const INITIAL_NOTES: NoteItem[] = data.notes ?? [];
export const FINAL_NOTE: NoteItem | null = data.finalNote ?? null;
export const PHOTOS: PhonePhotoItem[] = data.photos ?? [];
export const FILES: VirtualFileItem[] = Array.isArray(data.files)
  ? (data.files as unknown as VirtualFileItem[]).filter(
      (item) => typeof item?.id === "string" && typeof item?.name === "string",
    )
  : [];

export const HOME_APPS: AppId[] = HOME_DATA.activeApps;
export const DOCK_APPS: AppId[] = (["whatsapp", "discord", "notes", "photos"] as const).filter(
  (appId) => HOME_DATA.activeApps.includes(appId),
);

export const APP_META: Record<AppId, { label: string }> = {
  whatsapp: { label: "WhatsApp" },
  discord: { label: "Discord" },
  notes: { label: "الملاحظات" },
  photos: { label: "الصور" },
  files: { label: "الملفات" },
  settings: { label: "الإعدادات" },
  clock: { label: "الساعة" },
  calendar: { label: "التقويم" },
  weather: { label: "الطقس" },
  maps: { label: "الخرائط" },
  calculator: { label: "الحاسبة" },
  camera: { label: "الكاميرا" },
  mail: { label: "البريد" },
  store: { label: "App Store" },
  phone: { label: "الهاتف" },
  safari: { label: "Safari" },
  messages: { label: "الرسائل" },
  music: { label: "الموسيقى" },
  search: { label: "بحث" },
  glitch: { label: "Glitch" },
};
