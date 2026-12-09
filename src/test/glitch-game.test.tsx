import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GlitchApp } from "@/components/apps/system/GlitchApp";
import {
  CIPHER_KEY,
  CIPHER_TEXT,
  LOCK_CODE,
  checkPhrase,
  checkSymbol,
  decode,
  isTuned,
  restartGame,
  SIGNAL_TARGET,
} from "@/lib/glitchGame";

beforeEach(() => {
  sessionStorage.clear();
  restartGame();
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe("Glitch in the Phone rules", () => {
  it("every answer follows from an earlier clue", () => {
    expect(isTuned(SIGNAL_TARGET)).toBe(true);
    expect(isTuned(SIGNAL_TARGET + 1)).toBe(false);
    expect(CIPHER_KEY).toBe(Array.from("سرب").length);
    expect(decode(CIPHER_TEXT, CIPHER_KEY)).toBe("THE PROMPT");
    expect(LOCK_CODE).toBe("636");
    expect(checkPhrase(["BEYOND", "THE", "PROMPT"])).toBe("ok");
    expect(checkPhrase(["THE", "BEYOND", "PROMPT"])).toBe("first");
    expect(checkPhrase(["BEYOND", "THE", "PROMPTS"])).toBe("plural");
    expect(checkPhrase(["BEYOND", "PROMPT", "THE"])).toBe("order");
    expect(checkPhrase(["BEYOND"])).toBe("incomplete");
    expect(checkSymbol([1, 3, 4, 5, 7]).ok).toBe(true);
    expect(checkSymbol([1, 3, 4, 5])).toMatchObject({ ok: false, missing: 1, extra: 0 });
  });
});

describe("Glitch in the Phone playthrough", () => {
  it("plays all four stages with wrong-answer feedback, progress, clues, completion and restart", () => {
    vi.useFakeTimers();
    render(<GlitchApp />);
    fireEvent.click(screen.getByTestId("glitch-start"));
    expect(screen.getByTestId("glitch-progress")).toHaveAttribute("aria-label", "التقدم: ٠ من ٤ مكتملة");

    // Stage 1: open the signal, tune to it, catch it.
    fireEvent.click(screen.getByTestId("glitch-signal-notice"));
    expect(screen.getByTestId("glitch-catch")).toBeDisabled();
    fireEvent.change(screen.getByTestId("glitch-tuner"), { target: { value: String(SIGNAL_TARGET) } });
    fireEvent.click(screen.getByTestId("glitch-catch"));
    expect(screen.getByTestId("glitch-transmission").textContent).toContain("BEYOND");
    fireEvent.click(screen.getByTestId("glitch-next"));

    // Stage 2: a wrong key gives feedback, key 3 decodes.
    fireEvent.click(screen.getByTestId("glitch-decode"));
    expect(screen.getByTestId("glitch-feedback").textContent).toContain("جرّب مفتاحًا ثانيًا");
    for (let i = 0; i < 3; i += 1) fireEvent.click(screen.getByRole("button", { name: "زد المفتاح" }));
    fireEvent.click(screen.getByTestId("glitch-decode"));
    expect(screen.getByTestId("glitch-decoded").textContent).toBe("THE PROMPT");
    fireEvent.click(screen.getByTestId("glitch-next"));

    // Stage 3: wrong order first, then the phrase, then the lock.
    for (const w of ["THE", "BEYOND", "PROMPT"]) fireEvent.click(screen.getByTestId(`glitch-tile-${w}`));
    fireEvent.click(screen.getByTestId("glitch-check-phrase"));
    expect(screen.getByTestId("glitch-feedback").textContent).toContain("الجزء الأول");
    for (const label of ["أزل THE", "أزل PROMPT", "أزل BEYOND"]) fireEvent.click(screen.getByRole("button", { name: label }));
    for (const w of ["BEYOND", "THE", "PROMPT"]) fireEvent.click(screen.getByTestId(`glitch-tile-${w}`));
    fireEvent.click(screen.getByTestId("glitch-check-phrase"));
    for (const d of "123") fireEvent.click(screen.getByRole("button", { name: d }));
    fireEvent.click(screen.getByTestId("glitch-unlock"));
    expect(screen.getByTestId("glitch-feedback").textContent).toContain("عدّ حروف");
    for (const d of "636") fireEvent.click(screen.getByRole("button", { name: d }));
    fireEvent.click(screen.getByTestId("glitch-unlock"));
    fireEvent.click(screen.getByTestId("glitch-clues"));
    expect(screen.getByTestId("glitch-clue-symbol")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "إغلاق" }));
    fireEvent.click(screen.getByTestId("glitch-next"));

    // Stage 4: draw the ✦ symbol.
    act(() => vi.advanceTimersByTime(1700));
    expect(screen.getByTestId("glitch-final-reveal").textContent).toContain("الخلل ما كان عطل");
    fireEvent.click(screen.getByTestId("glitch-cell-4"));
    fireEvent.click(screen.getByTestId("glitch-restore"));
    expect(screen.getByTestId("glitch-feedback").textContent).toContain("ناقص");
    for (const c of [1, 3, 5, 7]) fireEvent.click(screen.getByTestId(`glitch-cell-${c}`));
    fireEvent.click(screen.getByTestId("glitch-restore"));
    act(() => vi.advanceTimersByTime(1000));

    const done = screen.getByTestId("glitch-complete");
    expect(done.textContent).toContain("You found your way beyond the screen.");
    expect(done.textContent).toContain("Beyond the Prompt. ✦");
    fireEvent.click(screen.getByTestId("glitch-restart"));
    expect(screen.getByTestId("glitch-start")).toBeInTheDocument();
  });
});
