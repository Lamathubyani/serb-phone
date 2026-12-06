import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { StrictMode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { WhatsAppApp } from "@/components/apps/WhatsAppApp";
import { HomeScreen } from "@/components/iphone/HomeScreen";
import { IncomingCall } from "@/components/iphone/IncomingCall";
import { LOCK_DATA, WHATSAPP_DATA } from "@/data/serbData";
import { LockScreen } from "@/components/iphone/LockScreen";
import { formatMessageTime } from "@/lib/messageTime";
import { chatsWithUnread, unreadCount } from "@/lib/unread";
import {
  getWhatsAppSession,
  hydrateWhatsAppSession,
  resetWhatsAppSession,
  scheduleIncomingCall,
} from "@/lib/whatsappSession";

beforeEach(() => {
  vi.useFakeTimers();
  resetWhatsAppSession();
});
afterEach(() => {
  cleanup();
  resetWhatsAppSession();
  vi.useRealTimers();
  vi.restoreAllMocks();
});
function advance(ms: number) {
  act(() => vi.advanceTimersByTime(ms));
}
function lama() {
  const chat = WHATSAPP_DATA.chats.find((chat) => chat.id === "lama");
  if (!chat) throw new Error("Missing Lama chat");
  return chat;
}
describe("WhatsApp realism rules", () => {
  it("formats 13:59 as 1:59 م and 01:36 as 1:36 ص, including prefixed lock times", () => {
    expect(formatMessageTime("13:59")).toBe("1:59 م");
    expect(formatMessageTime("01:36")).toBe("1:36 ص");
    expect(formatMessageTime("00:05")).toBe("12:05 ص");
    expect(formatMessageTime("أمس 13:59")).toBe("أمس 1:59 م");
    expect(formatMessageTime("الآن")).toBe("الآن");
    render(<LockScreen timeStr="" gregorianDate="" hijriDate="" onUnlock={vi.fn()} />);
    const index = LOCK_DATA.notifications.findIndex((item) => item.t === "أمس 13:59");
    expect(screen.getByTestId(`lock-notification-${index}`).textContent).toContain("أمس 1:59 م");
  });
  it("opens the event group at 7 unread messages and clears its session badge after the first visit", () => {
    const view = render(<WhatsAppApp initialChatId="group-event8" />);
    expect(screen.getByTestId("whatsapp-unread-divider").textContent).toBe("7 رسائل غير مقروءة");
    expect(JSON.parse(sessionStorage.getItem("serb.readChats") ?? "[]")).toContain("group-event8");
    const group = WHATSAPP_DATA.chats.find((chat) => chat.id === "group-event8");
    if (!group) throw new Error("Missing group");
    expect(unreadCount(group)).toBe(0);
    view.unmount();
    render(<WhatsAppApp initialChatId="group-event8" />);
    expect(screen.queryByTestId("whatsapp-unread-divider")).not.toBeInTheDocument();
  });
  it("filters unread/group/favorites and moves the exact status to Settings", () => {
    render(<WhatsAppApp />);
    expect(screen.queryByTestId("whatsapp-status")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "غير مقروءة" }));
    expect(screen.getAllByTestId(/^whatsapp-chat-row-/)).toHaveLength(1);
    fireEvent.click(screen.getByRole("button", { name: "المجموعات" }));
    expect(screen.getAllByTestId(/^whatsapp-chat-row-/)).toHaveLength(1);
    fireEvent.click(screen.getByRole("button", { name: "المفضلة" }));
    expect(screen.queryAllByTestId(/^whatsapp-chat-row-/)).toHaveLength(0);
    fireEvent.click(screen.getByRole("button", { name: "الإعدادات" }));
    expect(screen.getByTestId("whatsapp-status").textContent).toBe(WHATSAPP_DATA.statusText);
  });
  it("rings 1.2 seconds after the first Files opening only, adds one Lama unread and home badge 2", () => {
    render(
      <>
        <IncomingCall onOpenChat={vi.fn()} />
        <HomeScreen onOpenApp={vi.fn()} onOpenReveal={vi.fn()} />
      </>,
    );
    act(scheduleIncomingCall);
    advance(1199);
    expect(screen.queryByTestId("incoming-call")).not.toBeInTheDocument();
    advance(1);
    expect(screen.getByTestId("incoming-call")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "رفض" }));
    expect(screen.queryByTestId("incoming-call")).not.toBeInTheDocument();
    expect(screen.getByTestId("lama-call-banner").textContent).toContain("لحد يدري عن الملف!");
    expect(unreadCount(lama())).toBe(1);
    expect(chatsWithUnread()).toBe(2);
    expect(screen.getByTestId("badge-count-whatsapp").textContent).toBe("2");
    act(scheduleIncomingCall);
    advance(4000);
    expect(screen.queryByTestId("lama-call-banner")).not.toBeInTheDocument();
    expect(getWhatsAppSession().callPhase).toBe("idle");
    expect(localStorage.getItem("serb.lamaCallDone")).not.toBeNull();
  });
  it("accepts with a 1.5 second connecting and 1 second ended phase, then opens the added message from its banner", () => {
    const open = vi.fn();
    render(<IncomingCall onOpenChat={open} />);
    act(scheduleIncomingCall);
    advance(1200);
    fireEvent.click(screen.getByRole("button", { name: "قبول" }));
    expect(getWhatsAppSession().callPhase).toBe("connecting");
    advance(1499);
    expect(getWhatsAppSession().callPhase).toBe("connecting");
    advance(1);
    expect(getWhatsAppSession().callPhase).toBe("ended");
    advance(1000);
    expect(getWhatsAppSession().callPhase).toBe("idle");
    fireEvent.click(
      screen.getByTestId("lama-call-banner").querySelector("button") ??
        screen.getByTestId("lama-call-banner"),
    );
    expect(open).toHaveBeenCalledWith("lama");
    cleanup();
    render(
      <StrictMode>
        <WhatsAppApp initialChatId="lama" />
      </StrictMode>,
    );
    expect(screen.getByTestId("whatsapp-unread-divider").textContent).toBe("1 رسائل غير مقروءة");
    expect(screen.getByTestId("whatsapp-missed-call")).toBeInTheDocument();
    expect(screen.getAllByTestId("whatsapp-message-text").at(-1)?.textContent).toBe(
      "لحد يدري عن الملف!",
    );
    expect(unreadCount(lama())).toBe(0);
  });
  it("times out after 10 seconds, survives blocked storage, and can run again after reset", () => {
    const block = () => {
      throw new DOMException("Blocked", "SecurityError");
    };
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(block);
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(block);
    vi.spyOn(Storage.prototype, "removeItem").mockImplementation(block);
    act(() => {
      hydrateWhatsAppSession();
      scheduleIncomingCall();
    });
    advance(1200);
    advance(9999);
    expect(getWhatsAppSession().callPhase).toBe("ringing");
    advance(1);
    expect(getWhatsAppSession().callPhase).toBe("idle");
    expect(unreadCount(lama())).toBe(1);
    act(scheduleIncomingCall);
    advance(1200);
    expect(getWhatsAppSession().callPhase).toBe("idle");
    act(() => {
      resetWhatsAppSession();
      scheduleIncomingCall();
    });
    advance(1200);
    expect(getWhatsAppSession().callPhase).toBe("ringing");
  });
});
