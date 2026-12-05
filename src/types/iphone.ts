export type AppId = "whatsapp" | "discord" | "notes" | "photos" | "files";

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
  discordChannelId?: string;
  whatsappChatId?: string;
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
  lockScreen?: {
    time?: string;
    date?: string;
    title?: string;
    subtitle?: string;
  };
  notifications?: BannerNotification[];
  whatsappChats?: WhatsAppChat[];
  discordServerName?: string;
  discordChannels?: DiscordChannel[];
  teamMembers?: Record<string, TeamMember>;
  notes?: NoteItem[];
  finalNote?: NoteItem | null;
  photos?: PhonePhotoItem[];
  files?: VirtualFileItem[];
}