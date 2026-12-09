/** The five story apps parsed from lost-phone-data.json. */
export type CoreAppId = "whatsapp" | "discord" | "notes" | "photos" | "files";
/** Built-in iPhone apps on the home grid, dock and Spotlight. */
export type SystemAppId =
  | "settings"
  | "clock"
  | "calendar"
  | "weather"
  | "maps"
  | "calculator"
  | "camera"
  | "mail"
  | "store"
  | "phone"
  | "safari"
  | "messages"
  | "music"
  | "search"
  | "glitch";
export type AppId = CoreAppId | SystemAppId;

export type TeamMemberId = string;

export interface TeamMember {
  id: TeamMemberId;
  name: string;
  handle: string;
  roleTitle: string;
  roleBadge: string;
  status: "online" | "idle" | "dnd";
  customStatus: string;
  avatarBg: string;
  initials: string;
}

export interface DiscordReaction {
  emoji: string;
  count: number;
  reacted?: boolean;
}

export interface DiscordMessage {
  id: string;
  authorId: TeamMemberId;
  content: string;
  timestamp: string;
  replyTo?: {
    authorName: string;
    preview: string;
  };
  reactions?: DiscordReaction[];
}

export interface DiscordChannel {
  id: string;
  name: string;
  category: string;
  topic: string;
  unread?: number;
  messages: DiscordMessage[];
}

export interface LockNotificationItem {
  app?: "whatsapp" | "battery" | "calendar";
  group?: boolean;
  from: string;
  text: string;
  t: string;
  chat: string;
}

export interface ParsedLockData {
  stackSameChat?: boolean;
  owner: string;
  title: string;
  sublineText: string;
  wallpaperText: string;
  notifications: LockNotificationItem[];
}

export interface ParsedHomeData {
  activeApps: AppId[];
  badgeApps: AppId[];
  filesWidgetText: string;
}

export interface WhatsAppMember {
  name: string;
  role: string;
}

export interface WhatsAppDayMessage {
  id: string;
  from: string;
  text: string;
  t: string;
  pinned: boolean;
  system?: boolean;
  image?: boolean;
}

export interface WhatsAppDay {
  label: string;
  messages: WhatsAppDayMessage[];
}

export interface ParsedWhatsAppChat {
  id: string;
  name: string;
  isGroup: boolean;
  pinned: boolean;
  unread: number;
  lastTime: string;
  previewText: string;
  members: WhatsAppMember[];
  days: WhatsAppDay[];
}

export interface ParsedWhatsAppData {
  statusText: string;
  order: string[];
  chats: ParsedWhatsAppChat[];
}

export interface ParsedPhotoItem {
  id: string;
  file: string;
  url: string;
  sourceIndex: number;
}

export interface ParsedNoteItem {
  id: string;
  title: string;
  body: string;
}

export interface ParsedLostPhoneData {
  lock: ParsedLockData;
  home: ParsedHomeData;
  whatsapp: ParsedWhatsAppData;
  photos: ParsedPhotoItem[];
  notes: ParsedNoteItem[];
}

export type NoteFolder = string;

export interface NoteItem {
  id: string;
  title: string;
  dateLabel: string;
  folder: NoteFolder;
  locked?: boolean;
  passcodeHint?: string;
  preview: string;
  paragraphs?: string[];
  checklist?: Array<{ id: string; text: string; done: boolean }>;
  quote?: string;
}

export interface PhonePhotoItem {
  id: string;
  url: string;
  title: string;
  caption?: string;
  location?: string;
  dateLabel?: string;
  taken_at?: string;
  width?: number;
  height?: number;
  is_cover?: boolean;
}

export interface VirtualFileItem {
  id: string;
  name: string;
  folder: string;
  size: string;
  kind?: "doc" | "image";
  previewUrl?: string;
  summary?: string;
}

export interface PhoneLaunchTarget {
  appId: AppId;
  discordServerId?: string;
  discordChannelId?: string;
  whatsappChatId?: string;
  whatsappPinned?: boolean;
  photoIndex?: number;
  noteTitle?: string;
  filesOpenLocked?: boolean;
  /** Item a system app should open on launch (mail id, event date, settings page…). */
  focus?: string;
}

export interface BannerNotification {
  id: string;
  appId: AppId;
  appLabel: string;
  title: string;
  body: string;
  timeLabel: string;
  target: PhoneLaunchTarget;
}

export interface LostPhoneData {
  lock?: Record<string, unknown>;
  home?: Record<string, unknown>;
  whatsapp?: Record<string, unknown>;
  discordServerName?: string;
  discordChannels?: DiscordChannel[];
  teamMembers?: Record<string, TeamMember>;
  notes?: NoteItem[];
  finalNote?: NoteItem | null;
  photos?: PhonePhotoItem[];
  files?: Array<Record<string, unknown>>;
}
