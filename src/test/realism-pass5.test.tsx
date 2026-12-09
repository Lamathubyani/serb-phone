import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { FilesApp } from "@/components/apps/FilesApp";
import { LockScreen } from "@/components/iphone/LockScreen";
import { phoneMotion, useExitingBanner } from "@/lib/phoneMotion";

afterEach(() => { cleanup(); vi.useRealTimers(); });

describe("Final phone polish", () => {
  it("keeps the Latin Stratum folder title right aligned on its RTL page", () => {
    render(<FilesApp />);
    const stratumFolder = screen.getAllByTestId("files-folder-item")[0];
    if (!stratumFolder) throw new Error("Missing Stratum folder");
    fireEvent.click(stratumFolder);
    const title = screen.getByRole("heading", { name: "Stratum" });
    expect(title).toHaveClass("text-right");
    expect(title.querySelector("bdi")?.textContent).toBe("Stratum");
    expect(title.closest('[dir="rtl"]')).not.toBeNull();
    expect(title).not.toHaveAttribute("dir", "auto");
  });
  it("uses only opacity for reduced-motion opening and closing", () => {
    expect(phoneMotion("scale(0.2)", false, true)).toEqual({
      frames: [{ opacity: 0 }, { opacity: 1 }],
      options: { duration: 150, easing: "cubic-bezier(0.32,0.72,0,1)" },
    });
    expect(phoneMotion("scale(0.2)", true, true).frames).toEqual([{ opacity: 1 }, { opacity: 0 }]);
    expect(phoneMotion("scale(0.2)", false, false).options.duration).toBe(350);
  });
  it("retains a dismissed banner for exactly the 180 ms exit", () => {
    vi.useFakeTimers();
    function Banner({ value }: { value: string | null }) {
      const { displayed, exiting } = useExitingBanner(value);
      return displayed ? <div data-testid="retained" data-exiting={exiting}>{displayed}</div> : null;
    }
    const result = render(<Banner value="notice" />);
    result.rerender(<Banner value={null} />);
    expect(screen.getByTestId("retained")).toHaveAttribute("data-exiting", "true");
    act(() => vi.advanceTimersByTime(179));
    expect(screen.getByTestId("retained")).toBeInTheDocument();
    act(() => vi.advanceTimersByTime(1));
    expect(screen.queryByTestId("retained")).not.toBeInTheDocument();
  });
  it("unlocks with a tap without needing a swipe", () => {
    const unlock = vi.fn();
    render(<LockScreen timeStr="٩:٥٣" gregorianDate="" hijriDate="" onUnlock={unlock} />);
    fireEvent.click(screen.getByRole("button", { name: "فتح الشاشة" }));
    expect(unlock).toHaveBeenCalledTimes(1);
  });
});