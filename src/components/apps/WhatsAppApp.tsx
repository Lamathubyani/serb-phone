import { useEffect, useRef, useState } from "react";
import {
  CheckCheck,
  ChevronRight,
  Mic,
  Phone,
  Pin,
  Search,
  SendHorizontal,
  User,
  Users,
  Video,
} from "lucide-react";
import { LOCK_OWNER, WHATSAPP_DATA } from "@/data/serbData";
import type {
  ParsedWhatsAppChat,
  ParsedWhatsAppData,
  WhatsAppDayMessage,
} from "@/types/iphone";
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

function senderToneClass(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) {
    hash = (hash * 31 + name.charCodeAt(i)) % SENDER_TONES.length;
  }
  return SENDER_TONES[Math.abs(hash) % SENDER_TONES.length] ?? "text-serb-cyan";
}

function cloneChats(chats: ParsedWhatsAppChat[]): ParsedWhatsAppChat[] {
  return chats.map((chat) => ({
    ...chat,
    members: chat.members.map((m) => ({ ...m })),
    days: chat.days.map((d) => ({
      ...d,
      messages: d.messages.map((m) => ({ ...m })),
    })),
  }));
}

export function WhatsAppApp({
  initialChatId,
  initialPinned = false,
  data = WHATSAPP_DATA,
  owner = LOCK_OWNER,
}: WhatsAppAppProps) {
  const [chats, setChats] = useState<ParsedWhatsAppChat[]>(() => cloneChats(data.chats));
  const [activeChatId, setActiveChatId] = useState<string | null>(initialChatId ?? null);
  const [showMembers, setShowMembers] = useState(false);
  const [pinnedIndex, setPinnedIndex] = useState(0);
  const [highlightedMsgId, setHighlightedMsgId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [draft, setDraft] = useState("");
  const messageElements = useRef<Map<string, HTMLDivElement>>(new Map());
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setChats(cloneChats(data.chats));
  }, [data]);

  useEffect(() => {
    if (initialChatId) {
      setActiveChatId(initialChatId);
      setShowMembers(false);
      setPinnedIndex(0);
    }
  }, [initialChatId]);

  const activeChat = chats.find((c) => c.id === activeChatId) ?? null;

  useEffect(() => {
    if (!initialPinned || !activeChat) return;
    const pinned = activeChat.days.flatMap(day => day.messages).find(message => message.pinned);
    if (!pinned) return;
    const timer = setTimeout(() => {
      messageElements.current.get(pinned.id)?.scrollIntoView?.({ block: "center" });
      setHighlightedMsgId(pinned.id);
    }, 0);
    return () => clearTimeout(timer);
  }, [initialPinned, activeChatId, initialChatId]);

  const filteredChats = chats.filter(
    (c) =>
      !query.trim() ||
      c.name.includes(query.trim()) ||
      c.days.some((d) => d.messages.some((m) => m.text.includes(query.trim())))
  );

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeChat || !draft.trim()) return;
    const msg: WhatsAppDayMessage = {
      id: `wa-${Date.now()}`,
      from: owner,
      text: draft,
      t: "",
      pinned: false,
    };
    setChats((prev) =>
      prev.map((c) => {
        if (c.id !== activeChat.id) return c;
        const nextDays =
          c.days.length > 0
            ? c.days.map((d, idx) =>
                idx === c.days.length - 1 ? { ...d, messages: [...d.messages, msg] } : d
              )
            : [{ label: "", messages: [msg] }];
        return { ...c, unread: 0, previewText: msg.text, days: nextDays };
      })
    );
    setDraft("");
    setTimeout(() => {
      bottomRef.current?.scrollIntoView?.({ behavior: "smooth" });
    }, 0);
  };

  if (activeChat) {
    if (showMembers && activeChat.isGroup) {
      return (
        <WhatsAppMembersView chat={activeChat} onClose={() => setShowMembers(false)} />
      );
    }

    const pinnedMessages: WhatsAppDayMessage[] = [];
    for (const day of activeChat.days) {
      for (const msg of day.messages) {
        if (msg.pinned) pinnedMessages.push(msg);
      }
    }
    const activePinned = pinnedMessages[pinnedIndex % Math.max(1, pinnedMessages.length)] ?? null;

    const handleJumpPinned = () => {
      if (!activePinned) return;
      const target = messageElements.current.get(activePinned.id);
      target?.scrollIntoView?.({ behavior: "smooth", block: "center" });
      setHighlightedMsgId(activePinned.id);
      setTimeout(() => setHighlightedMsgId((cur) => (cur === activePinned.id ? null : cur)), 1600);
      if (pinnedMessages.length > 1) {
        setPinnedIndex((idx) => (idx + 1) % pinnedMessages.length);
      }
    };

    return (
      <div dir="rtl" className="phone-safe-screen flex h-full w-full flex-col bg-whatsapp-bg text-foreground">
        {/* Chat Header */}
        <div className="flex items-center justify-between border-b border-border bg-whatsapp-chrome px-3 py-2.5">
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setShowMembers(false);
                setActiveChatId(null);
              }}
              aria-label="العودة للمحادثات"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-ios-blue hover:bg-foreground/10"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
            {activeChat.isGroup ? (
              <button
                type="button"
                data-testid="group-header-button"
                onClick={() => setShowMembers(true)}
                className="flex min-w-0 flex-1 items-center gap-2 rounded-lg py-0.5 text-right transition hover:bg-foreground/5"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-secondary text-foreground/85">
                  <Users className="h-4.5 w-4.5" />
                </div>
                <div className="min-w-0 flex-1">
                  {activeChat.name.length > 0 && (
                    <p dir="auto" className="truncate whitespace-pre-wrap text-[14px] font-bold leading-tight">
                      {activeChat.name}
                    </p>
                  )}
                </div>
              </button>
            ) : (
              <div className="flex min-w-0 flex-1 items-center gap-2">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-secondary text-foreground/85">
                  <User className="h-4.5 w-4.5" />
                </div>
                <div className="min-w-0 flex-1">
                  {activeChat.name.length > 0 && (
                    <p dir="auto" className="truncate whitespace-pre-wrap text-[14px] font-bold leading-tight">
                      {activeChat.name}
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
          <div className="flex shrink-0 items-center gap-2.5 text-ios-blue">
            <Video className="h-4.5 w-4.5" />
            <Phone className="h-4 w-4" />
          </div>
        </div>

        {/* Pinned Message Bar */}
        {activePinned && (
          <button
            type="button"
            data-testid="whatsapp-pinned-bar"
            onClick={handleJumpPinned}
            className="flex w-full items-center gap-2.5 border-b border-border bg-whatsapp-chrome/90 px-3.5 py-2 text-right transition hover:bg-whatsapp-chrome"
          >
            <Pin className="h-3.5 w-3.5 shrink-0 text-whatsapp-green" />
            <p
              dir="auto"
              data-testid="whatsapp-pinned-text"
              className="min-w-0 flex-1 line-clamp-2 whitespace-pre-wrap text-[12px] leading-snug text-foreground/90"
            >
              {activePinned.text}
            </p>
          </button>
        )}

        {/* Messages Canvas */}
        <div className="no-scrollbar flex-1 space-y-2.5 overflow-y-auto px-3 py-3">
          {activeChat.days.map((day, dayIndex) => (
            <div key={`day-${dayIndex}`} className="space-y-2.5">
              {day.label.length > 0 && (
                <div className="flex justify-center py-1">
                  <span
                    dir="auto"
                    data-testid="whatsapp-day-separator"
                    className="whitespace-pre-wrap rounded-lg bg-whatsapp-chrome/90 px-3 py-1 text-[11px] font-medium text-muted-foreground shadow-sm"
                  >
                    {day.label}
                  </span>
                </div>
              )}
              {day.messages.map((msg) => {
                const isOutgoing = owner.length > 0 && msg.from === owner;
                const isHighlighted = highlightedMsgId === msg.id;
                return (
                  <div
                    key={msg.id}
                    ref={(node) => {
                      if (node) messageElements.current.set(msg.id, node);
                      else messageElements.current.delete(msg.id);
                    }}
                    data-testid="whatsapp-message"
                    data-message-id={msg.id}
                    data-direction={isOutgoing ? "outgoing" : "incoming"}
                    className={`flex ${isOutgoing ? "justify-start" : "justify-end"}`}
                  >
                    <div
                      className={`max-w-[82%] rounded-2xl px-3 py-2 shadow-sm transition-shadow ${
                        isOutgoing
                          ? "rounded-tr-sm bg-whatsapp-out text-foreground"
                          : "rounded-tl-sm bg-whatsapp-in text-foreground"
                      } ${isHighlighted ? "ring-2 ring-whatsapp-green" : ""}`}
                    >
                      {activeChat.isGroup && !isOutgoing && msg.from.length > 0 && (
                        <p
                          dir="auto"
                          data-testid="whatsapp-message-sender"
                          className={`mb-0.5 whitespace-pre-wrap text-[11px] font-bold ${senderToneClass(msg.from)}`}
                        >
                          {msg.from}
                        </p>
                      )}
                      {msg.text.length > 0 && (
                        <p
                          dir="auto"
                          data-testid="whatsapp-message-text"
                          className="whitespace-pre-wrap break-words text-[13px] leading-[1.55]"
                        >
                          {msg.text}
                        </p>
                      )}
                      {(msg.t.length > 0 || isOutgoing) && (
                        <div className="mt-1 flex items-center justify-end gap-1 text-[10px] text-foreground/60">
                          {msg.t.length > 0 && (
                            <span dir="auto" data-testid="whatsapp-message-time" className="whitespace-pre-wrap">
                              {msg.t}
                            </span>
                          )}
                          {isOutgoing && <CheckCheck className="h-3.5 w-3.5 text-whatsapp-read" />}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ))}
          <div ref={bottomRef} />
        </div>

        {/* Composer */}
        <form
          onSubmit={handleSend}
          className="flex items-center gap-2 border-t border-border bg-whatsapp-chrome px-3 py-2"
        >
          <input
            type="text"
            dir="auto"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="رسالة..."
            className="min-w-0 flex-1 rounded-full bg-foreground/10 px-3.5 py-2 text-[12.5px] text-foreground placeholder:text-foreground/45 focus:outline-none"
          />
          {draft.trim() ? (
            <button
              type="submit"
              aria-label="إرسال"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-whatsapp-green text-hardware"
            >
              <SendHorizontal className="h-4 w-4 rotate-180" />
            </button>
          ) : (
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-whatsapp-green/20 text-whatsapp-green">
              <Mic className="h-4 w-4" />
            </div>
          )}
        </form>
      </div>
    );
  }

  // Chats List View
  return (
    <div dir="rtl" className="phone-safe-screen flex h-full w-full flex-col bg-whatsapp-list text-foreground">
      <div className="px-4 pt-2 pb-2.5">
        <div className="flex items-center justify-between">
          <h1 className="text-[24px] font-bold">الدردشات</h1>
          <span dir="auto" className="rounded-full bg-whatsapp-green/20 px-2.5 py-0.5 text-[11px] font-semibold text-whatsapp-green">
            WhatsApp
          </span>
        </div>

        {data.statusText.length > 0 && (
          <p
            dir="auto"
            data-testid="whatsapp-status"
            className="mt-2 whitespace-pre-wrap rounded-xl bg-foreground/6 px-3 py-2 text-[12px] leading-relaxed text-foreground/80"
          >
            {data.statusText}
          </p>
        )}

        {/* Search Bar */}
        <div className="mt-2.5 flex items-center gap-2 rounded-xl bg-foreground/8 px-3 py-2">
          <Search className="h-4 w-4 text-foreground/45" />
          <input
            type="text"
            dir="auto"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="بحث في المحادثات..."
            className="min-w-0 flex-1 bg-transparent text-[12.5px] text-foreground placeholder:text-foreground/45 focus:outline-none"
          />
        </div>
      </div>

      <div className="no-scrollbar flex-1 divide-y divide-border overflow-y-auto px-2">
        {filteredChats.map((chat) => (
          <button
            key={chat.id}
            type="button"
            data-testid={`whatsapp-chat-row-${chat.id}`}
            onClick={() => {
              setChats((prev) =>
                prev.map((c) => (c.id === chat.id ? { ...c, unread: 0 } : c))
              );
              setShowMembers(false);
              setPinnedIndex(0);
              setActiveChatId(chat.id);
            }}
            className="flex w-full items-center gap-3 rounded-xl px-2.5 py-3 text-right transition hover:bg-foreground/6 active:bg-foreground/10"
          >
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-secondary text-foreground/85 shadow-sm">
              {chat.isGroup ? <Users className="h-5 w-5" /> : <User className="h-5 w-5" />}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                {chat.name.length > 0 && (
                  <span dir="auto" className="truncate whitespace-pre-wrap text-[14.5px] font-bold text-foreground">
                    {chat.name}
                  </span>
                )}
                {chat.lastTime.length > 0 && (
                  <span
                    dir="auto"
                    className={`shrink-0 whitespace-pre-wrap text-[11px] ${
                      chat.unread > 0 ? "font-semibold text-whatsapp-green" : "text-foreground/45"
                    }`}
                  >
                    {chat.lastTime}
                  </span>
                )}
              </div>
              <div className="mt-0.5 flex items-center justify-between gap-2">
                {chat.previewText.length > 0 ? (
                  <p dir="auto" className="truncate whitespace-pre-wrap text-[12.5px] text-foreground/65">
                    {chat.previewText}
                  </p>
                ) : (
                  <span />
                )}
                <div className="flex shrink-0 items-center gap-1.5">
                  {chat.pinned && (
                    <Pin data-testid={`whatsapp-chat-pin-${chat.id}`} className="h-3.5 w-3.5 text-foreground/45" />
                  )}
                  {chat.unread > 0 && (
                    <span className="font-display flex h-5 min-w-5 items-center justify-center rounded-full bg-whatsapp-green px-1.5 text-[11px] font-bold text-hardware tabular-nums">
                      {chat.unread}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}