import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import rawData from "@/data/lost-phone-data.json";
import { DiscordApp } from "@/components/apps/DiscordApp";
import { parseDiscordData } from "@/lib/discordData";
import { LOCKED_FILE, markFileOpened, resetFileExperience } from "@/lib/fileExperience";

beforeEach(() => {
  vi.useFakeTimers();
  resetFileExperience();
});

afterEach(() => {
  cleanup();
  resetFileExperience();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("Discord app", () => {
  it("keeps Arabic channel names left-aligned beside their icons in both servers", () => {
    const view = render(<DiscordApp serverId="serb" channelId="announce" />);
    for (const id of ["announce", "morning", "evening", "welcome"]) {
      const name = screen.getByTestId(`discord-channel-name-${id}`);
      expect(name).toHaveClass("text-left");
      expect(name).not.toHaveClass("text-right", "text-start");
      expect(name).toHaveAttribute("dir", "ltr");
      expect(name.querySelector("bdi")).toHaveAttribute("dir", "auto");
    }
    expect(screen.getByTestId("discord-active-channel")).toHaveClass("text-left");
    expect(screen.getByTestId("discord-active-channel")).toHaveAttribute("dir", "ltr");
    view.rerender(<DiscordApp serverId="holberton" channelId="انجازات-طويقيين" />);
    expect(screen.getByTestId("discord-channel-name-انجازات-طويقيين")).toHaveClass("text-left");
  });

  it("shows lockedText when the file is unopened and unlocked messages + copy button when opened", async () => {
    const serb = rawData.discord.servers.find((s) => s.id === "serb");
    const announce = serb?.channels.find((c) => c.id === "announce");
    if (!announce || !("lockedText" in announce) || !("unlocked" in announce)) {
      throw new Error("Populated serb/announce channel required");
    }

    const openLocked = vi.fn();
    const view = render(
      <DiscordApp serverId="serb" channelId="announce" onOpenLockedFile={openLocked} />,
    );

    expect(screen.getByTestId("discord-channel-lock-announce")).toBeInTheDocument();
    const lockedBtn = screen.getByTestId("discord-locked-text");
    expect(lockedBtn.textContent).toBe(announce.lockedText.text);
    expect(screen.queryByTestId("discord-unlocked-feed")).not.toBeInTheDocument();

    fireEvent.click(lockedBtn);
    expect(openLocked).toHaveBeenCalledTimes(1);

    if (!LOCKED_FILE) throw new Error("Populated locked file required");
    markFileOpened(LOCKED_FILE);

    // Re-checking on render/mount shows unlocked state immediately
    view.rerender(
      <DiscordApp serverId="serb" channelId="announce" onOpenLockedFile={openLocked} />,
    );

    expect(screen.queryByTestId("discord-channel-lock-announce")).not.toBeInTheDocument();
    expect(screen.queryByTestId("discord-locked-text")).not.toBeInTheDocument();

    const messageEls = screen.getAllByTestId("discord-unlocked-message");
    const messages = messageEls.map((el) => el.textContent);
    expect(messages).toEqual(announce.unlocked.messages.map((m) => m.text));
    expect(messages).toHaveLength(3);

    const authors = screen.getAllByTestId("discord-message-author").map((el) => el.textContent);
    expect(authors).toEqual([rawData.lock.owner, rawData.lock.owner, rawData.lock.owner]);

    const copyBtn = screen.getByTestId("discord-copy-invite");
    expect(copyBtn.textContent).toBe(announce.unlocked.copyInvite.label);

    // Invite button appears after «سجّل هنا 👇» and before «فكرة الجوال: لمياء ولمى 🤍»
    const secondMsg = messageEls[1];
    const thirdMsg = messageEls[2];
    if (!secondMsg || !thirdMsg) throw new Error("Expected 3 unlocked messages");
    expect(secondMsg.compareDocumentPosition(copyBtn) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(copyBtn.compareDocumentPosition(thirdMsg) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();

    // Discord-style invite card: server name and a Join link to the exact invite URL, no invented counts
    const card = screen.getByTestId("discord-invite-card");
    expect(card.textContent).toContain("You've been invited to join a server");
    expect(card.textContent).not.toMatch(/Online|Members/);
    const join = screen.getByTestId("discord-invite-join");
    expect(join).toHaveAttribute("href", announce.unlocked.copyInvite.url);
    expect(join).toHaveAttribute("target", "_blank");
    expect(join).toHaveAttribute("rel", "noopener");
    expect(join.textContent).toBe("Join");

    // Copy button copies URL and swaps label for check icon only for 2s
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText },
    });
    await act(async () => {
      fireEvent.click(copyBtn);
    });
    expect(writeText).toHaveBeenCalledWith(announce.unlocked.copyInvite.url);
    expect(screen.getByTestId("discord-copy-check")).toBeInTheDocument();
    expect(copyBtn.textContent).toBe("");

    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(screen.queryByTestId("discord-copy-check")).not.toBeInTheDocument();
    expect(copyBtn.textContent).toBe(announce.unlocked.copyInvite.label);

    // Falls back to textarea + execCommand when navigator.clipboard fails
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText: vi.fn().mockRejectedValue(new Error("denied")) },
    });
    const execCommand = vi.fn().mockReturnValue(true);
    Object.defineProperty(document, "execCommand", { configurable: true, value: execCommand });
    await act(async () => {
      fireEvent.click(copyBtn);
    });
    expect(execCommand).toHaveBeenCalledWith("copy");
    expect(screen.getByTestId("discord-copy-check")).toBeInTheDocument();
    expect(copyBtn.textContent).toBe("");

    // Falls back to opening copyInvite.url in a new tab when both clipboard and execCommand fail
    act(() => {
      vi.advanceTimersByTime(2000);
    });
    const openSpy = vi.spyOn(window, "open").mockReturnValue(null);
    Object.defineProperty(document, "execCommand", {
      configurable: true,
      value: vi.fn().mockReturnValue(false),
    });
    await act(async () => {
      fireEvent.click(copyBtn);
    });
    expect(openSpy).toHaveBeenCalledWith(announce.unlocked.copyInvite.url, "_blank", "noopener");
    expect(copyBtn.textContent).toBe(announce.unlocked.copyInvite.label);
  });

  it("renders every serb and holberton channel name exactly and respects badges and routes", () => {
    const onSelectRoute = vi.fn();
    const serb = rawData.discord.servers.find((s) => s.id === "serb");
    const holberton = rawData.discord.servers.find((s) => s.id === "holberton");
    if (!serb || !holberton) throw new Error("Populated serb and holberton servers required");

    const view = render(
      <DiscordApp serverId="serb" channelId="welcome" onSelectRoute={onSelectRoute} />,
    );

    for (const ch of serb.channels) {
      const el = screen.getByTestId(`discord-channel-${ch.id}`);
      expect(screen.getByTestId(`discord-channel-name-${ch.id}`).textContent).toBe(ch.name);
      if ("badge" in ch && typeof ch.badge === "string") {
        expect(screen.getByTestId(`discord-channel-badge-${ch.id}`).textContent).toBe(ch.badge);
      }
    }

    fireEvent.click(screen.getByTestId("discord-server-holberton"));
    expect(onSelectRoute).toHaveBeenCalledWith({ server: "holberton", channel: "welcome" });

    view.rerender(
      <DiscordApp serverId="holberton" channelId="announcements" onSelectRoute={onSelectRoute} />,
    );

    for (const ch of holberton.channels) {
      const el = screen.getByTestId(`discord-channel-${ch.id}`);
      expect(el.textContent).toBe(ch.name);
    }
    expect(screen.queryByTestId("discord-copy-invite")).not.toBeInTheDocument();
    expect(screen.queryByTestId("discord-invite-card")).not.toBeInTheDocument();

    // Pinned message renders with pin icon
    view.rerender(<DiscordApp serverId="serb" channelId="morning" onSelectRoute={onSelectRoute} />);
    expect(screen.getByTestId("discord-pin-icon")).toBeInTheDocument();
    expect(screen.getByTestId("discord-channel-pinned").textContent).toBe("الاثنين والثلوث");
  });

  it("keeps the line break in the holberton announcements topic and hides internal fields", () => {
    const holberton = rawData.discord.servers.find((s) => s.id === "holberton");
    const announcements = holberton?.channels.find((c) => c.id === "announcements");
    if (!announcements || !("topic" in announcements)) {
      throw new Error("Populated holberton/announcements topic required");
    }

    const { container } = render(<DiscordApp serverId="holberton" channelId="announcements" />);
    const topic = screen.getByTestId("discord-channel-topic");
    expect(topic.textContent).toBe(announcements.topic.text);
    expect(topic.textContent).toContain("\n");
    expect(topic.className).toContain("whitespace-pre-line");
    expect(topic).toHaveAttribute("dir", "auto");
    expect(container.textContent).not.toContain("draft:");
    expect(container.textContent).not.toContain("file:لا تفتح");
    expect(container.querySelector("input, textarea")).toBeNull();
  });

  it("suppresses invite buttons on servers with invite: null and handles empty data", () => {
    const parsed = parseDiscordData({
      lock: { owner: "سعود" },
      discord: {
        servers: [
          {
            id: "no-invite",
            name: "تست",
            invite: null,
            channels: [
              {
                id: "announce",
                name: "الإعلان",
                unlocked: {
                  messages: [{ text: "سجّل هنا 👇" }],
                  copyInvite: { label: "انسخ", url: "https://example.com" },
                },
              },
            ],
          },
        ],
      },
    });
    expect(parsed.servers[0]?.channels[0]?.copyInvite).toBeNull();
    expect(parseDiscordData({})).toEqual({ owner: "", servers: [] });
  });
});