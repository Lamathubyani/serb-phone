import { useEffect, useId, useRef, useState } from "react";
import {
  Camera,
  CheckCheck,
  ChevronRight,
  CircleDot,
  Heart,
  MessageCircle,
  Phone,
  PhoneMissed,
  Pin,
  Plus,
  Search,
  Settings,
  User,
  Users,
  Video,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { LOCK_OWNER, WHATSAPP_DATA } from "@/data/serbData";
import { sortWhatsAppChats } from "@/lib/whatsappOrder";
import { arabicDigits, formatMessageTime, formatMessageTime24 } from "@/lib/messageTime";
import { LOCKED_FILE } from "@/lib/fileExperience";
import { unreadCount } from "@/lib/unread";
import {
  INCOMING_CALL,
  markChatRead,
  useWhatsAppSession,
  withCallMessages,
} from "@/lib/whatsappSession";
import type { ParsedWhatsAppChat, ParsedWhatsAppData, PhoneLaunchTarget } from "@/types/iphone";
import { WhatsAppMembersView } from "./WhatsAppMembersView";
import {
  AttachSheet,
  CommunitiesTab,
  NewChatSheet,
  UpdatesTab,
  WhatsAppComposer,
  sendWhatsAppMessage,
  whatsappDrafts,
  withSentMessages,
} from "./WhatsAppExtras";
import { CallScreen } from "./system/PhoneApp";

interface WhatsAppAppProps {
  initialChatId?: string | undefined;
  initialPinned?: boolean;
  data?: ParsedWhatsAppData;
  owner?: string;
  onOpenApp?: ((target: PhoneLaunchTarget) => void) | undefined;
}
const SENDER_TONES = [
  "text-serb-cyan",
  "text-ios-amber",
  "text-serb-coral",
  "text-ios-green",
  "text-serb-violet",
] as const;
function senderToneClass(name: string) {
  let hash = 0;
  for (const char of name) hash = (hash * 31 + char.charCodeAt(0)) % SENDER_TONES.length;
  return SENDER_TONES[Math.abs(hash)] ?? "text-serb-cyan";
}
const AVATAR_SIZE = { xs: "h-7 w-7", md: "h-9 w-9", lg: "h-[52px] w-[52px]" } as const;
const GLYPH_SIZE = { xs: "h-4 w-4", md: "h-5 w-5", lg: "h-7 w-7" } as const;
function avatarTone(name: string) {
  let hash = 0;
  for (const char of name) hash = (hash * 17 + char.charCodeAt(0)) % 6;
  return `wa-tone-${hash}`;
}
function Avatar({
  group = false,
  large = false,
  size,
  name = "",
}: {
  group?: boolean;
  large?: boolean;
  size?: keyof typeof AVATAR_SIZE;
  name?: string;
}) {
  const key = size ?? (large ? "lg" : "md");
  return (
    <div
      className={`wa-avatar ${avatarTone(name)} flex shrink-0 items-center justify-center rounded-full ${AVATAR_SIZE[key]}`}
    >
      {group ? (
        <Users className={GLYPH_SIZE[key]} fill="currentColor" />
      ) : (
        <User className={GLYPH_SIZE[key]} fill="currentColor" />
      )}
    </div>
  );
}
function Doodles() {
  const id = useId();
  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full text-foreground/5"
    >
      <defs>
        <pattern
          id={id}
          width="140"
          height="160"
          patternUnits="userSpaceOnUse"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.2"
        >
          <path d="M14 18h25v17H23l-7 6v-6h-2z M84 83c-12-12-25 4-4 18l8 5 8-5c21-14 8-30-4-18l-4 4z M40 108l5 10 11 2-8 8 2 11-10-5-10 5 2-11-8-8 11-2z M99 20a13 13 0 1 0 15 18 12 12 0 0 1-15-18z" />
          <path d="M10 76q10-15 20 0t20 0 M94 142l5-9m5 14 8-5 M63 47l5 5m-5 0 5-5" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}
const FILTERS = ["الكل", "غير مقروءة", "المفضلة", "المجموعات"] as const;
const TABS = [
  { label: "التحديثات", icon: CircleDot },
  { label: "المكالمات", icon: Phone },
  { label: "المجتمعات", icon: Users },
  { label: "الدردشات", icon: MessageCircle },
  { label: "الإعدادات", icon: Settings },
] as const;
function listTime(chat: ParsedWhatsAppChat) {
  const day = chat.days[chat.days.length - 1];
  return day?.label && day.label !== "اليوم" ? arabicDigits(day.label) : formatMessageTime(chat.lastTime);
}

export function WhatsAppApp({
  initialChatId,
  initialPinned = false,
  data = WHATSAPP_DATA,
  owner = LOCK_OWNER,
  onOpenApp,
}: WhatsAppAppProps) {
  const session = useWhatsAppSession();
  const { sent } = whatsappDrafts.use();
  const chats = sortWhatsAppChats(
    data.chats.map((chat) => withSentMessages(withCallMessages(chat, session.callEvent), sent)),
  );
  const [calling, setCalling] = useState<string | null>(null);
  const [sheet, setSheet] = useState<"attach" | "new" | null>(null);
  const [activeChatId, setActiveChatId] = useState<string | null>(initialChatId ?? null);
  const [showMembers, setShowMembers] = useState(false);
  const [pinnedIndex, setPinnedIndex] = useState(0);
  const [highlightedMsgId, setHighlightedMsgId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<string>("الكل");
  const [tab, setTab] = useState<string>("الدردشات");
  const [visitUnread, setVisitUnread] = useState(0);
  const [preparedChat, setPreparedChat] = useState<string | null>(null);
  const [groupHint, setGroupHint] = useState(true);
  const messageElements = useRef<Map<string, HTMLDivElement>>(new Map());
  const canvas = useRef<HTMLDivElement>(null);
  const unreadDivider = useRef<HTMLDivElement>(null);
  const preparedVisit = useRef<string | null>(null);
  const activeChat = chats.find((chat) => chat.id === activeChatId) ?? null;

  useEffect(() => {
    if (initialChatId) {
      setActiveChatId(initialChatId);
      setShowMembers(false);
      setPinnedIndex(0);
    }
  }, [initialChatId]);
  useEffect(() => {
    if (!activeChatId) {
      preparedVisit.current = null;
      return;
    }
    if (!session.hydrated) return;
    const visit = `${activeChatId}:${session.callEvent?.messageTime ?? ""}`;
    if (preparedVisit.current === visit) return;
    const chat = data.chats.find((item) => item.id === activeChatId);
    if (!chat) return;
    preparedVisit.current = visit;
    setVisitUnread(unreadCount(chat, owner));
    setPreparedChat(activeChatId);
    markChatRead(activeChatId);
  }, [activeChatId, data, owner, session.hydrated, session.callEvent]);
  useEffect(() => {
    setGroupHint(true);
    const timer = setTimeout(() => setGroupHint(false), 2000);
    return () => clearTimeout(timer);
  }, [activeChatId]);
  useEffect(() => {
    if (!activeChat || preparedChat !== activeChatId || showMembers) return;
    const timer = setTimeout(() => {
      const pinned = activeChat.days
        .flatMap((day) => day.messages)
        .find((message) => message.pinned);
      if (initialPinned && pinned) {
        messageElements.current.get(pinned.id)?.scrollIntoView?.({ block: "center" });
        setHighlightedMsgId(pinned.id);
      } else if (visitUnread > 0 && unreadDivider.current && canvas.current) {
        const viewport = canvas.current;
        viewport.style.setProperty("--wa-unread-space", "0px");
        const messages = activeChat.days.flatMap((day) => day.messages);
        const firstUnread = messages.filter((message) => !message.system).at(-visitUnread);
        const previous =
          messages[messages.findIndex((message) => message.id === firstUnread?.id) - 1];
        const topOffset = previous?.system ? 84 : 44;
        // Layout coordinates are stable while the phone's app layer is animating.
        const desired = unreadDivider.current.offsetTop - topOffset;
        const extra = Math.max(0, desired - (viewport.scrollHeight - viewport.clientHeight));
        viewport.style.setProperty("--wa-unread-space", `${extra}px`);
        viewport.scrollTop = desired;
      } else if (canvas.current) {
        canvas.current.style.setProperty("--wa-unread-space", "0px");
        canvas.current.scrollTop = canvas.current.scrollHeight;
      }
    }, 0);
    return () => clearTimeout(timer);
  }, [activeChatId, preparedChat, visitUnread, initialPinned, showMembers, session.callEvent]);

  const sentHere = activeChatId ? (sent[activeChatId]?.length ?? 0) : 0;
  useEffect(() => {
    if (sentHere && canvas.current) canvas.current.scrollTop = canvas.current.scrollHeight;
  }, [sentHere]);
  const overlays = (
    <>
      {sheet === "attach" && <AttachSheet onClose={() => setSheet(null)} onOpenApp={onOpenApp} />}
      {sheet === "new" && (
        <NewChatSheet
          chats={chats}
          onClose={() => setSheet(null)}
          onPick={(id) => {
            setSheet(null);
            setShowMembers(false);
            setPinnedIndex(0);
            setActiveChatId(id);
          }}
        />
      )}
      {calling && <CallScreen name={calling} onEnd={() => setCalling(null)} />}
    </>
  );

  if (activeChat) {
    if (showMembers)
      return (
        <div className="relative h-full w-full">
          <WhatsAppMembersView
            chat={activeChat}
            owner={owner}
            onClose={() => setShowMembers(false)}
            onCall={() => setCalling(activeChat.name)}
            onOpenMedia={() => onOpenApp?.({ appId: "photos" })}
          />
          {overlays}
        </div>
      );
    const messages = activeChat.days.flatMap((day) => day.messages);
    const actualMessages = messages.filter((message) => !message.system);
    const firstUnreadId =
      visitUnread > 0
        ? actualMessages[Math.max(0, actualMessages.length - visitUnread)]?.id
        : undefined;
    const pinned = messages.filter((message) => message.pinned);
    const backCount = chats
      .filter((chat) => chat.id !== activeChat.id)
      .reduce((sum, chat) => sum + unreadCount(chat, owner), 0);
    const activePinned = pinned[pinnedIndex % Math.max(1, pinned.length)];
    const members = activeChat.members
      .map((member) => (member.name === owner ? "أنت" : member.name))
      .filter(Boolean)
      .join("، ");
    return (
      <div
        dir="rtl"
        key={activeChat.id}
        className="rtl-push-view phone-safe-screen relative flex h-full w-full flex-col bg-whatsapp-bg text-foreground"
      >
        <div className="wa-bar relative z-20 flex h-14 shrink-0 items-center gap-1.5 border-b border-foreground/8 pr-2 pl-3.5">
          <Button
            variant="ios"
            size="unstyled"
            aria-label="العودة للمحادثات"
            onClick={() => {
              setActiveChatId(null);
              setPreparedChat(null);
              setShowMembers(false);
            }}
            className="h-9 shrink-0 gap-0 text-[17px] text-foreground"
          >
            <ChevronRight className="h-7 w-7" />
            {backCount > 0 && <span data-testid="whatsapp-back-count">{arabicDigits(backCount)}</span>}
          </Button>
          <Button
            variant="ios"
            size="unstyled"
            data-testid={activeChat.isGroup ? "group-header-button" : "contact-header-button"}
            onClick={() => {
              setShowMembers(true);
            }}
            className="flex min-w-0 flex-1 justify-start gap-2.5 text-right"
          >
            <Avatar group={activeChat.isGroup} name={activeChat.name} />
            <div className="min-w-0 flex-1">
              {activeChat.name && (
                <p dir="auto" className="truncate whitespace-pre-line text-[16.5px] font-semibold">
                  {activeChat.name}
                </p>
              )}
              {activeChat.isGroup && (
                <p dir="auto" className="truncate text-[12.5px] text-whatsapp-text2">
                  {groupHint ? "اضغط هنا لمعلومات المجموعة" : members}
                </p>
              )}
            </div>
          </Button>
          <div className="flex shrink-0 items-center gap-5 px-1 text-foreground">
            <Button variant="ios" size="unstyled" aria-label="مكالمة فيديو" onClick={() => setCalling(activeChat.name)}>
              <Video className="h-5 w-5" />
            </Button>
            <Button variant="ios" size="unstyled" aria-label="مكالمة صوتية" data-testid="whatsapp-voice-call" onClick={() => setCalling(activeChat.name)}>
              <Phone className="h-5 w-5" />
            </Button>
          </div>
        </div>
        {activePinned && (
          <Button
            variant="ios"
            size="unstyled"
            data-testid="whatsapp-pinned-bar"
            onClick={() => {
              messageElements.current
                .get(activePinned.id)
                ?.scrollIntoView?.({ behavior: "smooth", block: "center" });
              setHighlightedMsgId(activePinned.id);
              setTimeout(() => setHighlightedMsgId(null), 1600);
              setPinnedIndex((index) => (index + 1) % pinned.length);
            }}
            className="wa-bar relative z-20 flex w-full shrink-0 justify-start gap-2 border-b border-foreground/8 px-3.5 py-2 text-right"
          >
            <Pin className="h-3.5 w-3.5 shrink-0 text-whatsapp-green" />
            <p
              dir="auto"
              data-testid="whatsapp-pinned-text"
              className="line-clamp-2 min-w-0 whitespace-pre-line text-[13px]"
            >
              {activePinned.text}
            </p>
          </Button>
        )}
        <div className="relative min-h-0 flex-1 overflow-hidden">
          <Doodles />
          <div
            ref={canvas}
            data-testid="whatsapp-message-canvas"
            className="no-scrollbar relative h-full overflow-y-auto px-2.5 pt-2 pb-3.5"
          >
            {activeChat.days.map((day, dayIndex) => (
              <div key={dayIndex}>
                {day.label && (
                  <div className="pointer-events-none sticky top-1 z-10 mt-2.5 mb-2 flex justify-center">
                    <span
                      dir="auto"
                      data-testid="whatsapp-day-separator"
                      className="rounded-[9px] bg-whatsapp-day px-3 py-1 text-[12.5px] font-semibold text-whatsapp-soft-text"
                    >
                      {arabicDigits(day.label)}
                    </span>
                  </div>
                )}
                {day.messages.map((message, index) => {
                  const outgoing = owner.length > 0 && message.from === owner;
                  const first =
                    index === 0 ||
                    day.messages[index - 1]?.from !== message.from ||
                    day.messages[index - 1]?.system;
                  const last =
                    index === day.messages.length - 1 ||
                    day.messages[index + 1]?.from !== message.from ||
                    day.messages[index + 1]?.system;
                  if (message.system)
                    return (
                      <div
                        key={message.id}
                        data-testid="whatsapp-missed-call"
                        className="mx-auto my-3 flex w-fit items-center justify-center gap-2 rounded-[9px] bg-whatsapp-day px-3 py-1 text-[12.5px] text-whatsapp-soft-text"
                      >
                        <PhoneMissed className="h-4 w-4 text-ios-red" />
                        <span>مكالمة صوتية فائتة</span>
                        <time dir="auto">{formatMessageTime(message.t)}</time>
                      </div>
                    );
                  return (
                    <div key={message.id}>
                      {message.id === firstUnreadId && (
                        <div
                          ref={unreadDivider}
                          data-testid="whatsapp-unread-divider"
                          className="-mx-2.5 my-2.5 flex justify-center bg-foreground/6 py-1.5"
                        >
                          <span
                            dir="auto"
                            className="text-[13px] text-whatsapp-soft-text"
                          >
                            {`${arabicDigits(visitUnread)} ${visitUnread === 1 || visitUnread > 10 ? "رسالة" : "رسائل"} غير مقروءة`}
                          </span>
                        </div>
                      )}
                      <div
                        ref={(node) => {
                          if (node) messageElements.current.set(message.id, node);
                          else messageElements.current.delete(message.id);
                        }}
                        data-testid="whatsapp-message"
                        data-message-id={message.id}
                        data-direction={outgoing ? "outgoing" : "incoming"}
                        className={`flex items-end gap-1.5 ${outgoing ? "justify-end" : "justify-start"} ${first ? "mt-2" : "mt-0.5"}`}
                      >
                        {activeChat.isGroup && !outgoing && (
                          <div className="w-7 shrink-0">
                            {last && <Avatar size="xs" name={message.from} />}
                          </div>
                        )}
                        <div
                          className={`wa-bubble relative max-w-[78%] rounded-[18px] px-[9px] pt-1.5 pb-[7px] ${outgoing ? "bg-whatsapp-out" : "bg-whatsapp-in"} ${first ? (outgoing ? "wa-tail-out" : "wa-tail-in") : ""} ${highlightedMsgId === message.id ? "ring-2 ring-whatsapp-green" : ""}`}
                        >
                          {activeChat.isGroup && !outgoing && first && message.from && (
                            <p
                              dir="auto"
                              data-testid="whatsapp-message-sender"
                              className={`mb-px whitespace-pre-line text-[14px] font-semibold ${senderToneClass(message.from)}`}
                            >
                              {message.from}
                            </p>
                          )}
                          {message.text && (
                            <p
                              dir="auto"
                              data-testid="whatsapp-message-text"
                              className={`wa-text ${outgoing ? "wa-text-out" : ""} whitespace-pre-line break-words text-[16.5px] leading-[1.32]`}
                            >
                              {message.text}
                            </p>
                          )}
                          {(message.t || outgoing) && (
                            <div className="absolute bottom-[5px] left-[9px] flex items-center gap-[3px] text-[11px] leading-none text-foreground/55">
                              {message.t && (
                                <time dir="auto" data-testid="whatsapp-message-time">
                                  {message.pinned && activeChat.id === LOCKED_FILE?.hint.chat
                                    ? formatMessageTime24(message.t)
                                    : formatMessageTime(message.t)}
                                </time>
                              )}
                              {outgoing && (
                                <CheckCheck className="h-3.5 w-3.5 text-whatsapp-read" />
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ))}
            <div aria-hidden="true" className="wa-unread-space" />
          </div>
        </div>
        <WhatsAppComposer
          onSend={(text) => sendWhatsAppMessage(activeChat.id, owner, text)}
          onAttach={() => setSheet("attach")}
          onCamera={() => onOpenApp?.({ appId: "camera" })}
        />
        {overlays}
      </div>
    );
  }

  const filtered = chats.filter((chat) => {
    if (
      filter === "المفضلة" ||
      (filter === "غير مقروءة" && unreadCount(chat, owner) === 0) ||
      (filter === "المجموعات" && !chat.isGroup)
    )
      return false;
    return (
      !query.trim() ||
      chat.name.includes(query.trim()) ||
      chat.days.some((day) => day.messages.some((message) => message.text.includes(query.trim())))
    );
  });
  const totalUnread = chats.reduce((sum, chat) => sum + unreadCount(chat, owner), 0);
  const settings = tab === "الإعدادات";
  const calls = tab === "المكالمات";
  const updates = tab === "التحديثات";
  const communities = tab === "المجتمعات";
  const chatList = !settings && !calls && !updates && !communities;
  return (
    <div
      dir="rtl"
      className="phone-safe-screen relative flex h-full w-full flex-col bg-whatsapp-list text-foreground"
    >
      <div className="shrink-0">
        <div className="flex h-12 items-center justify-end gap-3 px-4 pt-1">
          {chatList && (
            <>
              <Button
                variant="ios"
                size="unstyled"
                aria-label="الكاميرا"
                onClick={() => onOpenApp?.({ appId: "camera" })}
                className="flex h-[34px] w-[34px] items-center justify-center rounded-full bg-whatsapp-field text-foreground"
              >
                <Camera className="h-[18px] w-[18px]" />
              </Button>
              <Button
                variant="ios"
                size="unstyled"
                aria-label="دردشة جديدة"
                data-testid="whatsapp-new-chat"
                onClick={() => setSheet("new")}
                className="flex h-[34px] w-[34px] items-center justify-center rounded-full bg-whatsapp-green text-hardware"
              >
                <Plus className="h-5 w-5" strokeWidth={2.5} />
              </Button>
            </>
          )}
        </div>
        <h1 className="px-4 pt-1.5 pb-3 text-[34px] font-bold leading-[1.15]">
          {settings ? "الإعدادات" : calls ? "المكالمات" : updates ? "التحديثات" : communities ? "المجتمعات" : "الدردشات"}
        </h1>
        {chatList && (
          <>
            <div className="mx-4 flex h-[38px] items-center gap-[7px] rounded-[12px] bg-whatsapp-field px-[11px] text-whatsapp-text2">
              <Search className="h-4 w-4" />
              <input
                type="search"
                dir="auto"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="بحث"
                aria-label="بحث"
                className="min-w-0 flex-1 rounded-[6px] bg-transparent text-[17px] text-foreground outline-none placeholder:text-whatsapp-text2 focus-visible:ring-2 focus-visible:ring-whatsapp-green"
              />
            </div>
            <div className="no-scrollbar flex gap-2 overflow-x-auto px-4 pt-3.5 pb-2">
              {FILTERS.map((label) => (
                <Button
                  key={label}
                  variant="ios"
                  size="unstyled"
                  aria-pressed={filter === label}
                  onClick={() => setFilter(label)}
                  className={`shrink-0 rounded-[18px] border px-3.5 py-1.5 text-[15px] font-medium ${filter === label ? "border-transparent bg-whatsapp-chip-on text-whatsapp-chip-on-text" : "border-whatsapp-chip-border text-whatsapp-chip-text"}`}
                >
                  {label}
                </Button>
              ))}
            </div>
          </>
        )}
      </div>
      <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto">
        {updates ? (
          <UpdatesTab onOpenApp={onOpenApp} />
        ) : communities ? (
          <CommunitiesTab
            chats={chats}
            onOpenChat={(id) => {
              setShowMembers(false);
              setPinnedIndex(0);
              setActiveChatId(id);
            }}
          />
        ) : settings ? (
          <div className="mx-4 mt-3 flex items-center gap-3 border-b border-border py-4">
            <Avatar large name={owner} />
            <div className="min-w-0 flex-1">
              {owner && (
                <p dir="auto" className="text-[20px] font-semibold">
                  {owner}
                </p>
              )}
              {data.statusText && (
                <p
                  dir="auto"
                  data-testid="whatsapp-status"
                  className="mt-1 whitespace-pre-line break-words text-[13px] text-muted-foreground"
                >
                  {data.statusText}
                </p>
              )}
            </div>
          </div>
        ) : calls ? (
          <>
          {session.callEvent &&
          INCOMING_CALL && (
            <Button
              variant="ios"
              size="unstyled"
              onClick={() => {
                if (INCOMING_CALL) setActiveChatId(INCOMING_CALL.chat);
              }}
              className="flex w-full justify-start gap-3 px-4 py-3 text-right"
            >
              <Avatar large />
              <div className="min-w-0 flex-1">
                <p dir="auto" className="font-semibold text-ios-red">
                  {INCOMING_CALL.from}
                </p>
                <div className="mt-1 flex items-center gap-1 text-[12px] text-muted-foreground">
                  <PhoneMissed className="h-3.5 w-3.5" />
                  <span>فائتة</span>
                </div>
              </div>
              <time dir="auto" className="text-[12px] text-muted-foreground">
                {formatMessageTime(session.callEvent.callTime)}
              </time>
            </Button>
          )}
          {[
            { chat: "muath", name: "معاذ", kind: "صادرة", when: "أمس" },
            { chat: "sarab-all", name: "سرب · كل الدفعات 🐝", kind: "مكالمة جماعية", when: "2 ديسمبر" },
          ]
            .filter((row) => chats.some((chat) => chat.id === row.chat))
            .map((row) => (
              <Button
                key={row.chat}
                variant="ios"
                size="unstyled"
                data-testid={`whatsapp-call-row-${row.chat}`}
                onClick={() => setActiveChatId(row.chat)}
                className="flex w-full justify-start gap-3 px-4 py-3 text-right"
              >
                <Avatar group={row.chat === "sarab-all"} large />
                <div className="min-w-0 flex-1">
                  <p dir="auto" className="truncate font-semibold">{row.name}</p>
                  <div className="mt-1 flex items-center gap-1 text-[12px] text-muted-foreground">
                    <Phone className="h-3.5 w-3.5" />
                    <span>{row.kind}</span>
                  </div>
                </div>
                <time dir="auto" className="text-[12px] text-muted-foreground">{arabicDigits(row.when)}</time>
              </Button>
            ))}
          </>
        ) : (
          filtered.map((chat) => {
            const last = chat.days
              .flatMap((day) => day.messages)
              .filter((message) => !message.system)
              .at(-1);
            const outgoing = Boolean(owner) && last?.from === owner;
            const count = unreadCount(chat, owner);
            const prefix = chat.isGroup && last?.from ? `${outgoing ? "أنت" : last.from}: ` : "";
            return (
              <Button
                key={chat.id}
                variant="ios"
                size="unstyled"
                data-testid={`whatsapp-chat-row-${chat.id}`}
                onClick={() => {
                  setShowMembers(false);
                  setPinnedIndex(0);
                  setActiveChatId(chat.id);
                }}
                className="flex w-full items-start justify-start gap-3 rounded-none px-4 pt-2.5 text-right active:bg-whatsapp-field"
              >
                <Avatar group={chat.isGroup} large name={chat.name} />
                <div className="min-w-0 flex-1 border-b-[0.5px] border-whatsapp-sep pb-[11px]">
                  <div className="flex items-baseline justify-between gap-2">
                    {chat.name && (
                      <span dir="auto" className="min-w-0 truncate text-[17px] font-semibold">
                        {chat.name}
                      </span>
                    )}
                    {listTime(chat) && (
                      <time
                        dir="auto"
                        className={`shrink-0 text-[14px] ${count ? "text-whatsapp-green" : "text-whatsapp-text2"}`}
                      >
                        {listTime(chat)}
                      </time>
                    )}
                  </div>
                  <div className="mt-0.5 flex items-start justify-between gap-2.5">
                    <div className="flex min-w-0 items-start gap-1">
                      {outgoing && !chat.isGroup && (
                        <CheckCheck className="mt-0.5 h-4 w-4 shrink-0 text-whatsapp-read" />
                      )}
                      {(chat.previewText || sent[chat.id]?.length) && (
                        <p
                          dir="auto"
                          className="line-clamp-2 whitespace-pre-line break-words text-[15px] leading-[1.32] text-whatsapp-text2"
                        >
                          {prefix}
                          {sent[chat.id]?.length ? last?.text : chat.previewText}
                        </p>
                      )}
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5 pt-[3px]">
                      {chat.pinned && (
                        <Pin
                          data-testid={`whatsapp-chat-pin-${chat.id}`}
                          className="h-3.5 w-3.5 rotate-45 fill-current text-whatsapp-text2"
                        />
                      )}
                      {count > 0 && (
                        <span
                          data-testid={`whatsapp-unread-${chat.id}`}
                          className="flex h-[22px] min-w-[22px] items-center justify-center rounded-full bg-whatsapp-green px-1.5 text-[13px] font-semibold text-hardware"
                        >
                          {arabicDigits(count)}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </Button>
            );
          })
        )}
      </div>
      <nav
        className="wa-bar grid shrink-0 grid-cols-5 border-t-[0.5px] border-whatsapp-sep px-1 pt-1.5 pb-1"
        aria-label="WhatsApp"
      >
        {TABS.map(({ label, icon: Icon }) => (
          <Button
            key={label}
            variant="ios"
            size="unstyled"
            aria-pressed={tab === label}
            onClick={() => setTab(label)}
            className={`flex flex-col items-center gap-0.5 rounded-none py-1 text-[11px] ${tab === label ? "font-semibold text-foreground" : "font-medium text-whatsapp-text2"}`}
          >
            <span aria-hidden="true" className="relative block h-7">
              {label === "الإعدادات" ? (
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-whatsapp-avatar text-[13px] text-foreground">
                  {Array.from(owner)[0]}
                </span>
              ) : (
                <Icon className="h-[26px] w-[26px]" strokeWidth={tab === label ? 2.2 : 1.8} />
              )}
              {label === "الدردشات" && totalUnread > 0 && (
                <span
                  data-testid="whatsapp-tab-badge"
                  className="absolute -top-[5px] -left-3.5 h-5 min-w-[22px] rounded-[10px] bg-whatsapp-green px-1.5 text-center text-[12.5px] leading-5 font-semibold text-hardware"
                >
                  {arabicDigits(totalUnread)}
                </span>
              )}
            </span>
            <span>{label}</span>
          </Button>
        ))}
      </nav>
      {overlays}
    </div>
  );
}
