import { Fragment, useEffect, useRef, useState } from "react";
import { ArrowLeft, Check, ChevronDown, Gift, Hash, Headphones, ListChecks, Lock, Megaphone, Mic, Pin, Plus, Settings, Smile, Sticker, Volume2 } from "lucide-react";
import serbIcon from "@/assets/serb-server-icon.png";
import holbertonIcon from "@/assets/holberton-server-icon.png";
import { Button } from "@/components/ui/button";
import { DISCORD_DATA, copyTextToClipboard, type ParsedDiscordChannel, type ParsedDiscordData } from "@/lib/discordData";
import { isFileOpened, type FileLink } from "@/lib/fileExperience";
interface DiscordAppProps {
  serverId?: string | undefined;
  channelId?: string | undefined;
  data?: ParsedDiscordData;
  onSelectRoute?: (link: FileLink) => void;
  onOpenLockedFile?: () => void;
}
function ServerIcon({ id, name }: { id: string; name: string }) {
  const src = id === "serb" ? serbIcon : id === "holberton" ? holbertonIcon : null;
  return src ? <img src={src} alt="" loading="lazy" decoding="async" draggable={false} className="h-full w-full object-contain" /> : <span dir="auto">{Array.from(name)[0] ?? ""}</span>;
}
function DiscordMark() {
  return <svg aria-hidden="true" viewBox="0 0 28 22" className="h-6 w-7 fill-current"><path d="M23 2a23 23 0 0 0-5-2l-.6 1.4a20 20 0 0 0-6.8 0L10 0a23 23 0 0 0-5 2C2 6 0 12 1 17a22 22 0 0 0 6 3l1.2-2-2-1a18 18 0 0 0 15.6 0l-2 1 1.2 2a22 22 0 0 0 6-3c1-5-1-11-4-15ZM9 14c-1.5 0-2.5-1.2-2.5-2.8S7.5 8.4 9 8.4s2.5 1.2 2.5 2.8S10.5 14 9 14Zm10 0c-1.5 0-2.5-1.2-2.5-2.8S17.5 8.4 19 8.4s2.5 1.2 2.5 2.8S20.5 14 19 14Z" /></svg>;
}
function ChannelIcon({ channel, locked = false }: { channel: ParsedDiscordChannel; locked?: boolean }) {
  const Icon = channel.kind === "voice" ? Volume2 : channel.kind === "rules" ? ListChecks : channel.kind === "announcement" ? Megaphone : Hash;
  return <span aria-hidden="true" className="relative flex h-5 w-5 shrink-0 items-center justify-center"><Icon className="h-5 w-5" />{locked && <Lock data-testid={`discord-channel-lock-${channel.id}`} className="absolute -bottom-1 -right-1 size-2.5! bg-discord-sidebar" />}</span>;
}
export function DiscordApp({ serverId, channelId, data = DISCORD_DATA, onSelectRoute, onOpenLockedFile }: DiscordAppProps) {
  const [fileOpened, setFileOpened] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showChat, setShowChat] = useState(true);
  const copyTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const activeServer = data.servers.find(s => s.id === serverId) ?? data.servers[0] ?? null;
  const requested = activeServer?.channels.find(c => c.id === channelId);
  const activeChannel = requested?.kind !== "voice" ? requested ?? activeServer?.channels.find(c => c.kind !== "voice") ?? null : null;
  useEffect(() => { const next = isFileOpened(); setFileOpened(prev => prev === next ? prev : next); });
  useEffect(() => {
    const sync = () => setFileOpened(isFileOpened());
    window.addEventListener("storage", sync); window.addEventListener("focus", sync); document.addEventListener("visibilitychange", sync);
    return () => { window.removeEventListener("storage", sync); window.removeEventListener("focus", sync); document.removeEventListener("visibilitychange", sync); clearTimeout(copyTimer.current); };
  }, []);
  useEffect(() => { clearTimeout(copyTimer.current); setCopied(false); }, [activeServer?.id, activeChannel?.id]);
  const selectChannel = (channel: ParsedDiscordChannel) => {
    if (channel.kind === "voice" || !activeServer) return;
    setShowChat(true);
    onSelectRoute?.({ server: activeServer.id, channel: channel.id });
  };
  const handleCopyInvite = async (url: string) => {
    if (!(await copyTextToClipboard(url))) { window.open(url, "_blank", "noopener"); return; }
    clearTimeout(copyTimer.current); setCopied(true); copyTimer.current = setTimeout(() => setCopied(false), 2000);
  };
  const invite = activeServer && !activeServer.inviteDisabled ? activeChannel?.copyInvite : null;
  const inviteBlock = () => invite && activeServer ? <div dir="ltr" data-testid="discord-invite-card" className="ml-11 max-w-[290px] rounded-lg bg-discord-rail p-3 text-left">
    <p className="text-[11px] font-bold uppercase tracking-wide text-discord-muted">You've been invited to join a server</p>
    <div className="mt-2 flex items-center gap-3">
      <div className="h-12 w-12 shrink-0 overflow-hidden rounded-2xl bg-discord-sidebar"><ServerIcon id={activeServer.id} name={activeServer.name} /></div>
      <p className="min-w-0 flex-1 truncate text-[15px] font-semibold"><bdi>{activeServer.name}</bdi></p>
      <a href={invite.url} target="_blank" rel="noopener" data-testid="discord-invite-join" className="shrink-0 rounded-md bg-[#248046] px-4 py-2 text-[13px] font-semibold text-white active:brightness-90">Join</a>
    </div>
    <Button variant="ios" size="unstyled" data-testid="discord-copy-invite" aria-label={invite.label} onClick={() => void handleCopyInvite(invite.url)} className="mt-2 min-h-8 text-[12px] font-medium text-ios-blue">{copied ? <Check data-testid="discord-copy-check" className="h-4 w-4" /> : <span dir="auto">{invite.label}</span>}</Button>
  </div> : null;
  const renderChannel = (channel: ParsedDiscordChannel) => {
    const locked = channel.locked || (channel.lockGated && !fileOpened);
    return <Button key={channel.id} variant="ios" size="unstyled" data-testid={`discord-channel-${channel.id}`} aria-label={channel.name} aria-current={channel.id === activeChannel?.id ? "page" : undefined} onClick={() => selectChannel(channel)} className={`relative flex min-h-9 w-full justify-start gap-2 rounded-md px-3 py-1.5 text-[14px] active:scale-[0.98] ${channel.id === activeChannel?.id ? "bg-discord-input" : "hover:bg-discord-input/60"} ${channel.unread ? "font-bold text-icon-paper" : "text-discord-muted"}`}>
      {channel.unread && <span className="absolute left-0 h-1 w-1 rounded-full bg-icon-paper" />}
      <ChannelIcon channel={channel} locked={locked} />
      <span dir="ltr" data-testid={`discord-channel-name-${channel.id}`} className="min-w-0 flex-1 truncate text-left whitespace-pre-line"><bdi dir="auto">{channel.name}</bdi></span>
      {channel.badge && <span dir="auto" data-testid={`discord-channel-badge-${channel.id}`} className="shrink-0 rounded-full bg-discord-blurple px-1.5 text-[10px] text-icon-paper">{channel.badge}</span>}
    </Button>;
  };
  return <div dir="ltr" data-testid="discord-app" className="phone-safe-screen discord-shell relative flex h-full w-full overflow-hidden bg-discord-chat text-icon-paper">
    <div className="discord-navigation flex min-h-0 w-full shrink-0" data-chat-open={showChat}>
      <nav className="no-scrollbar flex w-[72px] shrink-0 flex-col items-center gap-2 overflow-y-auto bg-discord-rail py-3">
        <Button variant="ios" size="unstyled" aria-label="Discord" onClick={() => setShowChat(false)} className="flex h-12 w-12 items-center justify-center rounded-[24px] bg-discord-sidebar text-icon-paper"><DiscordMark /></Button>
        <span className="my-1 h-0.5 w-8 bg-discord-input" />
        {data.servers.map(server => <div key={server.id} className="relative flex w-full justify-center">
          {server.id === activeServer?.id && <span className="absolute left-0 top-2 h-8 w-1 rounded-r-full bg-icon-paper" />}
          <Button variant="ios" size="unstyled" data-testid={`discord-server-${server.id}`} aria-label={server.name} onClick={() => { const first = server.channels.find(c => c.kind !== "voice"); setShowChat(false); if (first) onSelectRoute?.({ server: server.id, channel: first.id }); }} className={`h-12 w-12 overflow-hidden bg-discord-sidebar font-bold transition-all ${server.id === activeServer?.id ? "rounded-[16px] bg-discord-blurple" : "rounded-[24px] hover:rounded-[16px]"}`}><ServerIcon id={server.id} name={server.name} /></Button>
        </div>)}
      </nav>
      <aside className="flex min-w-0 flex-1 flex-col bg-discord-sidebar">
        {activeServer && <>
          <header className="flex min-h-12 shrink-0 items-center justify-between gap-2 border-b border-discord-rail px-4"><h1 dir="auto" className="truncate text-[16px] font-bold">{activeServer.name}</h1><ChevronDown className="h-4 w-4 shrink-0" /></header>
          <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto px-2 py-3">
            {activeServer.categories.length ? <>
              {activeServer.categories.map(category => <div key={category} className="mb-4"><div data-testid="discord-category" dir="auto" className="mb-1 flex items-center gap-1 px-1 text-[10px] font-semibold uppercase text-discord-muted"><ChevronDown className="h-3 w-3" />{category}</div>{activeServer.channels.filter(c => c.category === category).map(renderChannel)}</div>)}
              {activeServer.channels.filter(c => !activeServer.categories.includes(c.category)).map(renderChannel)}
            </> : activeServer.channels.map(renderChannel)}
          </div>
        </>}
        <div className="flex shrink-0 items-center gap-2 bg-discord-rail px-2 py-3">
          <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-discord-blurple"><DiscordMark /><span className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-discord-rail bg-ios-green" /></div>
          <div className="min-w-0 flex-1"><p dir="auto" className="w-fit max-w-full truncate text-[13px] font-semibold">{data.owner}</p><p className="text-[10px] text-discord-muted">Online</p></div>
          <div aria-hidden="true" className="flex gap-2 text-discord-muted"><Mic className="h-4 w-4" /><Headphones className="h-4 w-4" /><Settings className="h-4 w-4" /></div>
        </div>
      </aside>
    </div>
    {activeChannel && activeServer && <section data-testid="discord-chat-view" data-open={showChat} className="discord-chat-view absolute inset-0 flex min-h-0 flex-col bg-discord-chat">
      <header className="flex shrink-0 items-start gap-3 border-b border-discord-rail px-3 py-3">
        <Button variant="ios" size="unstyled" aria-label={activeServer.name} data-testid="discord-back" onClick={() => setShowChat(false)} className="mt-0.5 h-6 w-6 shrink-0 text-discord-muted"><ArrowLeft className="h-5 w-5" /></Button>
        <div className="min-w-0 flex-1"><p dir="ltr" data-testid="discord-active-channel" className="text-left text-[15px] font-bold whitespace-pre-line">{"# "}<bdi dir="auto">{activeChannel.name}</bdi></p>{activeChannel.topicText && <p dir="auto" data-testid="discord-channel-topic" className="mt-1 text-[11px] leading-relaxed whitespace-pre-line text-discord-muted">{activeChannel.topicText}</p>}</div>
      </header>
      {activeChannel.pinnedText && <div className="flex shrink-0 items-start gap-2 border-b border-discord-rail px-4 py-2 text-[12px]"><Pin data-testid="discord-pin-icon" className="h-4 w-4 shrink-0 text-discord-muted" /><div><span className="text-discord-muted">Pinned</span><p dir="auto" data-testid="discord-channel-pinned" className="whitespace-pre-line">{activeChannel.pinnedText}</p></div></div>}
      <div className="no-scrollbar min-h-0 flex-1 space-y-5 overflow-y-auto px-4 py-5">
        <div><div className="mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-discord-input"><ChannelIcon channel={activeChannel} /></div><h2 dir="ltr" className="text-left whitespace-pre-line break-words text-[23px] font-bold">Welcome to #<bdi dir="auto">{activeChannel.name}</bdi>!</h2><p dir="ltr" className="mt-2 text-left text-[13px] text-discord-muted">This is the start of the #<bdi dir="auto">{activeChannel.name}</bdi> channel.</p></div>
        {activeChannel.topicText && <div className="flex items-start gap-3"><div className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-discord-blurple"><ServerIcon id={activeServer.id} name={activeServer.name} /></div><div className="min-w-0"><p dir="auto" className="text-[13px] font-semibold">{activeServer.name}</p><p dir="auto" data-testid="discord-topic-message" className="mt-1 whitespace-pre-line text-[13px] leading-relaxed">{activeChannel.topicText}</p></div></div>}
        {activeChannel.lockGated && !fileOpened && activeChannel.lockedText && <Button variant="ios" size="unstyled" data-testid="discord-locked-text" onClick={() => onOpenLockedFile?.()} className="w-full justify-start rounded-lg bg-discord-sidebar p-3 text-start text-[13px] leading-relaxed"><span dir="auto" className="whitespace-pre-line">{activeChannel.lockedText}</span></Button>}
        {activeChannel.lockGated && fileOpened && <div className="space-y-4" data-testid="discord-unlocked-feed">{activeChannel.unlockedMessages.map((message, index) => <Fragment key={index}><div className="flex items-start gap-3"><div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-discord-blurple">{Array.from(data.owner)[0]}</div><div className="min-w-0 flex-1">{data.owner && <p dir="auto" data-testid="discord-message-author" className="text-[13px] font-bold">{data.owner}</p>}<p dir="auto" data-testid="discord-unlocked-message" className="mt-1 whitespace-pre-line text-[13px] leading-relaxed">{message}</p></div></div>{message === "سجّل هنا 👇" && inviteBlock()}</Fragment>)}{!activeChannel.unlockedMessages.includes("سجّل هنا 👇") && inviteBlock()}</div>}
      </div>
      <div aria-hidden="true" className="mx-3 mb-3 flex shrink-0 items-center gap-2 rounded-lg bg-discord-input px-3 py-3 text-discord-muted"><Plus className="h-5 w-5 shrink-0" /><span dir="ltr" className="min-w-0 flex-1 truncate text-left text-[12px]">Message #<bdi dir="auto">{activeChannel.name}</bdi></span><Gift className="h-4 w-4 shrink-0" /><span className="text-[9px] font-bold">GIF</span><Sticker className="h-4 w-4 shrink-0" /><Smile className="h-4 w-4 shrink-0" /></div>
    </section>}
  </div>;
}
