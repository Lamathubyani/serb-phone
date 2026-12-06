import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SerbPhoneExperience } from "@/components/iphone/PhoneExperience";
import { DiscordApp } from "@/components/apps/DiscordApp";
import { WhatsAppApp } from "@/components/apps/WhatsAppApp";
import { WHATSAPP_DATA } from "@/data/serbData";
import { DISCORD_DATA } from "@/lib/discordData";
import { resetFileExperience } from "@/lib/fileExperience";
import { acceptIncomingCall, finishIncomingCall, getWhatsAppSession, scheduleIncomingCall, withCallMessages } from "@/lib/whatsappSession";
import { sortWhatsAppChats } from "@/lib/whatsappOrder";
vi.mock("@tanstack/react-router", () => ({ useNavigate: () => vi.fn() }));
const originalVibrate = Object.getOwnPropertyDescriptor(navigator, "vibrate");
beforeEach(() => { vi.useFakeTimers(); resetFileExperience(); });
afterEach(() => {
  cleanup(); resetFileExperience(); vi.useRealTimers(); vi.restoreAllMocks();
  if (originalVibrate) Object.defineProperty(navigator, "vibrate", originalVibrate);
  else Reflect.deleteProperty(navigator, "vibrate");
});
function advance(ms: number) { act(() => vi.advanceTimersByTime(ms)); }
describe("Realism pass 3 rules", () => {
  it("starts once 2 seconds after unlocking on Home, without visiting Files", () => {
    render(<SerbPhoneExperience />);
    advance(3000);
    expect(getWhatsAppSession().callPhase).toBe("idle");
    fireEvent.click(screen.getAllByRole("button", { name: "فتح الشاشة" })[0] ?? document.body);
    advance(1999);
    expect(getWhatsAppSession().callPhase).toBe("idle");
    advance(1);
    expect(screen.getByTestId("incoming-call")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "رفض" }));
    expect(localStorage.getItem("serb.lamaCallDone")).not.toBeNull();
    act(scheduleIncomingCall); advance(2000);
    expect(getWhatsAppSession().callPhase).toBe("idle");
  });
  it("repeats the vibration pattern while ringing and stops on acceptance", () => {
    const vibrate = vi.fn();
    Object.defineProperty(navigator, "vibrate", { configurable: true, value: vibrate });
    act(scheduleIncomingCall); advance(2000);
    expect(vibrate).toHaveBeenCalledWith([500, 300, 500, 300, 500, 1200]);
    advance(3300); expect(vibrate).toHaveBeenCalledTimes(2);
    act(acceptIncomingCall); expect(vibrate).toHaveBeenLastCalledWith(0);
    advance(5000); expect(vibrate).toHaveBeenCalledTimes(3);
  });
  it("still rings and ends when the vibration API is missing", () => {
    Reflect.deleteProperty(navigator, "vibrate");
    expect("vibrate" in navigator).toBe(false);
    act(scheduleIncomingCall); advance(2000);
    expect(getWhatsAppSession().callPhase).toBe("ringing");
    advance(10000); expect(getWhatsAppSession().callPhase).toBe("idle");
  });
  it("parses all 3 Holberton categories and 19 channels and never navigates to voice channels", () => {
    const server = DISCORD_DATA.servers.find(s => s.id === "holberton");
    if (!server) throw new Error("Missing Holberton server");
    expect(server.categories).toHaveLength(3); expect(server.channels).toHaveLength(19);
    const select = vi.fn();
    render(<DiscordApp serverId="holberton" channelId="welcome" onSelectRoute={select} />);
    fireEvent.click(screen.getByTestId("discord-back"));
    for (const channel of server.channels.filter(c => c.kind === "voice")) fireEvent.click(screen.getByTestId(`discord-channel-${channel.id}`));
    expect(select).not.toHaveBeenCalled();
    fireEvent.click(screen.getByTestId("discord-channel-rules"));
    expect(select).toHaveBeenCalledWith({ server: "holberton", channel: "rules" });
  });
  it("shows the 6 group members with exact roles and identifies the owner as أنت", () => {
    const group = WHATSAPP_DATA.chats.find(c => c.id === "group-event8");
    if (!group) throw new Error("Missing group");
    render(<WhatsAppApp initialChatId={group.id} />);
    fireEvent.click(screen.getByTestId("group-header-button"));
    expect(screen.getAllByTestId("group-member-item")).toHaveLength(6);
    expect(screen.getAllByTestId("group-member-name").map(n => n.textContent)).toEqual(["أنت", "لمى", "معاذ", "فدوى", "فيصل", "لمياء"]);
    expect(screen.getAllByTestId("group-member-role").map(n => n.textContent)).toEqual(group.members.map(m => m.role));
    expect(document.body.textContent).not.toContain("البوكس والزوايا والكراسي");
  });
  it("opens private contact info without invented phone/about details and counts actual images", () => {
    const mom = WHATSAPP_DATA.chats.find(c => c.id === "mom");
    if (!mom) throw new Error("Missing mom chat");
    const data = { ...WHATSAPP_DATA, chats: [{ ...mom, days: [{ label: "", messages: [{ id: "image-1", from: mom.name, text: "", t: "", pinned: false, image: true }] }] }] };
    render(<WhatsAppApp initialChatId="mom" data={data} />);
    fireEvent.click(screen.getByTestId("contact-header-button"));
    expect(screen.getByTestId("whatsapp-media-count").textContent).toBe("1");
    expect(screen.queryAllByTestId("group-member-item")).toHaveLength(0);
    fireEvent.click(screen.getByRole("button", { name: "العودة للمحادثة" }));
    expect(screen.getByTestId("contact-header-button")).toBeInTheDocument();
  });
  it("sorts pinned chats first and places Lama above Mom after the call regardless of clock hour", () => {
    vi.setSystemTime(new Date("2026-12-06T00:01:00Z"));
    act(scheduleIncomingCall); advance(2000); act(finishIncomingCall);
    const sorted = sortWhatsAppChats(WHATSAPP_DATA.chats.map(c => withCallMessages(c)));
    expect(sorted.map(c => c.id)).toEqual(["group-event8", "lama", "mom", "muath"]);
    render(<WhatsAppApp />);
    expect(screen.getAllByTestId(/^whatsapp-chat-row-/).map(n => n.getAttribute("data-testid"))).toEqual(["whatsapp-chat-row-group-event8", "whatsapp-chat-row-lama", "whatsapp-chat-row-mom", "whatsapp-chat-row-muath"]);
  });
});
