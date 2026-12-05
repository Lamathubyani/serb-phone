import { useEffect, useRef, useState } from "react";
import {
  ChevronDown,
  Hash,
  Menu,
  PlusCircle,
  SendHorizontal,
  Smile,
  Users,
  X,
} from "lucide-react";
import {
  DISCORD_CHANNELS,
  DISCORD_SERVER_NAME,
  TEAM_LIST,
  TEAM_MEMBERS,
} from "@/data/serbData";
import type { DiscordChannel, DiscordMessage } from "@/types/iphone";

interface DiscordAppProps {
  initialChannelId?: string | undefined;
}

export function DiscordApp({ initialChannelId }: DiscordAppProps) {
  const [channels, setChannels] = useState<DiscordChannel[]>(() =>
    DISCORD_CHANNELS.map((c) => ({
      ...c,
      messages: c.messages.map((m) =>
        m.reactions
          ? { ...m, reactions: m.reactions.map((r) => ({ ...r })) }
          : { ...m }
      ),
    }))
  );
  const [activeChannelId, setActiveChannelId] = useState<string | null>(
    initialChannelId ?? DISCORD_CHANNELS[0]?.id ?? null
  );
  const [drawer, setDrawer] = useState<"none" | "channels" | "members">("none");
  const [draft, setDraft] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (initialChannelId) setActiveChannelId(initialChannelId);
  }, [initialChannelId]);

  const activeChannel: DiscordChannel | null =
    channels.find((c) => c.id === activeChannelId) ?? channels[0] ?? null;

  const categories = Array.from(new Set(channels.map((c) => c.category)));

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [activeChannelId, activeChannel?.messages.length]);

  const toggleReaction = (msgId: string, emoji: string) => {
    if (!activeChannel) return;
    setChannels((prev) =>
      prev.map((ch) => {
        if (ch.id !== activeChannel.id) return ch;
        return {
          ...ch,
          messages: ch.messages.map((m) => {
            if (m.id !== msgId) return m;
            const list = m.reactions ?? [];
            const exists = list.find((r) => r.emoji === emoji);
            if (exists) {
              return {
                ...m,
                reactions: list.map((r) =>
                  r.emoji === emoji
                    ? { ...r, reacted: !r.reacted, count: r.reacted ? r.count - 1 : r.count + 1 }
                    : r
                ),
              };
            }
            return { ...m, reactions: [...list, { emoji, count: 1, reacted: true }] };
          }),
        };
      })
    );
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeChannel) return;
    const text = draft.trim();
    if (!text) return;
    const newMsg: DiscordMessage = {
      id: `user-${Date.now()}`,
      authorId: "saud",
      timestamp: "",
      content: text,
    };
    setChannels((prev) =>
      prev.map((ch) =>
        ch.id === activeChannel.id ? { ...ch, messages: [...ch.messages, newMsg] } : ch
      )
    );
    setDraft("");
  };

  return (
    <div className="phone-safe-screen relative flex h-full w-full flex-col bg-discord-chat text-[#F2F3F5]">
      {/* Top Discord Mobile Channel Header */}
      <div className="flex items-center justify-between border-b border-black/25 bg-discord-sidebar px-3 py-2.5">
        <div className="flex min-w-0 items-center gap-2">
          <button
            type="button"
            onClick={() => setDrawer(drawer === "channels" ? "none" : "channels")}
            aria-label="قائمة القنوات"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#B5BAC1] transition hover:bg-white/10 hover:text-white"
          >
            <Menu className="h-5 w-5" />
          </button>
          <Hash className="h-4 w-4 shrink-0 text-[#80848E]" />
          <div className="min-w-0">
            <p dir="auto" className="font-display truncate text-[14px] font-bold leading-tight text-white">
              {activeChannel ? activeChannel.name : DISCORD_SERVER_NAME}
            </p>
            {activeChannel && (
              <p dir="auto" className="truncate text-[10.5px] text-[#949BA4]">
                {DISCORD_SERVER_NAME}
              </p>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={() => setDrawer(drawer === "members" ? "none" : "members")}
          aria-label="أعضاء السيرفر"
          className="flex h-8 items-center gap-1 rounded-lg bg-white/5 px-2.5 text-[11.5px] font-medium text-[#DBDEE1] transition hover:bg-white/12"
        >
          <Users className="h-4 w-4" />
          <span className="font-display tabular-nums">{TEAM_LIST.length}</span>
        </button>
      </div>

      {/* Quick Channel Pills Bar */}
      {channels.length > 0 && (
        <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto border-b border-black/20 bg-discord-rail/70 px-3 py-1.5">
          {channels.map((ch) => {
            const active = ch.id === activeChannel?.id;
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => setActiveChannelId(ch.id)}
                dir="auto"
                className={`font-display flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium transition ${
                  active
                    ? "bg-discord-blurple text-white shadow-sm"
                    : "bg-white/6 text-[#B5BAC1] hover:bg-white/12 hover:text-white"
                }`}
              >
                <span>#</span>
                <span>{ch.name}</span>
                {!active && ch.unread ? (
                  <span className="mr-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-ios-red px-1 text-[9.5px] font-bold text-white">
                    {ch.unread}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      )}

      {/* Messages Feed */}
      <div ref={scrollRef} className="no-scrollbar flex-1 space-y-3.5 overflow-y-auto px-3.5 py-3">
        {activeChannel && (
          <>
            <div className="rounded-xl border border-white/6 bg-discord-sidebar/55 p-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-discord-rail ring-1 ring-white/10">
                  <Hash className="h-5 w-5 text-[#B5BAC1]" />
                </div>
                <div className="min-w-0">
                  <p dir="auto" className="font-display text-[14px] font-bold text-white">
                    #{activeChannel.name}
                  </p>
                  {activeChannel.topic && (
                    <p dir="auto" className="text-[11px] text-[#949BA4]">{activeChannel.topic}</p>
                  )}
                </div>
              </div>
            </div>

            {activeChannel.messages.map((msg, idx) => {
              const author = TEAM_MEMBERS[msg.authorId];
              const prev = activeChannel.messages[idx - 1];
              const grouped = Boolean(prev && prev.authorId === msg.authorId && !msg.replyTo);

              return (
                <div key={msg.id} className={grouped ? "pr-11 -mt-2" : ""}>
                  {msg.replyTo && (
                    <div className="mb-1 mr-9 flex items-center gap-1.5 text-[11px] text-[#949BA4]">
                      <span className="h-2.5 w-4 rounded-tr-md border-t border-r border-[#4E5058]" />
                      <span dir="auto" className="font-semibold text-[#DBDEE1]">{msg.replyTo.authorName}</span>
                      <span dir="auto" className="truncate">{msg.replyTo.preview}</span>
                    </div>
                  )}

                  <div className="flex items-start gap-2.5">
                    {!grouped && (
                      <div
                        className={`relative mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${author?.avatarBg ?? "from-discord-blurple to-discord-rail"} text-[13px] font-bold text-white shadow-sm`}
                      >
                        {author?.initials ?? msg.authorId.slice(0, 1)}
                        {author && (
                          <span
                            className={`absolute -bottom-0.5 -left-0.5 h-3 w-3 rounded-full border-2 border-discord-chat ${
                              author.status === "online" ? "bg-[#23A55A]" : "bg-[#F0B232]"
                            }`}
                          />
                        )}
                      </div>
                    )}

                    <div className="min-w-0 flex-1">
                      {!grouped && (
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span dir="auto" className="text-[13.5px] font-bold text-white">{author?.name ?? msg.authorId}</span>
                          {author?.roleBadge && (
                            <span dir="auto" className="font-display rounded bg-discord-blurple/25 px-1.5 py-[1px] text-[9.5px] font-semibold text-[#C9CDFB]">
                              {author.roleBadge}
                            </span>
                          )}
                          {msg.timestamp && (
                            <span dir="auto" className="text-[10.5px] text-[#949BA4]">{msg.timestamp}</span>
                          )}
                        </div>
                      )}

                      <p dir="auto" className="mt-0.5 text-[13px] leading-[1.6] text-[#DBDEE1]">{msg.content}</p>

                      {msg.reactions && msg.reactions.length > 0 && (
                        <div className="mt-1.5 flex flex-wrap gap-1.5">
                          {msg.reactions.map((r) => (
                            <button
                              key={r.emoji}
                              type="button"
                              onClick={() => toggleReaction(msg.id, r.emoji)}
                              className={`inline-flex items-center gap-1 rounded-lg border px-2 py-0.5 text-[11.5px] transition ${
                                r.reacted
                                  ? "border-discord-blurple bg-discord-blurple/25 text-white"
                                  : "border-white/8 bg-discord-sidebar text-[#B5BAC1] hover:border-white/20"
                              }`}
                            >
                              <span>{r.emoji}</span>
                              <span className="font-display text-[11px] font-semibold tabular-nums">
                                {r.count}
                              </span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </>
        )}
      </div>

      {/* Discord Composer */}
      <form
        onSubmit={handleSend}
        className="mx-3 mt-1 flex items-center gap-2 rounded-full bg-discord-input px-3 py-2"
      >
        <PlusCircle className="h-5 w-5 shrink-0 text-[#B5BAC1]" />
        <input
          type="text"
          dir="auto"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={activeChannel ? `#${activeChannel.name}` : ""}
          disabled={!activeChannel}
          className="min-w-0 flex-1 bg-transparent text-[12.5px] text-white placeholder:text-[#949BA4] focus:outline-none"
        />
        <Smile className="h-4.5 w-4.5 shrink-0 text-[#B5BAC1]" />
        {draft.trim() ? (
          <button
            type="submit"
            aria-label="إرسال"
            className="flex h-7 w-7 items-center justify-center rounded-full bg-discord-blurple text-white"
          >
            <SendHorizontal className="h-3.5 w-3.5 rotate-180" />
          </button>
        ) : null}
      </form>

      {/* Slide-over Server & Channels Drawer */}
      {drawer === "channels" && (
        <div
          className="phone-safe-screen absolute inset-0 z-30 flex bg-black/60"
          onClick={() => setDrawer("none")}
        >
          <div
            className="flex h-full w-[84%] overflow-hidden bg-discord-sidebar shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Server Rail */}
            <div className="flex w-14 flex-col items-center gap-3 bg-discord-rail py-3">
              <div className="relative flex h-11 w-11 items-center justify-center rounded-2xl bg-discord-blurple/25 text-[14px] font-bold text-white ring-2 ring-discord-blurple">
                <span>{DISCORD_SERVER_NAME.slice(0, 1)}</span>
                <span className="absolute -right-2 h-6 w-1 rounded-l-full bg-white" />
              </div>
            </div>

            {/* Channels List */}
            <div className="no-scrollbar flex flex-1 flex-col overflow-y-auto p-3">
              <div className="flex items-center justify-between border-b border-white/8 pb-2.5">
                <div>
                  <p dir="auto" className="font-display text-[15px] font-bold text-white">{DISCORD_SERVER_NAME}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setDrawer("none")}
                  className="rounded-lg p-1 text-[#949BA4] hover:bg-white/10 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-3 space-y-4">
                {categories.map((cat) => (
                  <div key={cat}>
                    <div className="mb-1 flex items-center gap-1 text-[11px] font-bold text-[#949BA4]">
                      <ChevronDown className="h-3 w-3" />
                      <span dir="auto">{cat}</span>
                    </div>
                    <div className="space-y-0.5">
                      {channels
                        .filter((c) => c.category === cat)
                        .map((ch) => (
                          <button
                            key={ch.id}
                            type="button"
                            onClick={() => {
                              setActiveChannelId(ch.id);
                              setDrawer("none");
                            }}
                            className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-right transition ${
                              ch.id === activeChannel?.id
                                ? "bg-white/12 text-white"
                                : "text-[#949BA4] hover:bg-white/6 hover:text-[#DBDEE1]"
                            }`}
                          >
                            <span dir="auto" className="font-display flex items-center gap-1.5 text-[13px] font-medium">
                              <Hash className="h-3.5 w-3.5 text-[#80848E]" />
                              {ch.name}
                            </span>
                            {ch.unread ? (
                              <span className="font-display rounded-full bg-ios-red px-1.5 text-[10px] font-bold text-white">
                                {ch.unread}
                              </span>
                            ) : null}
                          </button>
                        ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Slide-over Online Members Drawer */}
      {drawer === "members" && (
        <div
          className="phone-safe-screen absolute inset-0 z-30 flex justify-end bg-black/60"
          onClick={() => setDrawer("none")}
        >
          <div
            className="no-scrollbar flex h-full w-[78%] flex-col overflow-y-auto bg-discord-sidebar p-3.5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/8 pb-2.5">
              <span dir="auto" className="text-[13.5px] font-bold text-white">
                {DISCORD_SERVER_NAME} ({TEAM_LIST.length})
              </span>
              <button
                type="button"
                onClick={() => setDrawer("none")}
                className="rounded-lg p-1 text-[#949BA4] hover:bg-white/10"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-3 space-y-2.5">
              {TEAM_LIST.map((member) => (
                <div key={member.id} className="flex items-center gap-2.5 rounded-xl bg-white/4 p-2">
                  <div
                    className={`relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${member.avatarBg} text-[13px] font-bold text-white`}
                  >
                    {member.initials}
                    <span
                      className={`absolute -bottom-0.5 -left-0.5 h-3 w-3 rounded-full border-2 border-discord-sidebar ${
                        member.status === "online" ? "bg-[#23A55A]" : "bg-[#F0B232]"
                      }`}
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span dir="auto" className="text-[13px] font-bold text-white">{member.name}</span>
                      {member.roleBadge && (
                        <span dir="auto" className="font-display rounded bg-discord-blurple/25 px-1.5 text-[9.5px] font-semibold text-[#C9CDFB]">
                          {member.roleBadge}
                        </span>
                      )}
                    </div>
                    {member.customStatus && (
                      <p dir="auto" className="truncate text-[11px] text-[#949BA4]">{member.customStatus}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}