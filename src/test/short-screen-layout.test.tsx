import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { HomeScreen } from "@/components/iphone/HomeScreen";

afterEach(cleanup);

/*
 * jsdom cannot lay out, so the geometry itself was measured in headless Chromium from
 * 360x640 to 430x932: no home row reaches the dock at any height, all four lock
 * notifications show from 720px up, and three in full below that.
 * This test guards the hooks that measurement depends on.
 */
const css = readFileSync(resolve(__dirname, "../styles.css"), "utf8");
const block = css.slice(css.indexOf("@media (max-height: 720px) and (max-width: 599px)"));

describe("Short-screen layout", () => {
  it("keeps the compact rules for short phone screens", () => {
    expect(block.length).toBeGreaterThan(0);
    for (const selector of [
      ".home-icon-grid",
      ".files-medium-widget",
      ".home-search-pill",
      ".home-dock",
      ".lock-clock",
      ".lock-logo-gap",
      '[data-wallpaper="lock"]',
    ])
      expect(block).toContain(selector);
  });

  it("tags the home search pill and dock the rules target", () => {
    const { container } = render(<HomeScreen onOpenApp={vi.fn()} onOpenReveal={vi.fn()} />);
    expect(container.querySelector(".home-search-pill")).not.toBeNull();
    expect(container.querySelector(".home-dock")).not.toBeNull();
  });
});
