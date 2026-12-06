import { useEffect, useId, useRef, useState } from "react";
import {
  Camera,
  CheckCheck,
  ChevronRight,
  CircleDot,
  Heart,
  MessageCircle,
  Mic,
  Phone,
  PhoneMissed,
  Pin,
  Plus,
  Search,
  Settings,
  Sticker,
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
import type { ParsedWhatsAppChat, ParsedWhatsAppData } from "@/types/iphone";
import { WhatsAppMembersView } from "./WhatsAppMembersView";

interface WhatsAppAppProps {
  initialChatId?: string | undefined;
  initialPinned?: boolean;
  data?: ParsedWhatsAppData;
  owner?: string;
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
function Avatar({ group = false, large = false }: { group?: boolean; large?: boolean }) {
  return (
    <div
      className={`wa-avatar flex shrink-0 items-center justify-center rounded-full text-icon-paper ${large ? "h-14 w-14" : "h-10 w-10"}`}
    >
      {group ? (
        <Users className={large ? "h-7 w-7" : "h-5 w-5"} fill="currentColor" />
      ) : (
        <User className={large ? "h-7 w-7" : "h-5 w-5"} fill="currentColor" />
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
}: WhatsAppAppProps) {
  const session = useWhatsAppSession();
  const chats = sortWhatsAppChats(data.chats.map((chat) => withCallMessages(chat, session.callEvent)));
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

  if (activeChat) {
    if (showMembers)
      return <WhatsAppMembersView chat={activeChat} owner={owner} onClose={() => setShowMembers(false)} />;
    const messages = activeChat.days.flatMap((day) => day.messages);
    const actualMessages = messages.filter((message) => !message.system);
    const firstUnreadId =
      visitUnread > 0
        ? actualMessages[Math.max(0, actualMessages.length - visitUnread)]?.id
        : undefined;
    const pinned = messages.filter((message) => message.pinned);
    const activePinned = pinned[pinnedIndex % Math.max(1, pinned.length)];
    const members = activeChat.members
      .map((member) => (member.name === owner ? "أنت" : member.name))
      .filter(Boolean)
      .join("، ");
    return (
      <div
        dir="rtl"
        key={activeChat.id}
        className="rtl-push-view phone-safe-screen flex h-full w-full flex-col bg-whatsapp-bg text-foreground"
      >
        <div className="flex shrink-0 items-center gap-2 border-b border-border bg-whatsapp-chrome px-2 py-2">
          <Button
            variant="ios"
            size="unstyled"
            aria-label="العودة للمحادثات"
            onClick={() => {
              setActiveChatId(null);
              setPreparedChat(null);
              setShowMembers(false);
            }}
            className="h-9 w-7 shrink-0 text-ios-blue"
          >
            <ChevronRight className="h-6 w-6" />
          </Button>
          <Button
            variant="ios"
            size="unstyled"
            data-testid={activeChat.isGroup ? "group-header-button" : "contact-header-button"}
            onClick={() => {
              setShowMembers(true);
            }}
            className="flex min-w-0 flex-1 justify-start gap-2 text-right"
          >
            <Avatar group={activeChat.isGroup} />
            <div className="min-w-0 flex-1">
              {activeChat.name && (
                <p dir="auto" className="truncate whitespace-pre-line text-[15px] font-semibold">
                  {activeChat.name}
                </p>
              )}
              {activeChat.isGroup && (
                <p dir="auto" className="truncate text-[10px] text-muted-foreground">
                  {groupHint ? "اضغط هنا لمعلومات المجموعة" : members}
                </p>
              )}
            </div>
          </Button>
          <div aria-hidden="true" className="flex shrink-0 items-center gap-3 px-1 text-ios-blue">
            <Video className="h-5 w-5" />
            <Phone className="h-5 w-5" />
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
            className="flex w-full shrink-0 justify-start gap-2 border-b border-border bg-whatsapp-chrome px-3 py-2 text-right"
          >
            <Pin className="h-3.5 w-3.5 shrink-0 text-whatsapp-green" />
            <p
              dir="auto"
              data-testid="whatsapp-pinned-text"
              className="line-clamp-2 min-w-0 whitespace-pre-line text-[12px]"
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
            className="no-scrollbar relative h-full overflow-y-auto px-3 py-2"
          >
            {activeChat.days.map((day, dayIndex) => (
              <div key={dayIndex}>
                {day.label && (
                  <div className="sticky top-0 z-10 flex justify-center py-2">
                    <span
                      dir="auto"
                      data-testid="whatsapp-day-separator"
                      className="rounded-lg bg-whatsapp-chrome/95 px-3 py-1 text-[11px] text-muted-foreground"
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
                  if (message.system)
                    return (
                      <div
                        key={message.id}
                        data-testid="whatsapp-missed-call"
                        className="my-3 flex items-center justify-center gap-2 text-[12px] text-muted-foreground"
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
                          className="my-3 flex justify-center"
                        >
                          <span
                            dir="auto"
                            className="rounded-full bg-whatsapp-chrome px-4 py-1.5 text-[12px] text-foreground/80"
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
                        className={`flex ${outgoing ? "justify-start" : "justify-end"} ${first ? "mt-2" : "mt-0.5"}`}
                      >
                        <div
                          className={`wa-bubble relative max-w-[85%] rounded-lg px-2.5 py-1.5 ${outgoing ? "bg-whatsapp-out" : "bg-whatsapp-in"} ${first ? (outgoing ? "wa-tail-out" : "wa-tail-in") : ""} ${highlightedMsgId === message.id ? "ring-2 ring-whatsapp-green" : ""}`}
                        >
                          {activeChat.isGroup && !outgoing && first && message.from && (
                            <p
                              dir="auto"
                              data-testid="whatsapp-message-sender"
                              className={`mb-0.5 whitespace-pre-line text-[11px] font-semibold ${senderToneClass(message.from)}`}
                            >
                              {message.from}
                            </p>
                          )}
                          {message.text && (
                            <p
                              dir="auto"
                              data-testid="whatsapp-message-text"
                              className="whitespace-pre-line break-words text-[13px] leading-[1.55]"
                            >
                              {message.text}
                            </p>
                          )}
                          {(message.t || outgoing) && (
                            <div className="mt-0.5 flex items-center justify-end gap-1 text-[10px] text-foreground/55">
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
        <div
          aria-hidden="true"
          className="flex shrink-0 items-center gap-2 border-t border-border bg-whatsapp-chrome px-3 py-2 text-ios-blue"
        >
          <Plus className="h-6 w-6 shrink-0" />
          <div className="flex min-w-0 flex-1 items-center justify-between rounded-full border border-border bg-whatsapp-list px-3 py-1.5">
            <span className="text-[13px] text-muted-foreground">رسالة</span>
            <Sticker className="h-5 w-5" />
          </div>
          <Camera className="h-6 w-6 shrink-0" />
          <Mic className="h-6 w-6 shrink-0" />
        </div>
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
  const settings = tab === "الإعدادات";
  const calls = tab === "المكالمات";
  return (
    <div
      dir="rtl"
      className="phone-safe-screen flex h-full w-full flex-col bg-whatsapp-list text-foreground"
    >
      <div className="shrink-0 px-4 pb-2 pt-2">
        <div className="mb-2 flex items-center justify-between">
          <h1 className="text-[30px] font-bold">
            {settings ? "الإعدادات" : calls ? "المكالمات" : "الدردشات"}
          </h1>
          {!settings && !calls && (
            <div aria-hidden="true" className="flex items-center gap-3 text-ios-blue">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-whatsapp-chrome">
                <Camera className="h-5 w-5" />
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-whatsapp-chrome">
                <Plus className="h-5 w-5" />
              </span>
            </div>
          )}
        </div>
        {!settings && !calls && (
          <>
            <div className="flex items-center gap-2 rounded-lg bg-whatsapp-chrome px-3 py-2">
              <Search className="h-4 w-4 text-muted-foreground" />
              <input
                type="search"
                dir="auto"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="بحث"
                aria-label="بحث"
                className="min-w-0 flex-1 bg-transparent text-[14px] outline-none placeholder:text-muted-foreground"
              />
            </div>
            <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto">
              {FILTERS.map((label) => (
                <Button
                  key={label}
                  variant="ios"
                  size="unstyled"
                  aria-pressed={filter === label}
                  onClick={() => setFilter(label)}
                  className={`shrink-0 rounded-full px-3 py-1.5 text-[12px] ${filter === label ? "bg-whatsapp-out text-whatsapp-green" : "bg-whatsapp-chrome text-muted-foreground"}`}
                >
                  {label}
                </Button>
              ))}
            </div>
          </>
        )}
      </div>
      <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto">
        {settings ? (
          <div className="mx-4 mt-3 flex items-center gap-3 border-b border-border py-4">
            <Avatar large />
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
          session.callEvent &&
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
          )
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
                className="flex w-full justify-start gap-3 px-4 py-2.5 text-right hover:bg-whatsapp-chrome/60"
              >
                <Avatar group={chat.isGroup} large />
                <div className="min-w-0 flex-1 border-b border-border pb-3">
                  <div className="flex items-center justify-between gap-2">
                    {chat.name && (
                      <span dir="auto" className="min-w-0 truncate text-[15px] font-semibold">
                        {chat.name}
                      </span>
                    )}
                    {listTime(chat) && (
                      <time
                        dir="auto"
                        className={`shrink-0 text-[11px] ${count ? "text-whatsapp-green" : "text-muted-foreground"}`}
                      >
                        {listTime(chat)}
                      </time>
                    )}
                  </div>
                  <div className="mt-1 flex items-start justify-between gap-2">
                    <div className="flex min-w-0 items-start gap-1">
                      {outgoing && !chat.isGroup && (
                        <CheckCheck className="mt-0.5 h-4 w-4 shrink-0 text-whatsapp-read" />
                      )}
                      {chat.previewText && (
                        <p
                          dir="auto"
                          className="line-clamp-2 whitespace-pre-line break-words text-[12px] leading-[1.5] text-muted-foreground"
                        >
                          {prefix}
                          {chat.previewText}
                        </p>
                      )}
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      {chat.pinned && (
                        <Pin
                          data-testid={`whatsapp-chat-pin-${chat.id}`}
                          className="h-3.5 w-3.5 text-muted-foreground"
                        />
                      )}
                      {count > 0 && (
                        <span
                          data-testid={`whatsapp-unread-${chat.id}`}
                          className="flex h-5 min-w-5 items-center justify-center rounded-full bg-whatsapp-green px-1 text-[11px] font-semibold text-hardware"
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
        className="grid shrink-0 grid-cols-5 border-t border-border bg-whatsapp-chrome px-1 pt-2 pb-1"
        aria-label="WhatsApp"
      >
        {TABS.map(({ label, icon: Icon }) => (
          <Button
            key={label}
            variant="ios"
            size="unstyled"
            aria-pressed={tab === label}
            onClick={() => setTab(label)}
            className={`flex flex-col gap-1 rounded-none py-1 text-[9px] ${tab === label ? "text-whatsapp-green" : "text-muted-foreground"}`}
          >
            <Icon className="h-5 w-5" />
            <span>{label}</span>
          </Button>
        ))}
      </nav>
    </div>
  );
}
