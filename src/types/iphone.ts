export type AppId =
  | "discord"
  | "whatsapp"
  | "photos"
  | "camera"
  | "notes"
  | "calendar"
  | "reminders"
  | "clock"
  | "music"
  | "files"
  | "settings"
  | "weather"
  | "maps"
  | "mail";

export type TeamMemberId = "saud" | "lama" | "lamia" | "fadwa" | "muath" | "fasil";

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
  category: "المجتمع" | "الفريق" | "المختبر";
  topic: string;
  unread?: number;
  messages: DiscordMessage[];
}

export interface WhatsAppMessage {
  id: string;
  sender: "saud" | "other";
  senderName?: string;
  senderColor?: string;
  text?: string;
  voiceDuration?: string;
  timestamp: string;
  read?: boolean;
}

export interface WhatsAppChat {
  id: string;
  name: string;
  subtitle: string;
  isGroup?: boolean;
  pinned?: boolean;
  unread: number;
  lastTime: string;
  avatarText: string;
  avatarTone: string;
  messages: WhatsAppMessage[];
}

export type NoteFolder = "سرب" | "دفعة 8" | "أفكار" | "شخصي" | "مقفلة";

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

export interface CalendarEventItem {
  id: string;
  day: number;
  monthLabel: string;
  title: string;
  time: string;
  location: string;
  tone: "violet" | "cyan" | "coral" | "green" | "amber";
  notes: string;
}

export interface ReminderItem {
  id: string;
  title: string;
  due: string;
  list: "سرب" | "اليوم";
  priority?: "high" | "normal";
  done: boolean;
}

export interface PhoneLaunchTarget {
  appId: AppId;
  discordChannelId?: string;
  whatsappChatId?: string;
  openPhotoManager?: boolean;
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