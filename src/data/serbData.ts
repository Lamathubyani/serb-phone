import rawData from "./lost-phone-data.json";
import type {
  AppId,
  BannerNotification,
  DiscordChannel,
  LostPhoneData,
  NoteItem,
  PhonePhotoItem,
  TeamMember,
  VirtualFileItem,
  WhatsAppChat,
} from "@/types/iphone";

const data = rawData as LostPhoneData;

export const LOCK_SCREEN_TIME: string = data.lockScreen?.time ?? "";
export const LOCK_SCREEN_DATE: string = data.lockScreen?.date ?? "";
export const LOCK_SCREEN_TITLE: string = data.lockScreen?.title ?? "";
export const LOCK_SCREEN_SUBTITLE: string = data.lockScreen?.subtitle ?? "";

export const LOCK_SCREEN_NOTIFICATIONS: BannerNotification[] = data.notifications ?? [];
export const WHATSAPP_CHATS: WhatsAppChat[] = data.whatsappChats ?? [];
export const DISCORD_SERVER_NAME: string = data.discordServerName ?? "سرب";
export const DISCORD_CHANNELS: DiscordChannel[] = data.discordChannels ?? [];
export const TEAM_MEMBERS: Record<string, TeamMember> = data.teamMembers ?? {};
export const TEAM_LIST: TeamMember[] = Object.values(TEAM_MEMBERS);
export const INITIAL_NOTES: NoteItem[] = data.notes ?? [];
export const FINAL_NOTE: NoteItem | null = data.finalNote ?? null;
export const PHOTOS: PhonePhotoItem[] = data.photos ?? [];
export const FILES: VirtualFileItem[] = data.files ?? [];

export const HOME_APPS: AppId[] = ["whatsapp", "discord", "notes", "photos", "files"];
export const DOCK_APPS: AppId[] = ["whatsapp", "discord", "notes", "photos"];

export const APP_META: Record<AppId, { label: string }> = {
  whatsapp: { label: "WhatsApp" },
  discord: { label: "Discord" },
  notes: { label: "الملاحظات" },
  photos: { label: "الصور" },
  files: { label: "الملفات" },
};