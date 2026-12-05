import { Fragment, useEffect, useRef, useState } from "react";
import { Check, Lock, Pin } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DISCORD_DATA,
  copyTextToClipboard,
  type ParsedDiscordData,
} from "@/lib/discordData";
import { isFileOpened, type FileLink } from "@/lib/fileExperience";

interface DiscordAppProps {
  serverId?: string | undefined;
  channelId?: string | undefined;
  data?: ParsedDiscordData;
  onSelectRoute?: (link: FileLink) => void;
  onOpenLockedFile?: () => void;
}

const INVITE_ANCHOR_TEXT = "سجّل هنا 👇";

export function DiscordApp({
  serverId,
  channelId,
  data = DISCORD_DATA,
  onSelectRoute,
  onOpenLockedFile,
}: DiscordAppProps) {
  const [fileOpened, setFileOpened] = useState(false);
  const [copied, setCopied] = useState(false);
  const copyTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    const next = isFileOpened();
    setFileOpened((prev) => (prev === next ? prev : next));
  });

  useEffect(() => {
    const sync = () => setFileOpened(isFileOpened());
    window.addEventListener("storage", sync);
    window.addEventListener("focus", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener("focus", sync);
      document.removeEventListener("visibilitychange", sync);
      clearTimeout(copyTimer.current);
    };
  }, []);

  const activeServer = data.servers.find((s) => s.id === serverId) ?? data.servers[0] ?? null;
  const activeChannel =
    activeServer?.channels.find((c) => c.id === channelId) ?? activeServer?.channels[0] ?? null;

  useEffect(() => {
    clearTimeout(copyTimer.current);
    setCopied(false);
  }, [activeServer?.id, activeChannel?.id]);

  const handleCopyInvite = async (url: string) => {
    const ok = await copyTextToClipboard(url);
    if (!ok) {
      window.open(url, "_blank", "noopener");
      return;
    }
    clearTimeout(copyTimer.current);
    setCopied(true);
    copyTimer.current = setTimeout(() => setCopied(false), 2000);
  };

  const ownerInitial = Array.from(data.owner)[0] ?? "";
  const invite =
    activeServer && !activeServer.inviteDisabled && activeChannel?.copyInvite
      ? activeChannel.copyInvite
      : null;
  const hasAnchorMessage = Boolean(
    activeChannel?.unlockedMessages.some((msg) => msg === INVITE_ANCHOR_TEXT),
  );

  const renderInviteBlock = () =>
    invite ? (
      <div className="flex flex-col items-start gap-2 pr-10">
        <Button
          variant="ios"
          size="unstyled"
          data-testid="discord-copy-invite"
          aria-label={invite.label}
          onClick={() => void handleCopyInvite(invite.url)}
          className="min-h-9 rounded-lg bg-discord-blurple px-4 py-2 text-[13px] font-semibold text-foreground transition hover:brightness-110 active:scale-[0.98]"
        >
          {copied ? (
            <Check
              size={16}
              className="h-4 w-4 text-foreground"
              data-testid="discord-copy-check"
              aria-hidden="true"
            />
          ) : (
            <span dir="auto">{invite.label}</span>
          )}
        </Button>
        <a
          href={invite.url}
          target="_blank"
          rel="noopener"
          dir="ltr"
          data-testid="discord-invite-url"
          className="break-all text-xs text-ios-blue underline underline-offset-2"
        >
          {invite.url}
        </a>
      </div>
    ) : null;

  return (
    <div
      dir="ltr"
      data-testid="discord-app"
      className="phone-safe-screen flex h-full w-full overflow-hidden bg-discord-chat text-foreground"
    >
      <nav className="no-scrollbar flex w-[54px] shrink-0 flex-col items-center gap-2.5 overflow-y-auto bg-discord-rail py-3">
        {data.servers.map((server) => {
          const active = server.id === activeServer?.id;
          const initial = Array.from(server.name)[0] ?? "";
          return (
            <div key={server.id} className="relative flex w-full items-center justify-center">
              {active && (
                <span className="absolute left-0 h-7 w-1 rounded-r-full bg-foreground" />
              )}
              <Button
                variant="ios"
                size="unstyled"
                data-testid={`discord-server-${server.id}`}
                aria-label={server.name}
                aria-current={active ? "page" : undefined}
                onClick={() => {
                  const firstChannel = server.channels[0]?.id;
                  if (firstChannel) onSelectRoute?.({ server: server.id, channel: firstChannel });
                }}
                className={`h-10 w-10 text-[15px] font-bold transition ${
                  active
                    ? "rounded-[14px] bg-discord-blurple text-foreground"
                    : "rounded-full bg-discord-sidebar text-foreground hover:rounded-[14px] hover:bg-discord-blurple/80"
                }`}
              >
                <span dir="auto">{initial}</span>
              </Button>
            </div>
          );
        })}
      </nav>

      <div dir="rtl" className="flex min-w-0 flex-1 flex-col overflow-hidden">
        {activeServer && (
          <section className="flex max-h-[44%] shrink-0 flex-col border-b border-border bg-discord-sidebar">
            <div className="border-b border-border px-3 py-2">
              <h1 dir="auto" className="truncate text-[14px] font-bold text-foreground">
                {activeServer.name}
              </h1>
            </div>
            <div className="no-scrollbar flex flex-col gap-0.5 overflow-y-auto p-1.5">
              {activeServer.channels.map((channel) => {
                const selected = channel.id === activeChannel?.id;
                const showLock = channel.lockGated && !fileOpened;
                return (
                  <Button
                    key={channel.id}
                    variant="ios"
                    size="unstyled"
                    data-testid={`discord-channel-${channel.id}`}
                    aria-current={selected ? "page" : undefined}
                    onClick={() =>
                      onSelectRoute?.({ server: activeServer.id, channel: channel.id })
                    }
                    className={`flex w-full items-center justify-between gap-2 rounded-md px-2.5 py-1 text-[13px] transition ${
                      selected
                        ? "bg-discord-input font-semibold text-foreground"
                        : "text-muted-foreground hover:bg-discord-chat/60 hover:text-foreground"
                    }`}
                  >
                    <span className="flex min-w-0 flex-1 items-center gap-1.5">
                      {showLock && (
                        <Lock
                          size={14}
                          className="h-3.5 w-3.5 shrink-0 text-muted-foreground"
                          data-testid={`discord-channel-lock-${channel.id}`}
                          aria-hidden="true"
                        />
                      )}
                      <span dir="auto" className="min-w-0 truncate text-start whitespace-pre-line">
                        {`# ${channel.name}`}
                      </span>
                    </span>
                    {channel.badge && (
                      <span
                        dir="auto"
                        data-testid={`discord-channel-badge-${channel.id}`}
                        className="shrink-0 rounded-full bg-discord-blurple px-1.5 py-0.5 text-[10px] font-semibold text-foreground"
                      >
                        {channel.badge}
                      </span>
                    )}
                  </Button>
                );
              })}
            </div>
          </section>
        )}

        {activeChannel && (
          <section className="flex min-h-0 flex-1 flex-col bg-discord-chat">
            <header className="shrink-0 border-b border-border px-3.5 py-2.5">
              <p
                dir="auto"
                data-testid="discord-active-channel"
                className="text-[14px] font-bold text-foreground whitespace-pre-line"
              >
                {`# ${activeChannel.name}`}
              </p>
              {activeChannel.topicText && (
                <p
                  dir="auto"
                  data-testid="discord-channel-topic"
                  className="mt-1 text-[12.5px] leading-relaxed text-muted-foreground whitespace-pre-line"
                >
                  {activeChannel.topicText}
                </p>
              )}
            </header>

            <div className="no-scrollbar flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-3.5 py-3">
              {activeChannel.pinnedText && (
                <div className="flex items-start gap-2 rounded-lg border border-border bg-discord-sidebar p-3">
                  <Pin
                    className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground"
                    data-testid="discord-pin-icon"
                    aria-hidden="true"
                  />
                  <p
                    dir="auto"
                    data-testid="discord-channel-pinned"
                    className="min-w-0 flex-1 text-[13.5px] leading-relaxed text-foreground whitespace-pre-line"
                  >
                    {activeChannel.pinnedText}
                  </p>
                </div>
              )}

              {activeChannel.lockGated && !fileOpened && activeChannel.lockedText && (
                <Button
                  variant="ios"
                  size="unstyled"
                  data-testid="discord-locked-text"
                  onClick={() => onOpenLockedFile?.()}
                  className="w-full justify-start rounded-lg border border-border bg-discord-sidebar p-3.5 text-start text-[13.5px] leading-relaxed text-foreground whitespace-pre-line transition hover:bg-discord-input"
                >
                  <span dir="auto" className="w-full whitespace-pre-line">
                    {activeChannel.lockedText}
                  </span>
                </Button>
              )}

              {activeChannel.lockGated && fileOpened && (
                <div className="flex flex-col gap-3.5" data-testid="discord-unlocked-feed">
                  {activeChannel.unlockedMessages.map((msg, index) => (
                    <Fragment key={index}>
                      <div className="flex items-start gap-2.5">
                        <div
                          aria-hidden="true"
                          className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-discord-blurple text-[12px] font-bold text-foreground"
                        >
                          {ownerInitial}
                        </div>
                        <div className="min-w-0 flex-1">
                          {data.owner && (
                            <p
                              dir="auto"
                              data-testid="discord-message-author"
                              className="text-[13px] font-bold text-foreground"
                            >
                              {data.owner}
                            </p>
                          )}
                          <p
                            dir="auto"
                            data-testid="discord-unlocked-message"
                            className="mt-0.5 text-[13.5px] leading-relaxed text-foreground whitespace-pre-line"
                          >
                            {msg}
                          </p>
                        </div>
                      </div>
                      {msg === INVITE_ANCHOR_TEXT && renderInviteBlock()}
                    </Fragment>
                  ))}
                  {!hasAnchorMessage && renderInviteBlock()}
                </div>
              )}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}