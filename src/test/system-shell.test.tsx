import { arabicDigits } from "@/lib/messageTime";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { LOCK_DATA, WHATSAPP_DATA } from "@/data/serbData";
import { LockScreen, notificationGroups } from "@/components/iphone/LockScreen";
import { HomeScreen } from "@/components/iphone/HomeScreen";
import { chatsWithUnread, totalUnreadMessages, unreadCount } from "@/lib/unread";
import { isUnlockSwipe } from "@/lib/phoneGestures";
import wallpaperUrl from "@/assets/serb-wallpaper.webp";
import lockWallpaperUrl from "@/assets/serb-wallpaper-lock.webp";

afterEach(cleanup);
describe("System-shell notification and unread rules", () => {
  it("unlocks only past 30 percent of the lock-screen height", () => {
    expect(isUnlockSwipe(240, 800)).toBe(false);
    expect(isUnlockSwipe(241, 800)).toBe(true);
    expect(isUnlockSwipe(253, 844)).toBe(false);
    expect(isUnlockSwipe(254, 844)).toBe(true);
  });
  it("keeps all 7 notifications and expands/collapses the 3 consecutive mom notifications", () => {
    const groups = notificationGroups(LOCK_DATA.notifications, LOCK_DATA.stackSameChat);
    expect(LOCK_DATA.notifications).toHaveLength(7);
    const mom = groups.find((group) => group[0]?.notification.chat === "mom");
    expect(mom).toHaveLength(3);
    render(<LockScreen timeStr="٩:٥٣" gregorianDate="" hijriDate="" onUnlock={vi.fn()} />);
    for (let index = 0; index < 7; index++)
      expect(screen.getByTestId(`lock-notification-${index}`)).toBeInTheDocument();
    expect(screen.getByTestId("lock-notification-3")).not.toBeVisible();
    fireEvent.click(screen.getByTestId("lock-notification-2"));
    expect(screen.getByTestId("lock-notification-3")).toBeVisible();
    expect(screen.getByTestId("lock-notification-4")).toBeVisible();
    fireEvent.click(screen.getByTestId("lock-notification-2"));
    expect(screen.getByTestId("lock-notification-3")).not.toBeVisible();
  });

  it("renders the JSON lock title without the retired wallpaper text on lock or home", () => {
    const lock = render(
      <LockScreen timeStr="٩:٥٣" gregorianDate="" hijriDate="" onUnlock={vi.fn()} />,
    );
    expect(screen.getByTestId("lock-title").textContent).toBe(LOCK_DATA.title);
    expect(screen.queryByText("Beyond the prompt")).not.toBeInTheDocument();
    expect(lock.container.querySelector("[data-wallpaper='lock']")).toHaveStyle({
      backgroundImage: `url("${lockWallpaperUrl}")`,
    });
    lock.unmount();

    const home = render(<HomeScreen onOpenApp={vi.fn()} onOpenReveal={vi.fn()} />);
    expect(screen.queryByText("Beyond the prompt")).not.toBeInTheDocument();
    expect(home.container.querySelector("[data-wallpaper='home']")).toHaveStyle({
      backgroundImage: `url("${wallpaperUrl}")`,
    });
  });

  it("counts 7 messages after the owner's last event-group message and 0 in every other current chat", () => {
    const event = WHATSAPP_DATA.chats.find((chat) => chat.id === "group-event8");
    expect(event).toBeDefined();
    if (!event) throw new Error("Missing event group");
    expect(unreadCount(event)).toBe(7);
    for (const chat of WHATSAPP_DATA.chats.filter((chat) => chat.id !== "group-event8"))
      expect(unreadCount(chat)).toBe(0);
  });

  it("sets the WhatsApp home icon badge to the number of unread messages", () => {
    render(<HomeScreen onOpenApp={vi.fn()} onOpenReveal={vi.fn()} />);
    expect(chatsWithUnread()).toBe(1);
    const badge = screen
      .getByRole("button", { name: "WhatsApp" })
      .querySelector("[data-testid='badge-count-whatsapp']");
    expect(badge?.textContent).toBe(arabicDigits(totalUnreadMessages()));
    expect(totalUnreadMessages()).toBe(7);
  });
});

describe("Side buttons", () => {
  it("power turns the screen off and on, and volume buttons step the media volume", async () => {
    const { render: r, screen: s, fireEvent: f, cleanup: c } = await import("@testing-library/react");
    const { SerbPhoneExperience } = await import("@/components/iphone/PhoneExperience");
    const { player } = await import("@/components/apps/system/MusicApp");
    r(<SerbPhoneExperience />);
    const off = s.getByTestId("screen-off");
    expect(off).toHaveAttribute("aria-hidden", "true");
    f.click(s.getByTestId("power-button"));
    expect(off).toHaveAttribute("aria-hidden", "false");
    f.click(s.getByTestId("power-button"));
    expect(off).toHaveAttribute("aria-hidden", "true");
    const before = player.get().volume;
    f.click(s.getByTestId("volume-down"));
    expect(player.get().volume).toBeLessThan(before);
    f.click(s.getByTestId("volume-up"));
    expect(player.get().volume).toBeCloseTo(Math.round(before * 16) / 16);
    expect(s.getByTestId("volume-hud")).toHaveAttribute("aria-hidden", "false");
    c();
  });
});
