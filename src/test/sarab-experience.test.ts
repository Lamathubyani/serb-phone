import { describe, expect, it } from "vitest";
import {
  APP_META,
  CALENDAR_EVENTS,
  DISCORD_CHANNELS,
  FINAL_NOTE,
  INITIAL_NOTES,
  INITIAL_REMINDERS,
  LOCK_SCREEN_NOTIFICATIONS,
  TEAM_LIST,
  WHATSAPP_CHATS,
} from "@/data/sarabData";

describe("SARAB Interactive iPhone Specification Rules", () => {
  it("includes the six exact SARAB team identities", () => {
    const names = TEAM_LIST.map((m) => m.name);
    expect(names).toEqual(["سعود", "لمى", "لمياء", "فدوى", "معاذ", "فصيل"]);
  });

  it("configures all 14 requested Home Screen applications", () => {
    expect(Object.keys(APP_META).sort()).toEqual(
      [
        "calendar",
        "camera",
        "clock",
        "discord",
        "files",
        "mail",
        "maps",
        "music",
        "notes",
        "photos",
        "reminders",
        "settings",
        "weather",
        "whatsapp",
      ].sort()
    );
  });

  it("includes all 6 Discord channels and all 6 team members in #event-planning", () => {
    expect(DISCORD_CHANNELS.map((c) => c.name).sort()).toEqual([
      "ai-lab",
      "cohort-8",
      "event-planning",
      "general",
      "random",
      "team-discussions",
    ]);
    const eventPlanning = DISCORD_CHANNELS.find((c) => c.id === "event-planning");
    expect(eventPlanning).toBeDefined();
    const participants = new Set(eventPlanning?.messages.map((m) => m.authorId));
    expect(participants.size).toBe(6);
  });

  it("includes Mom WhatsApp conversation, SARAB group chat, and external notification", () => {
    const momChat = WHATSAPP_CHATS.find((c) => c.name === "أمي ❤️");
    expect(momChat).toBeDefined();
    expect(momChat?.messages.some((m) => m.text?.includes("بنام بطويق"))).toBe(true);
    expect(momChat?.messages.some((m) => m.text?.includes("ما فيه إن شاء الله"))).toBe(true);

    const group = WHATSAPP_CHATS.find((c) => c.name === "فريق سرب 🐝");
    expect(group).toBeDefined();

    const momNotif = LOCK_SCREEN_NOTIFICATIONS.find((n) => n.title === "أمي ❤️");
    expect(momNotif?.body).toBe("سعود لا تنسى ترجع البيت، لا تخليني أنتظرك ❤️");
    expect(momNotif?.target).toEqual({ appId: "whatsapp", whatsappChatId: "mom" });
  });

  it("replaces the old final note with Saud's exact private Apple Notes entry", () => {
    const finalNotes = INITIAL_NOTES.filter((note) => note.id === "things-worth-continuing");
    expect(finalNotes).toHaveLength(1);
    expect(finalNotes[0]).toBe(FINAL_NOTE);
    expect(FINAL_NOTE.title).toBe("أشياء تستاهل نكمل عشانها");
    expect(FINAL_NOTE.folder).toBe("مقفلة");
    expect(FINAL_NOTE.locked).toBe(true);
    expect(FINAL_NOTE.quote).toBeUndefined();
    expect(FINAL_NOTE.paragraphs).toEqual([
      "أحيانًا تبدأ السالفة بفكرة بسيطة، وبعدها تكتشف إنها صارت أكبر مما توقعت.",
      "أجمل شيء مو إننا نعرف كل شيء، بل إننا نجرب، نغلط، نتعلم، ونلقى ناس عندهم نفس الفضول والحماس.",
      "يمكن هذا أكثر شيء أحبه في سرب... كل شخص يجي بشيء مختلف، وبالنهاية نطلع بشيء ما كان أحد يتوقعه.",
      "لسه قدامنا أشياء كثيرة نجربها 🐝",
    ]);

    const allNoteText = JSON.stringify(INITIAL_NOTES);
    expect(allNoteText).not.toContain("رسالة سرية لمن يتصفح جوالي");
    expect(allNoteText).not.toContain("بيني وبينك");
    expect(allNoteText).not.toContain("أهلاً بك في كواليس سرب");
  });

  it("includes required Notes, Calendar events, and Reminders", () => {
    const titles = INITIAL_NOTES.map((n) => n.title);
    expect(titles).toContain("أفكار ما نبغى ننساها");
    expect(titles).toContain("تجهيز دفعة 8");
    expect(titles).toContain("فكرة تستحق التجربة!");
    expect(titles).toContain("وش يعني سرب؟");

    const sarabNote = INITIAL_NOTES.find((n) => n.title === "وش يعني سرب؟");
    expect(sarabNote?.quote).toBe(
      "يمكن سرب مو مجرد اسم، يمكن هو كل فكرة بدأت بنقاش، وكل تجربة شاركناها، وكل شخص أضاف شيئًا للفريق."
    );

    const eventTitles = CALENDAR_EVENTS.map((e) => e.title);
    expect(eventTitles).toEqual([
      "اجتماع فريق سرب",
      "تجهيز فعاليات دفعة 8",
      "AI Challenge",
      "جلسة تبادل المعرفة",
      "Project Showcase",
    ]);

    const reminderTitles = INITIAL_REMINDERS.map((r) => r.title);
    expect(reminderTitles).toContain("لا تنسى تجهيز فعالية دفعة 8.");
    expect(reminderTitles).toContain("راجع أفكار الفريق.");
    expect(reminderTitles).toContain("تأكد من تجهيز المحتوى.");
    expect(reminderTitles).toContain("لا تنسى اجتماع الفريق.");
  });
});