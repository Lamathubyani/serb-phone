import { describe, expect, it } from "vitest";
import { APP_META, DISCORD_SERVER_NAME, parseLostPhoneData } from "@/data/serbData";
import { formatRiyadhClock } from "@/lib/riyadhClock";

describe("Serb Lost Phone Structural Rules", () => {
  it("parses an empty JSON object without inventing fallback text", () => {
    const parsed = parseLostPhoneData({});
    expect(parsed.lock).toEqual({
      owner: "",
      title: "",
      sublineText: "",
      wallpaperText: "",
      notifications: [],
    });
    expect(parsed.home).toEqual({
      activeApps: [],
      badgeApps: [],
      filesWidgetText: "",
    });
    expect(parsed.whatsapp).toEqual({
      statusText: "",
      order: [],
      chats: [],
    });
    expect(parsed.photos).toEqual([]);
    expect(parsed.notes).toEqual([]);
  });

  it("formats live Asia/Riyadh clock, Gregorian date, and Hijri islamic-umalqura date in Arabic-Indic digits", () => {
    const formatted = formatRiyadhClock(new Date("2026-12-05T17:57:00.000Z"));
    expect(formatted.timeStr).toBe("٢٠:٥٧");
    expect(formatted.gregorianDate).toMatch(/[٠-٩]/);
    expect(formatted.hijriDate).toMatch(/[٠-٩]/);
    expect(formatted.hijriDate).toContain("١٤٤٨");
  });

  it("exposes only the five kept app definitions and uses سرب", () => {
    expect(Object.keys(APP_META).sort()).toEqual(
      ["discord", "files", "notes", "photos", "whatsapp"].sort()
    );
    expect(DISCORD_SERVER_NAME).toBe("سرب");
  });
});