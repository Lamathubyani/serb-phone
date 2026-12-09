import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { HomeScreen } from "@/components/iphone/HomeScreen";

afterEach(cleanup);

describe("Icon artwork preserves existing home and notification contracts", () => {
  it("keeps every home icon label and its current order", () => {
    const { container } = render(<HomeScreen onOpenApp={vi.fn()} onOpenReveal={vi.fn()} />);
    const buttons = Array.from(container.querySelectorAll(".home-icon-grid button"));
    expect(buttons.map((button) => button.getAttribute("aria-label"))).toEqual([
      "WhatsApp",
      "الملاحظات",
      "الصور",
      "الملفات",
      "Discord",
      "الإعدادات",
      "الساعة",
      "التقويم",
      "الطقس",
      "الخرائط",
      "الحاسبة",
      "الكاميرا",
      "البريد",
      "App Store",
      "Glitch",
    ]);
    for (const button of buttons) expect(button.querySelector("svg, img")).not.toBeNull();
  });

  it("keeps every dock icon label and its current order", () => {
    const { container } = render(<HomeScreen onOpenApp={vi.fn()} onOpenReveal={vi.fn()} />);
    const buttons = Array.from(container.querySelectorAll(".ios-dock.grid button"));
    expect(buttons.map((button) => button.getAttribute("aria-label"))).toEqual([
      "الهاتف",
      "Safari",
      "الرسائل",
      "الموسيقى",
    ]);
    for (const button of buttons) expect(button.querySelector("svg, img")).not.toBeNull();
  });
});
