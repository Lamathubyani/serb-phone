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

  it("formats live Asia/Riyadh 12-hour clock, Gregorian date, and Hijri islamic-umalqura date in Arabic-Indic digits", () => {
    const formatted = formatRiyadhClock(new Date("2026-12-05T17:57:00.000Z"));
    expect(formatted.timeStr).toBe("٨:٥٧");
    expect(formatted.gregorianDate).toMatch(/[٠-٩]/);
    expect(formatted.hijriDate).toMatch(/[٠-٩]/);
    expect(formatted.hijriDate).toContain("١٤٤٨");
  });

  it("formats the lock clock in 12-hour Arabic-Indic without AM/PM or leading zero (21:53 -> ٩:٥٣, 09:05 -> ٩:٠٥)", () => {
    expect(formatRiyadhClock(new Date("2026-12-05T18:53:00.000Z")).timeStr).toBe("٩:٥٣");
    expect(formatRiyadhClock(new Date("2026-12-05T06:05:00.000Z")).timeStr).toBe("٩:٠٥");
  });

  it("keeps the five story apps parsed from JSON, labels every system app, and uses سرب", () => {
    for (const id of ["discord", "files", "notes", "photos", "whatsapp"])
      expect(Object.keys(APP_META)).toContain(id);
    expect(Object.keys(APP_META)).toHaveLength(20);
    expect(DISCORD_SERVER_NAME).toBe("سرب");
  });
});