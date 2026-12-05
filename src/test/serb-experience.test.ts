import { describe, expect, it } from "vitest";
import rawData from "@/data/lost-phone-data.json";
import {
  APP_META,
  DISCORD_CHANNELS,
  DISCORD_SERVER_NAME,
  DOCK_APPS,
  FILES,
  FINAL_NOTE,
  HOME_APPS,
  INITIAL_NOTES,
  LOCK_SCREEN_DATE,
  LOCK_SCREEN_NOTIFICATIONS,
  LOCK_SCREEN_SUBTITLE,
  LOCK_SCREEN_TIME,
  LOCK_SCREEN_TITLE,
  PHOTOS,
  TEAM_LIST,
  WHATSAPP_CHATS,
} from "@/data/serbData";

describe("Serb Lost Phone Structural Rules", () => {
  it("keeps lost-phone-data.json empty with no sample or placeholder content", () => {
    expect(rawData).toEqual({});
    expect(LOCK_SCREEN_TIME).toBe("");
    expect(LOCK_SCREEN_DATE).toBe("");
    expect(LOCK_SCREEN_TITLE).toBe("");
    expect(LOCK_SCREEN_SUBTITLE).toBe("");
    expect(LOCK_SCREEN_NOTIFICATIONS).toEqual([]);
    expect(WHATSAPP_CHATS).toEqual([]);
    expect(DISCORD_CHANNELS).toEqual([]);
    expect(TEAM_LIST).toEqual([]);
    expect(INITIAL_NOTES).toEqual([]);
    expect(FINAL_NOTE).toBeNull();
    expect(PHOTOS).toEqual([]);
    expect(FILES).toEqual([]);
  });

  it("exposes only the five kept Home Screen apps and four Dock apps", () => {
    expect(HOME_APPS).toEqual(["whatsapp", "discord", "notes", "photos", "files"]);
    expect(DOCK_APPS).toEqual(["whatsapp", "discord", "notes", "photos"]);
    expect(Object.keys(APP_META).sort()).toEqual(
      ["discord", "files", "notes", "photos", "whatsapp"].sort()
    );
  });

  it("uses سرب (Serb) instead of SARAB", () => {
    expect(DISCORD_SERVER_NAME).toBe("سرب");
  });
});