import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { HomeScreen } from "@/components/iphone/HomeScreen";

afterEach(cleanup);

describe("Icon artwork preserves existing home and notification contracts", () => {
  it("keeps every home icon label and its current order", () => {
    const { container } = render(<HomeScreen onOpenApp={vi.fn()} onOpenReveal={vi.fn()} />);
    const buttons = Array.from(container.querySelectorAll(".home-icon-grid button"));
    // First page, then the second page (WhatsApp and Glitch moved there at the owner's request).
    expect(buttons.map((button) => button.getAttribute("aria-label"))).toEqual([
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
      "WhatsApp",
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

describe("Second home page", () => {
  it("holds only WhatsApp and Glitch and the page dots move between pages", async () => {
    const { fireEvent, within } = await import("@testing-library/react");
    const { container, getByTestId, getByRole } = render(
      <HomeScreen onOpenApp={vi.fn()} onOpenReveal={vi.fn()} />,
    );
    const labels = (id: string) =>
      Array.from(within(getByTestId(id)).getAllByRole("button")).map((b) =>
        b.getAttribute("aria-label"),
      );
    expect(labels("home-page-2")).toEqual(["WhatsApp", "Glitch"]);
    expect(labels("home-page-1")).not.toContain("WhatsApp");
    expect(labels("home-page-1")).not.toContain("Glitch");
    expect(getByTestId("home-page-2")).toHaveAttribute("inert");
    fireEvent.click(getByRole("button", { name: "الصفحة ٢" }));
    expect(container.querySelector(".home-pages")).toHaveAttribute("data-page", "1");
    expect(getByTestId("home-page-1")).toHaveAttribute("inert");
    expect(getByTestId("home-page-2")).not.toHaveAttribute("inert");
  });
});
