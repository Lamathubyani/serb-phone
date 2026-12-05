import { useEffect, useRef, useState } from "react";
import {
  CheckCheck,
  ChevronRight,
  Mic,
  Pause,
  Phone,
  Pin,
  Play,
  Search,
  SendHorizontal,
  Video,
} from "lucide-react";
import { WHATSAPP_CHATS } from "@/data/serbData";
import type { WhatsAppChat, WhatsAppMessage } from "@/types/iphone";

interface WhatsAppAppProps {
  initialChatId?: string | undefined;
}

export function WhatsAppApp({ initialChatId }: WhatsAppAppProps) {
  const [chats, setChats] = useState<WhatsAppChat[]>(() =>
    WHATSAPP_CHATS.map((c) => ({ ...c, messages: c.messages.map((m) => ({ ...m })) }))
  );
  const [activeChatId, setActiveChatId] = useState<string | null>(initialChatId ?? null);
  const [query, setQuery] = useState("");
  const [draft, setDraft] = useState("");
  const [playingVoiceId, setPlayingVoiceId] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (initialChatId) setActiveChatId(initialChatId);
  }, [initialChatId]);

  const activeChat = chats.find((c) => c.id === activeChatId) ?? null;

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeChatId, activeChat?.messages.length]);

  const filteredChats = chats.filter(
    (c) =>
      !query.trim() ||
      c.name.includes(query.trim()) ||
      c.messages.some((m) => m.text?.includes(query.trim()))
  );

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeChat || !draft.trim()) return;
    const msg: WhatsAppMessage = {
      id: `wa-${Date.now()}`,
      sender: "saud",
      text: draft.trim(),
      timestamp: "",
      read: true,
    };
    setChats((prev) =>
      prev.map((c) =>
        c.id === activeChat.id
          ? { ...c, unread: 0, messages: [...c.messages, msg] }
          : c
      )
    );
    setDraft("");
  };

  if (activeChat) {
    return (
      <div className="phone-safe-screen flex h-full w-full flex-col bg-whatsapp-bg text-white">
        {/* Chat Header */}
        <div className="flex items-center justify-between border-b border-white/8 bg-[#1B242B] px-3 py-2.5">
          <div className="flex min-w-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveChatId(null)}
              aria-label="العودة للمحادثات"
              className="flex h-8 w-8 items-center justify-center rounded-full text-ios-blue hover:bg-white/8"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
            <div
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${activeChat.avatarTone} text-[14px] font-bold`}
            >
              {activeChat.avatarText}
            </div>
            <div className="min-w-0">
              <p dir="auto" className="truncate text-[14px] font-bold leading-tight">{activeChat.name}</p>
              {activeChat.subtitle && (
                <p dir="auto" className="truncate text-[10.5px] text-white/60">{activeChat.subtitle}</p>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2.5 text-ios-blue">
            <Video className="h-4.5 w-4.5" />
            <Phone className="h-4 w-4" />
          </div>
        </div>

        {/* Messages Canvas */}
        <div className="no-scrollbar flex-1 space-y-2.5 overflow-y-auto px-3 py-3">
          {activeChat.messages.map((msg) => {
            const isSaud = msg.sender === "saud";
            return (
              <div
                key={msg.id}
                className={`flex ${isSaud ? "justify-start" : "justify-end"}`}
              >
                <div
                  className={`max-w-[82%] rounded-2xl px-3 py-2 shadow-sm ${
                    isSaud
                      ? "rounded-tr-sm bg-whatsapp-out text-white"
                      : "rounded-tl-sm bg-whatsapp-in text-white/95"
                  }`}
                >
                  {msg.senderName && (
                    <p dir="auto" className={`mb-0.5 text-[11px] font-bold ${msg.senderColor ?? "text-serb-cyan"}`}>
                      {msg.senderName}
                    </p>
                  )}

                  {msg.voiceDuration ? (
                    <div className="flex items-center gap-2.5 py-0.5">
                      <button
                        type="button"
                        onClick={() =>
                          setPlayingVoiceId((cur) => (cur === msg.id ? null : msg.id))
                        }
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-whatsapp-green text-black"
                      >
                        {playingVoiceId === msg.id ? (
                          <Pause className="h-3.5 w-3.5" />
                        ) : (
                          <Play className="h-3.5 w-3.5 fill-current" />
                        )}
                      </button>
                      <div className="flex flex-1 flex-col gap-1">
                        <div className="flex items-end gap-[2px] h-4">
                          {[4, 10, 7, 14, 9, 13, 6, 12, 8, 15, 10, 5, 11, 8, 6].map((h, i) => (
                            <span
                              key={i}
                              className={`w-[2.5px] rounded-full transition-colors ${
                                playingVoiceId === msg.id && i < 9
                                  ? "bg-whatsapp-green"
                                  : "bg-white/45"
                              }`}
                              style={{ height: `${h}px` }}
                            />
                          ))}
                        </div>
                        <span dir="auto" className="font-display text-[10px] text-white/70 tabular-nums">
                          {msg.voiceDuration} · {msg.text}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <p dir="auto" className="text-[13px] leading-[1.55]">{msg.text}</p>
                  )}

                  {(msg.timestamp || isSaud) && (
                    <div className="mt-1 flex items-center justify-end gap-1 text-[10px] text-white/60">
                      {msg.timestamp && <span dir="auto">{msg.timestamp}</span>}
                      {isSaud && (
                        <CheckCheck
                          className={`h-3.5 w-3.5 ${msg.read ? "text-[#53BDEB]" : "text-white/50"}`}
                        />
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
          <div ref={bottomRef} />
        </div>

        {/* Composer */}
        <form
          onSubmit={handleSend}
          className="flex items-center gap-2 border-t border-white/8 bg-[#1B242B] px-3 py-2"
        >
          <input
            type="text"
            dir="auto"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="رسالة..."
            className="min-w-0 flex-1 rounded-full bg-white/10 px-3.5 py-2 text-[12.5px] text-white placeholder:text-white/45 focus:outline-none"
          />
          {draft.trim() ? (
            <button
              type="submit"
              aria-label="إرسال"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-whatsapp-green text-black"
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
    <div className="phone-safe-screen flex h-full w-full flex-col bg-[#0F171C] text-white">
      <div className="px-4 pt-2 pb-2.5">
        <div className="flex items-center justify-between">
          <h1 className="text-[24px] font-bold">الدردشات</h1>
          <span dir="auto" className="rounded-full bg-whatsapp-green/20 px-2.5 py-0.5 text-[11px] font-semibold text-whatsapp-green">
            WhatsApp
          </span>
        </div>

        {/* Search Bar */}
        <div className="mt-2.5 flex items-center gap-2 rounded-xl bg-white/8 px-3 py-2">
          <Search className="h-4 w-4 text-white/45" />
          <input
            type="text"
            dir="auto"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="بحث في المحادثات..."
            className="min-w-0 flex-1 bg-transparent text-[12.5px] text-white placeholder:text-white/45 focus:outline-none"
          />
        </div>
      </div>

      <div className="no-scrollbar flex-1 divide-y divide-white/6 overflow-y-auto px-2">
        {filteredChats.map((chat) => {
          const lastMsg = chat.messages[chat.messages.length - 1];
          return (
            <button
              key={chat.id}
              type="button"
              onClick={() => {
                setChats((prev) =>
                  prev.map((c) => (c.id === chat.id ? { ...c, unread: 0 } : c))
                );
                setActiveChatId(chat.id);
              }}
              className="flex w-full items-center gap-3 rounded-xl px-2.5 py-3 text-right transition hover:bg-white/6 active:bg-white/10"
            >
              <div
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${chat.avatarTone} text-[17px] font-bold shadow-sm`}
              >
                {chat.avatarText}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span dir="auto" className="truncate text-[14.5px] font-bold text-white">{chat.name}</span>
                  {chat.lastTime && (
                    <span
                      dir="auto"
                      className={`shrink-0 text-[11px] ${
                        chat.unread > 0 ? "font-semibold text-whatsapp-green" : "text-white/45"
                      }`}
                    >
                      {chat.lastTime}
                    </span>
                  )}
                </div>
                <div className="mt-0.5 flex items-center justify-between gap-2">
                  <p dir="auto" className="truncate text-[12.5px] text-white/65">
                    {lastMsg?.sender === "saud" ? "أنت: " : lastMsg?.senderName ? `${lastMsg.senderName}: ` : ""}
                    {lastMsg?.text ?? ""}
                  </p>
                  <div className="flex shrink-0 items-center gap-1.5">
                    {chat.pinned && <Pin className="h-3 w-3 text-white/40" />}
                    {chat.unread > 0 && (
                      <span className="font-display flex h-5 min-w-5 items-center justify-center rounded-full bg-whatsapp-green px-1.5 text-[11px] font-bold text-black tabular-nums">
                        {chat.unread}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}