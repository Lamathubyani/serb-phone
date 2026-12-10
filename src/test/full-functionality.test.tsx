import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import original from "./fixtures/original-lost-phone-data.json";
import current from "@/data/lost-phone-data.json";
import { WHATSAPP_DATA } from "@/data/serbData";
import { unreadCount } from "@/lib/unread";
import { resetWhatsAppSession } from "@/lib/whatsappSession";
import { phoneSettings } from "@/lib/phoneSettings";
import { press } from "@/components/apps/system/CalculatorApp";
import { buildIndex } from "@/components/apps/system/SearchApp";
import { eventsOn } from "@/components/apps/system/CalendarApp";
import * as content from "@/data/phoneContent";

vi.mock("@tanstack/react-router", () => ({ useNavigate: () => vi.fn() }));
// eslint-disable-next-line import/first
import { SerbPhoneExperience } from "@/components/iphone/PhoneExperience";

beforeAll(() => {
  Object.defineProperty(HTMLCanvasElement.prototype, "getContext", { value: () => null, configurable: true });
});
beforeEach(() => {
  sessionStorage.clear();
  localStorage.clear();
  resetWhatsAppSession();
  phoneSettings.reset();
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

/** Index into parsed JSON without fighting noPropertyAccessFromIndexSignature. */
const at = (value: unknown, ...path: (string | number)[]): unknown =>
  path.reduce<unknown>((v, k) => (v as Record<string | number, unknown> | undefined)?.[k], value);
const list = (value: unknown) => (Array.isArray(value) ? (value as unknown[]) : []);

/** The only edits to original story text the brief approved: batch numbers out, nothing else. */
const APPROVED_EDITS: Record<string, string> = {
  "فعالية الدفعة 8 · اليوم ٤:٠٥ م": "فعالية سرب · اليوم ٤:٠٥ م",
  "فعالية الدفعة 8": "فعالية سرب",
  "نحتاج المكان هذا لاستقبال الدفعه الجديدة": "نحتاج المكان هذا لاستقبال الجدد",
  "نقدر نصور ك الدفعة الأولى لسرب": "نقدر نصور كأول لقاء لسرب",
  "حنا الدفعة الأولى من سرب… والدفعة الثانية انفتحت لكم 🤫 صباحي ومسائي، والعدد قليل، فخلّوها بيننا.":
    "حنا أول من بدأ سرب… والحين الباب انفتح لكم 🤫 من مختلف الدفعات، صباحي ومسائي، والعدد قليل، فخلّوها بيننا.",
  "الدفعة المسائية في أول اجتماع": "المجموعة المسائية في أول اجتماع",
};
/**
 * Owner-requested wording pass (Dec 2026): academy name out of the messages («فريق التنظيم»),
 * Saud and his mother's chat rewritten in natural Saudi dialect with the same turns and times.
 * Keyed by path because the original repeats the same line.
 */
const APPROVED_PATH_EDITS: Record<string, [string, string]> = {
  "lock/notifications/2/text": ["تعال نم بالبيت", "قلت لك تعال نم بالبيت"],
  "lock/notifications/3/text": ["تعال نم بالبيت", "سعود الساعة صارت وحدة! تعال نم بالبيت"],
  "lock/notifications/4/text": ["تعال نم بالبيت", "لا يا ولدي، تعال نم بالبيت"],
  "chats/mom/days/0/messages/0/text": [
    "بنام بطويق",
    "يمه بنام عند فريق التنظيم الليلة، باقي ترتيبات للفعالية",
  ],
  "chats/mom/days/0/messages/1/text": ["تعال نم بالبيت", "لا يا ولدي، تعال نم بالبيت"],
  "chats/mom/days/0/messages/2/text": ["بنام بطويق", "والله يمه ما خلصنا، بنام هنا"],
  "chats/mom/days/0/messages/3/text": ["تعال نم بالبيت", "سعود الساعة صارت وحدة! تعال نم بالبيت"],
  "chats/mom/days/0/messages/4/text": [
    "بنام بطويق",
    "نامي انتي يمه، بنام هنا وأرجع بكرة بعد الفعالية",
  ],
  "chats/mom/days/0/messages/5/text": ["تعال نم بالبيت", "قلت لك تعال نم بالبيت"],
  "chats/muath/days/0/messages/0/text": ["توي اطلع من ذويق6", "توي اطلع من عند فريق التنظيم"],
  "files/0/hint/text": ["متى طلعت من طويق؟ معاذ يعرف 😏", "متى طلعت من عند فريق التنظيم؟ معاذ يعرف 😏"],
};
/** Apply the approved edits and drop provenance notes (never shown) before comparing. */
function approved(value: unknown, path = ""): unknown {
  if (Array.isArray(value)) return value.map((v, i) => approved(v, `${path}/${i}`));
  if (value && typeof value === "object")
    return Object.fromEntries(
      Object.entries(value)
        .filter(([k]) => k !== "src")
        .map(([k, v]) => [k, approved(v, `${path}/${k}`)]),
    );
  if (typeof value !== "string") return value;
  const byPath = APPROVED_PATH_EDITS[path.replace(/^\//, "")];
  if (byPath && byPath[0] === value) return byPath[1];
  return APPROVED_EDITS[value] ?? value;
}

const ALLOWED_PEOPLE = ["سعود", "معاذ", "فيصل", "لمى", "لمياء", "فدوى"];
const NOT_PEOPLE = ["أمي", "سرب", ""];
const BATCH_NUMBER = /الدفع[ةه]\s*(\d|[٠-٩]|الأولى|الثانية|الثالثة|الرابعة|الخامسة|السادسة|السابعة|الثامنة|التاسعة|العاشرة)|\b(batch|cohort)\s*\d/i;
function visibleStrings(value: unknown, key = ""): string[] {
  if (key === "src" || key === "meta") return [];
  if (typeof value === "string") return [value];
  if (Array.isArray(value)) return value.flatMap((v) => visibleStrings(v, key));
  if (value && typeof value === "object")
    return Object.entries(value).flatMap(([k, v]) => visibleStrings(v, k));
  return [];
}

describe("Story content is preserved and only extended", () => {
  it("keeps every original WhatsApp chat, day and message, changing only approved batch wording", () => {
    for (const before of list(at(original, "chats"))) {
      const after = list(at(current, "chats")).find((chat) => at(chat, "id") === at(before, "id"));
      expect(after).toBeDefined();
      const path = `chats/${String(at(before, "id"))}`;
      expect(approved(after, path)).toEqual(approved(before, path));
    }
    expect(list(at(current, "whatsapp", "order")).slice(0, 4)).toEqual(at(original, "whatsapp", "order"));
  });

  it("keeps lock, locked file, photos, home and original notes apart from approved edits", () => {
    for (const key of ["lock", "files", "photos", "home"])
      expect(approved(at(current, key), key)).toEqual(approved(at(original, key), key));
    expect(approved(list(at(current, "notes")).slice(0, 3))).toEqual(approved(at(original, "notes")));
    const announce = (d: unknown) => list(at(d, "discord", "servers", 0, "channels")).find((ch) => at(ch, "id") === "announce");
    for (const key of ["lockedUntil", "lockedText"]) expect(at(announce(current), key)).toEqual(at(announce(original), key));
    expect(at(announce(current), "unlocked", "copyInvite")).toEqual(at(announce(original), "unlocked", "copyInvite"));
  });

  it("adds SARAB chats that never change the unread story badge", () => {
    for (const id of ["sarab-all", "fadwa"]) {
      const chat = WHATSAPP_DATA.chats.find((c) => c.id === id);
      expect(chat).toBeDefined();
      if (chat) expect(unreadCount(chat)).toBe(0);
    }
  });

  it("never indexes the locked file's secret reveal in Search", () => {
    const secret = String(at(current, "files", 0, "reveal", "lines", 0, "text"));
    expect(buildIndex().some((hit) => hit.haystack.includes(secret))).toBe(false);
  });
});

describe("Names and batches", () => {
  const everything = [...visibleStrings(current), ...visibleStrings(content)];
  it("uses only the six approved people as senders, members and contacts", () => {
    const people = [
      ...list(at(current, "chats")).flatMap((chat) => [
        ...list(at(chat, "members")).map((m) => (typeof m === "string" ? m : String(at(m, "name")))),
        ...list(at(chat, "days")).flatMap((day) => list(at(day, "messages")).map((msg) => String(at(msg, "from")))),
      ]),
      ...list(at(current, "discord", "servers")).flatMap((s) => list(at(s, "channels")).flatMap((c) => list(at(c, "messages")).map((m) => String(at(m, "from"))))),
      ...content.CONTACTS.map((c) => c.name),
    ];
    for (const name of people) expect([...ALLOWED_PEOPLE, ...NOT_PEOPLE]).toContain(name);
    for (const removed of ["نوف", "ريم", "عبدالرحمن"])
      expect(everything.filter((text) => new RegExp(`(^|[^\\p{L}])${removed}([^\\p{L}]|$)`, "u").test(text))).toEqual([]);
  });
  it("shows no batch number anywhere", () => {
    expect(everything.filter((text) => BATCH_NUMBER.test(text))).toEqual([]);
  });
  it("keeps Discord to announcement channels only", () => {
    for (const server of list(at(current, "discord", "servers")))
      for (const channel of list(at(server, "channels")))
        expect(String(at(channel, "id"))).toMatch(/announce/);
  });
});

describe("Calculator", () => {
  const run = (keys: string[]) => keys.reduce((s, k) => press(s, k), { display: "0", stored: null, op: null, fresh: true, lastOp: null } as Parameters<typeof press>[0]).display;
  it("does real arithmetic with chaining, repeat-equals, percent and errors", () => {
    expect(run(["1", "2", "+", "3", "0", "="])).toBe("42");
    expect(run(["2", "×", "3", "+", "4", "="])).toBe("10");
    expect(run(["5", "+", "2", "=", "="])).toBe("9");
    expect(run(["0", ".", "1", "+", "0", ".", "2", "="])).toBe("0.3");
    expect(run(["2", "0", "0", "+", "1", "0", "%", "="])).toBe("220");
    expect(run(["8", "÷", "0", "="])).toBe("خطأ");
    expect(run(["9", "±"])).toBe("-9");
  });
});

describe("Calendar", () => {
  it("shows the SARAB event and weekly meetups on Mondays and Tuesdays", () => {
    expect(eventsOn("2026-12-06").map((e) => e.title)).toContain("فعالية سرب");
    expect(eventsOn("2026-12-07").some((e) => e.title.includes("سرب"))).toBe(true);
    expect(eventsOn("2026-12-10").some((e) => e.title.includes("سرب · "))).toBe(false);
  });
});

function unlocked() {
  render(<SerbPhoneExperience />);
  fireEvent.click(screen.getAllByRole("button", { name: "فتح الشاشة" })[0]!);
}
function goHome() {
  fireEvent.keyDown(screen.getByRole("button", { name: "اسحب للأعلى للعودة للشاشة الرئيسية" }), { key: "Enter" });
}

describe("Every home screen and dock icon opens a working app", () => {
  const apps: [string, string][] = [
    ["الإعدادات", "settings-app"],
    ["الساعة", "clock-app"],
    ["التقويم", "calendar-app"],
    ["الطقس", "weather-app"],
    ["الخرائط", "maps-app"],
    ["الحاسبة", "calculator-app"],
    ["الكاميرا", "camera-app"],
    ["البريد", "mail-app"],
    ["App Store", "store-app"],
    ["الهاتف", "phone-app"],
    ["Safari", "safari-app"],
    ["الرسائل", "messages-app"],
    ["الموسيقى", "music-app"],
    ["بحث", "search-app"],
    ["Glitch", "glitch-app"],
  ];
  it.each(apps)("%s opens and the home gesture closes it", (label, testId) => {
    unlocked();
    const home = document.querySelector(".phone-home") as HTMLElement;
    fireEvent.click(within(home).getAllByRole("button", { name: label })[0]!);
    expect(screen.getByTestId(testId)).toBeInTheDocument();
    goHome();
    expect(screen.queryByTestId(testId)).not.toBeInTheDocument();
  });

  it("opens the five story apps too", () => {
    unlocked();
    for (const [label, check] of [
      ["WhatsApp", () => screen.getByRole("navigation", { name: "WhatsApp" })],
      ["الملاحظات", () => screen.getByTestId("notes-list")],
      ["الصور", () => screen.getByTestId("photos-grid")],
      ["Discord", () => screen.getByTestId("discord-app")],
    ] as const) {
      const home = document.querySelectorAll(".phone-home");
      fireEvent.click(within(home[home.length - 1] as HTMLElement).getByRole("button", { name: label }));
      expect(check()).toBeInTheDocument();
      goHome();
    }
  });
});

describe("Interactions inside apps", () => {
  it("Settings airplane mode and low power change the status bar", () => {
    unlocked();
    fireEvent.click(screen.getByTestId("home-app-settings"));
    fireEvent.click(screen.getByTestId("toggle-airplane"));
    expect(screen.getByTestId("status-airplane")).toBeInTheDocument();
    expect(screen.queryByTestId("status-wifi")).not.toBeInTheDocument();
    fireEvent.click(screen.getByTestId("settings-row-البطارية"));
    fireEvent.click(screen.getByTestId("toggle-low-power"));
    expect(document.querySelector("[data-low-power]")).not.toBeNull();
  });

  it("WhatsApp sends a typed message and opens the SARAB community", () => {
    unlocked();
    fireEvent.click(screen.getAllByRole("button", { name: "WhatsApp" })[0]!);
    fireEvent.click(screen.getByTestId("whatsapp-chat-row-sarab-all"));
    fireEvent.change(screen.getByTestId("whatsapp-input"), { target: { value: "تجربة من الجوال 🐝" } });
    fireEvent.click(screen.getByTestId("whatsapp-send"));
    expect(screen.getAllByTestId("whatsapp-message-text").at(-1)?.textContent).toBe("تجربة من الجوال 🐝");
    fireEvent.click(screen.getByRole("button", { name: "العودة للمحادثات" }));
    fireEvent.click(screen.getByRole("button", { name: "المجتمعات" }));
    expect(screen.getByTestId("community-group-sarab-all")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "التحديثات" }));
    fireEvent.click(screen.getByTestId("status-muath"));
    expect(screen.getByTestId("status-viewer")).toBeInTheDocument();
  });

  it("Notes can create a note and browse folders", () => {
    unlocked();
    fireEvent.click(screen.getAllByRole("button", { name: "الملاحظات" })[0]!);
    fireEvent.click(screen.getByTestId("notes-compose"));
    fireEvent.change(screen.getByTestId("note-editor-input"), { target: { value: "فكرة: سيشن عن الوكلاء" } });
    fireEvent.click(screen.getByRole("button", { name: "تم" }));
    expect(screen.getByTestId("own-note-item").textContent).toContain("فكرة: سيشن عن الوكلاء");
    fireEvent.click(screen.getByTestId("notes-folders-button"));
    fireEvent.click(screen.getByTestId("notes-folder-sarab"));
    expect(screen.getAllByTestId("note-list-title").length).toBeGreaterThan(0);
  });

  it("Files opens SARAB documents and the shared tab", () => {
    unlocked();
    fireEvent.click(screen.getAllByRole("button", { name: "الملفات" })[0]!);
    fireEvent.click(screen.getAllByTestId("files-folder-item")[1]!);
    fireEvent.click(screen.getAllByTestId("files-doc-item")[0]!);
    expect(screen.getByTestId("file-doc-body").textContent).toContain("سرب");
    fireEvent.click(screen.getByRole("button", { name: "تم" }));
    fireEvent.click(screen.getByRole("button", { name: "مشترك" }));
    expect(screen.getByTestId("files-shared").children.length).toBeGreaterThan(0);
  });

  it("Search finds Stratum and opens the note", () => {
    unlocked();
    fireEvent.click(screen.getByTestId("home-search"));
    fireEvent.change(screen.getByRole("searchbox", { name: "بحث في الجوال" }), { target: { value: "Stratum" } });
    const note = screen.getAllByTestId("search-result").find((el) => el.textContent?.includes("Stratum 🦅"));
    fireEvent.click(note!);
    expect(screen.getByTestId("note-detail-title").textContent).toBe("Stratum 🦅");
  });

  it("Mail opens, flags and links to Files", () => {
    unlocked();
    fireEvent.click(screen.getByTestId("home-app-mail"));
    fireEvent.click(screen.getByTestId("mail-row-paper-ready"));
    expect(screen.getByTestId("mail-body").textContent).toContain("Attention");
    fireEvent.click(screen.getByRole("button", { name: /Attention Is All You Need/ }));
    expect(screen.getByTestId("files-folder-contents")).toBeInTheDocument();
  });

  it("Discord opens on SARAB announcements with no discussion channels or composer", () => {
    unlocked();
    fireEvent.click(screen.getAllByRole("button", { name: "Discord" })[0]!);
    expect(screen.getByTestId("discord-active-channel").textContent).toContain("الإعلان");
    expect(screen.getAllByTestId("discord-history-message").length).toBeGreaterThanOrEqual(4);
    expect(screen.queryByTestId("discord-input")).not.toBeInTheDocument();
    expect(screen.getByTestId("discord-locked-text")).toBeInTheDocument();
  });

  it("Lock screen shows the SARAB notification after a few seconds and it opens Glitch", () => {
    vi.useFakeTimers();
    render(<SerbPhoneExperience />);
    expect(screen.queryByTestId("lock-sarab-notification")).not.toBeInTheDocument();
    act(() => vi.advanceTimersByTime(2700));
    const card = screen.getByTestId("lock-sarab-notification");
    expect(card.textContent).toContain("SARAB");
    expect(card.textContent).toContain("فيه شيء يستحق الاكتشاف 👀");
    expect(card.textContent).toContain("مو كل شيء يبدأ بإجابة... أحيانًا يبدأ بسؤال واحد.");
    fireEvent.click(card);
    expect(screen.getByTestId("glitch-app")).toBeInTheDocument();
  });

  it("Clock stopwatch runs and the lock screen flashlight toggles", () => {
    vi.useFakeTimers();
    render(<SerbPhoneExperience />);
    const torch = screen.getByTestId("lock-flashlight");
    fireEvent.click(torch);
    expect(torch).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(screen.getByTestId("lock-camera"));
    expect(screen.getByTestId("camera-app")).toBeInTheDocument();
    goHome();
    fireEvent.click(screen.getByTestId("home-app-clock"));
    fireEvent.click(screen.getByRole("button", { name: "ساعة الإيقاف" }));
    fireEvent.click(screen.getByTestId("stopwatch-toggle"));
    act(() => vi.advanceTimersByTime(1500));
    expect(screen.getByTestId("stopwatch-display").textContent).not.toBe("٠٠:٠٠,٠٠");
  });
});
