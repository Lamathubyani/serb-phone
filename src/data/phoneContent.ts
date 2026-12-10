/**
 * Local content for the built-in iPhone apps (Mail, Calendar, Phone, Messages, Safari,
 * Music, App Store, Maps, Weather, Clock). Story apps keep reading lost-phone-data.json;
 * this file only adds what those apps have no JSON section for. No network, no secrets.
 */
import type { PhoneLaunchTarget } from "@/types/iphone";

export const STORY_YEAR = 2026;
/** Story "today": Sunday 6 Dec 2026, the SARAB event day (meta.story_now). */
export const STORY_TODAY = "2026-12-06";
export const SIGNATURE = "سعود\nسرب — Beyond the Prompt 🐝";

/* ───────────── Contacts ───────────── */
export interface Contact {
  id: string;
  name: string;
  subtitle: string;
  phone: string;
  chat?: string;
  favorite?: boolean;
}
export const CONTACTS: Contact[] = [
  { id: "mom", name: "أمي", subtitle: "❤️", phone: "+966 5• ••• ••07", chat: "mom", favorite: true },
  { id: "lama", name: "لمى", subtitle: "سرب", phone: "+966 5• ••• ••18", chat: "lama", favorite: true },
  { id: "muath", name: "معاذ", subtitle: "سرب", phone: "+966 5• ••• ••41", chat: "muath", favorite: true },
  { id: "lamyaa", name: "لمياء", subtitle: "منسقة سرب", phone: "+966 5• ••• ••26" },
  { id: "faisal", name: "فيصل", subtitle: "سرب", phone: "+966 5• ••• ••93" },
  { id: "fadwa", name: "فدوى", subtitle: "سرب", phone: "+966 5• ••• ••55", chat: "fadwa" },
];

export interface RecentCall {
  id: string;
  contact: string;
  kind: "missed" | "incoming" | "outgoing";
  count?: number;
  when: string;
  via: string;
}
export const RECENT_CALLS: RecentCall[] = [
  { id: "c1", contact: "mom", kind: "missed", count: 3, when: "1:36 ص", via: "جوال" },
  { id: "c2", contact: "lamyaa", kind: "incoming", when: "أمس", via: "جوال" },
  { id: "c3", contact: "muath", kind: "outgoing", when: "أمس", via: "WhatsApp صوتي" },
  { id: "c4", contact: "fadwa", kind: "incoming", when: "الخميس", via: "جوال" },
  { id: "c5", contact: "faisal", kind: "outgoing", when: "الأربعاء", via: "جوال" },
];
export const VOICEMAILS = [
  {
    id: "vm1",
    contact: "mom",
    when: "أمس 11:48 م",
    duration: 12,
    transcript: "سعود يمه… الساعة صارت ١٢ إلا ربع. تعال نم بالبيت، فراشك جاهز 🤍",
  },
];

/* ───────────── Mail ───────────── */
export type MailBox = "inbox" | "sent" | "trash";
export interface MailItem {
  id: string;
  box: MailBox;
  from: string;
  to: string;
  subject: string;
  date: string;
  order: number;
  body: string;
  unread?: boolean;
  flagged?: boolean;
  attachment?: { name: string; target: PhoneLaunchTarget };
  action?: { label: string; target: PhoneLaunchTarget };
}
export const MAIL: MailItem[] = [
  {
    id: "lamyaa-setup",
    box: "inbox",
    from: "لمياء",
    to: "سعود",
    subject: "ترتيبات فعالية سرب 📦",
    date: "أمس",
    order: 90,
    unread: true,
    flagged: true,
    body:
      "سعود هلا،\n\nهذي القائمة النهائية لبكرة:\n• البوكس عند الباب\n• زاوية لكل مسار: Trend Tech، Paper to Plain Words، Building from Scratch، Prompt Engineering\n• الكراسي تكفي لأكثر من 100 شخص (إن شاء الله 😅)\n\nلمى وفدوى بيجون بدري يساعدون.\n\nلمياء\nمنسقة سرب 🐝",
    action: { label: "فتح قروب الفعالية", target: { appId: "whatsapp", whatsappChatId: "group-event8" } },
  },
  {
    id: "hall-confirm",
    box: "inbox",
    from: "فريق التنظيم",
    to: "سعود",
    subject: "تأكيد حجز القاعة — الأحد 6 ديسمبر",
    date: "4 ديسمبر",
    order: 80,
    body:
      "مرحبًا سعود،\n\nتم تأكيد حجز القاعة الرئيسية لفعالية سرب:\nالتاريخ: الأحد 6 ديسمبر\nالوقت: 3:30 م – 6:00 م\nالسعة: 120 شخص\n\nنرجو إعادة ترتيب القاعة بعد الانتهاء.\n\nفريق التنظيم",
    action: { label: "عرض في التقويم", target: { appId: "calendar", focus: "2026-12-06" } },
  },
  {
    id: "paper-ready",
    box: "inbox",
    from: "لمى",
    to: "سرب 🐝",
    subject: "شرح ورقة الأسبوع جاهز 📄",
    date: "4 ديسمبر",
    order: 75,
    body:
      "هلا كلكم،\n\nحطيت شرح «Attention Is All You Need» بكلام بسيط في مجلد Paper to Plain Words.\nلو فيه شي مو واضح قولوا لي قبل الثلوث عشان نعدّله سوا.\n\nلمى",
    attachment: {
      name: "Attention Is All You Need — بكلام بسيط.pdf",
      target: { appId: "files", focus: "Paper to Plain Words" },
    },
  },
  {
    id: "qwen-notes",
    box: "inbox",
    from: "معاذ",
    to: "سعود",
    subject: "ملخص تجربتي مع Qwen المحلي",
    date: "2 ديسمبر",
    order: 70,
    unread: true,
    body:
      "سعود،\n\nزي ما وعدتك، كتبت خطوات تشغيل المودل على اللابتوب بدون نت. الملف في مجلد سرب.\nأتوقع نقدر نربطه بملاحظات أوبسيديان، يمكن يفيد Stratum؟ 👀\n\nمعاذ",
    attachment: { name: "تجربة Qwen المحلي.md", target: { appId: "files", focus: "سرب 🐝" } },
  },
  {
    id: "reem-question",
    box: "inbox",
    from: "فدوى",
    to: "سعود",
    subject: "سؤال: هل أقدر أنضم لسرب؟",
    date: "1 ديسمبر",
    order: 60,
    body:
      "السلام عليكم سعود،\n\nسمعت عن سرب من لمى وحسيت إنه لناس معيّنين بس.\nأنا مبتدئة، بس عندي تجربة بسيطة مع أوبسيديان والـ AI وودي أشاركها. هل أقدر أحضر؟\n\nفدوى",
  },
  {
    id: "holberton-invite",
    box: "inbox",
    from: "Holberton School",
    to: "سعود",
    subject: "Welcome to Holberton School — your Discord invite 📩",
    date: "1 نوفمبر",
    order: 40,
    body:
      "Hi Saud,\n\nWelcome to Holberton School!\nYour invitation to the Campus — Saudi Arabia Discord server is ready. Announcements, help channels and class rooms all live there.\n\nSee you on campus,\nThe Holberton Team",
    action: { label: "فتح Discord", target: { appId: "discord", discordServerId: "holberton", discordChannelId: "announcements" } },
  },
  {
    id: "reem-reply",
    box: "sent",
    from: "سعود",
    to: "فدوى",
    subject: "رد: سؤال: هل أقدر أنضم لسرب؟",
    date: "1 ديسمبر",
    order: 61,
    body:
      "هلا فدوى،\n\nأكيد! سرب يجمع المهتمين بالذكاء الاصطناعي من جميع الدفعات، والشرط الوحيد الفضول.\nتعالي الاثنين، وجيبي تجربة أوبسيديان معك 👀\n\n" + SIGNATURE,
  },
  {
    id: "hall-request",
    box: "sent",
    from: "سعود",
    to: "فريق التنظيم",
    subject: "طلب حجز قاعة لفعالية سرب",
    date: "1 ديسمبر",
    order: 59,
    body:
      "السلام عليكم،\n\nنحتاج القاعة الرئيسية يوم الأحد 6 ديسمبر من 3:30 م لفعالية تعريفية مفتوحة لجميع الدفعات (أكثر من 100 شخص).\nالفعالية من تنظيم مجتمع سرب.\n\nشاكرين لكم،\n" + SIGNATURE,
  },
  {
    id: "promo",
    box: "trash",
    from: "عروض الإلكترونيات",
    to: "سعود",
    subject: "خصم ٣٠٪ على كروت الشاشة 🔥",
    date: "28 نوفمبر",
    order: 20,
    body: "لا تفوّت العرض! كروت شاشة بأسعار ما تتكرر.\n\n(سعود: مغري للتدريب… بس لا 🫠)",
  },
];

/* ───────────── Calendar ───────────── */
export type EventTone = "violet" | "cyan" | "amber" | "green" | "coral";
export interface CalendarEvent {
  id: string;
  title: string;
  date: string;
  start: string;
  end?: string;
  allDay?: boolean;
  location?: string;
  notes?: string;
  tone: EventTone;
  link?: { label: string; target: PhoneLaunchTarget };
}
export const CALENDAR_EVENTS: CalendarEvent[] = [
  { id: "food-day", title: "يوم الأكل العالمي 🍽️", date: "2026-10-16", start: "", allDay: true, tone: "amber" },
  {
    id: "launch",
    title: "انطلاق سرب: Beyond the Prompt 🐝",
    date: "2026-10-27",
    start: "21:00",
    end: "22:30",
    location: "Discord · سرب",
    notes: "المسارات: Trend Tech · Paper to Plain Words · Building from Scratch",
    tone: "violet",
    link: { label: "فتح سيرفر سرب", target: { appId: "discord", discordServerId: "serb", discordChannelId: "announce" } },
  },
  {
    id: "member-session",
    title: "سيشن من عضوة بالمجتمع — ندعمها",
    date: "2026-11-03",
    start: "17:00",
    end: "18:00",
    location: "أكاديمية طويق",
    tone: "green",
  },
  {
    id: "scratch",
    title: "تحدي Building from Scratch",
    date: "2026-11-18",
    start: "19:30",
    end: "21:00",
    location: "Discord · سرب",
    tone: "cyan",
  },
  {
    id: "paper",
    title: "Paper to Plain Words: Attention",
    date: "2026-12-04",
    start: "20:00",
    end: "21:00",
    location: "Discord · سرب",
    notes: "شرح لمى + نقاش",
    tone: "cyan",
    link: { label: "فتح الشرح في الملفات", target: { appId: "files", focus: "Paper to Plain Words" } },
  },
  {
    id: "setup",
    title: "ترتيب القاعة مع لمياء",
    date: "2026-12-06",
    start: "14:30",
    end: "15:45",
    location: "أكاديمية طويق",
    notes: "البوكس والزوايا والكراسي",
    tone: "amber",
  },
  {
    id: "event8",
    title: "فعالية سرب",
    date: "2026-12-06",
    start: "16:05",
    end: "18:00",
    location: "أكاديمية طويق — القاعة الرئيسية",
    notes: "فعالية لأكثر من 100 شخص 🙂",
    tone: "coral",
    link: { label: "فتح قروب الفعالية", target: { appId: "whatsapp", whatsappChatId: "group-event8" } },
  },
  {
    id: "prompt-first",
    title: "Prompt Engineering — أول لقاء (جديد)",
    date: "2026-12-08",
    start: "20:30",
    end: "21:30",
    location: "Discord · سرب",
    tone: "violet",
    link: { label: "فتح إعلانات سرب", target: { appId: "discord", discordServerId: "serb", discordChannelId: "announce" } },
  },
  {
    id: "stratum-beta",
    title: "Stratum 🦅 — بيتا داخلية 🤫",
    date: "2026-12-14",
    start: "22:00",
    end: "23:30",
    location: "اللابتوب",
    tone: "violet",
    link: { label: "فتح ملاحظة Stratum", target: { appId: "notes", noteTitle: "Stratum 🦅" } },
  },
];
/** Weekly SARAB meetups: Monday and Tuesday, morning and evening (since launch week). */
export const RECURRING_EVENTS = [
  { id: "morning", title: "سرب · الصباحي ☀️", weekdays: [1, 2], start: "10:00", end: "11:30", tone: "cyan" as EventTone, location: "أكاديمية طويق" },
  { id: "evening", title: "سرب · المسائي 🌙", weekdays: [1, 2], start: "19:00", end: "21:00", tone: "violet" as EventTone, location: "أكاديمية طويق" },
];
export const RECURRING_FROM = "2026-10-26";

/* ───────────── Messages (SMS / iMessage) ───────────── */
export interface SmsThread {
  id: string;
  name: string;
  imessage: boolean;
  messages: { from: "me" | "them"; text: string; t: string }[];
}
export const SMS_THREADS: SmsThread[] = [
  {
    id: "tuwaiq",
    name: "فريق التنظيم",
    imessage: false,
    messages: [
      { from: "them", t: "أمس 6:00 م", text: "تذكير: فعالية سرب يوم الأحد الساعة 4:05 م في القاعة الرئيسية." },
    ],
  },
  {
    id: "faisal",
    name: "فيصل",
    imessage: true,
    messages: [
      { from: "them", t: "أمس 5:02 ص", text: "أرسلت لك صوري من الجامعة 📸 اختار اللي تبي" },
      { from: "me", t: "أمس 5:04 ص", text: "كفو! بنطبل لك 😂" },
      { from: "them", t: "أمس 5:05 ص", text: "اي شي يخدم المجتمع 🫡" },
    ],
  },
  {
    id: "carrier",
    name: "مزوّد الخدمة",
    imessage: false,
    messages: [
      { from: "them", t: "الخميس", text: "استهلكت ٨٠٪ من باقة البيانات. للتجديد أرسل ١ إلى ٩٠٠." },
    ],
  },
];

/* ───────────── Safari ───────────── */
export interface WebPage {
  id: string;
  title: string;
  url: string;
  summary: string[];
  internal?: { label: string; target: PhoneLaunchTarget };
}
export const WEB_PAGES: WebPage[] = [
  {
    id: "attention",
    title: "Attention Is All You Need",
    url: "https://arxiv.org/abs/1706.03762",
    summary: [
      "ورقة 2017 اللي قدّمت معمارية Transformer.",
      "فكرتها: المودل يشوف الجملة كلها مرة وحدة ويحدد لكل كلمة وش الكلمات اللي لازم ينتبه لها.",
      "ملاحظة سعود: شرحناها في Paper to Plain Words 4 ديسمبر.",
    ],
    internal: { label: "فتح شرح لمى", target: { appId: "files", focus: "Paper to Plain Words" } },
  },
  {
    id: "ollama",
    title: "Ollama — شغّل مودلات لغوية محليًا",
    url: "https://ollama.com",
    summary: [
      "أداة تشغّل مودلات لغوية مفتوحة على جهازك بدون إنترنت.",
      "معاذ جربها مع Qwen وكتب الخطوات.",
    ],
    internal: { label: "فتح تجربة معاذ", target: { appId: "files", focus: "سرب 🐝" } },
  },
  {
    id: "obsidian-graph",
    title: "Obsidian Help — Graph view",
    url: "https://help.obsidian.md/Plugins/Graph+view",
    summary: [
      "عرض الشبكة يرسم كل ملاحظة كنقطة، وكل رابط بين ملاحظتين كخط.",
      "تقدر تخفي أسماء الملفات من الإعدادات… (عشان محد يشوف وش في Stratum 🤫)",
    ],
    internal: { label: "فتح ملاحظة Stratum", target: { appId: "notes", noteTitle: "Stratum 🦅" } },
  },
  {
    id: "hf-models",
    title: "Hugging Face — Models",
    url: "https://huggingface.co/models",
    summary: ["مكتبة ضخمة من المودلات المفتوحة. نستخدمها في تحديات Building from Scratch."],
  },
  {
    id: "prompting",
    title: "دليل كتابة البرومبت",
    url: "https://www.promptingguide.ai",
    summary: [
      "أساسيات: وضوح، أمثلة، وتقسيم المهمة لخطوات.",
      "ملاحظة سعود: نفس قواعدي تقريبًا 😏 — شوف ملاحظة «قواعدي في البرومبت».",
    ],
    internal: { label: "فتح قواعدي", target: { appId: "notes", noteTitle: "قواعدي في البرومبت ✍️" } },
  },
];
export const SAFARI_FAVORITES = ["attention", "ollama", "obsidian-graph", "hf-models", "prompting"];
export const SAFARI_HISTORY = [
  { query: "obsidian graph view hide file names", page: "obsidian-graph", when: "أمس" },
  { query: "كيف أدرب مودل صغير من الصفر", page: "hf-models", when: "أمس" },
  { query: "ollama qwen arabic", page: "ollama", when: "2 ديسمبر" },
  { query: "attention is all you need شرح بسيط", page: "attention", when: "1 ديسمبر" },
  { query: "قهوة مفتوحة الحين قريب طويق", page: null, when: "3 نوفمبر" },
];

/* ───────────── Music (synthesised locally with Web Audio) ───────────── */
export interface Track {
  id: string;
  title: string;
  artist: string;
  seconds: number;
  /** Root notes (Hz) of the looped chord progression. */
  chords: number[][];
  bpm: number;
}
export interface Playlist {
  id: string;
  title: string;
  subtitle: string;
  tone: EventTone;
  tracks: Track[];
}
export const PLAYLISTS: Playlist[] = [
  {
    id: "tuwaiq-nights",
    title: "سهر طويق 🌙",
    subtitle: "قائمة سعود · لليالي الدبلوي",
    tone: "violet",
    tracks: [
      { id: "t1", title: "٣ الفجر", artist: "سرب Lo-fi", seconds: 154, bpm: 70, chords: [[220, 261.6, 329.6], [196, 246.9, 293.7], [174.6, 220, 261.6], [196, 246.9, 293.7]] },
      { id: "t2", title: "ماتشا ومفعولها", artist: "سرب Lo-fi", seconds: 132, bpm: 78, chords: [[261.6, 329.6, 392], [220, 261.6, 329.6], [246.9, 293.7, 370], [196, 246.9, 293.7]] },
      { id: "t3", title: "دبلوي خمس ساعات", artist: "سرب Lo-fi", seconds: 176, bpm: 64, chords: [[146.8, 174.6, 220], [130.8, 164.8, 196], [116.5, 146.8, 174.6], [130.8, 164.8, 196]] },
      { id: "t4", title: "صباحنا معكوس", artist: "سرب Lo-fi", seconds: 141, bpm: 84, chords: [[293.7, 370, 440], [329.6, 415.3, 493.9], [277.2, 349.2, 415.3], [246.9, 311.1, 370]] },
    ],
  },
  {
    id: "focus",
    title: "تركيز · Deep Work",
    subtitle: "للسيشنات الطويلة",
    tone: "cyan",
    tracks: [
      { id: "f1", title: "Gradient Descent", artist: "Beyond the Prompt", seconds: 188, bpm: 60, chords: [[110, 164.8, 220], [98, 146.8, 196]] },
      { id: "f2", title: "Attention", artist: "Beyond the Prompt", seconds: 164, bpm: 66, chords: [[130.8, 196, 261.6], [146.8, 220, 293.7], [123.5, 185, 246.9]] },
    ],
  },
  {
    id: "podcast",
    title: "Paper to Plain Words 🎧",
    subtitle: "بودكاست سرب · لمى وفدوى",
    tone: "amber",
    tracks: [
      { id: "p1", title: "الحلقة ٣: Attention بكلام بسيط", artist: "لمى وفدوى", seconds: 210, bpm: 56, chords: [[196, 246.9, 293.7]] },
      { id: "p2", title: "الحلقة ٢: RAG وطالب الـ open book", artist: "فدوى", seconds: 186, bpm: 56, chords: [[174.6, 220, 261.6]] },
    ],
  },
];

/* ───────────── App Store ───────────── */
export interface StoreApp {
  id: string;
  name: string;
  developer: string;
  category: string;
  rating: number;
  blurb: string;
  description: string;
  colors: [string, string];
  installed?: boolean;
  opens?: PhoneLaunchTarget;
  update?: string;
}
export const STORE_APPS: StoreApp[] = [
  { id: "claude", name: "Claude", developer: "Anthropic", category: "الإنتاجية", rating: 4.7, colors: ["#d97757", "#b8573a"], blurb: "مساعد للكتابة والتحليل والبرمجة", description: "مساعد ذكاء اصطناعي للكتابة والتحليل ومراجعة الكود." },
  { id: "chatgpt", name: "ChatGPT", developer: "OpenAI", category: "الإنتاجية", rating: 4.8, colors: ["#10a37f", "#0b7a5f"], blurb: "اسأل، اكتب، تعلّم", description: "مساعد محادثة عام. مفيد للأسئلة السريعة وتجارب البرومبت في مسار Prompt Engineering." },
  { id: "gemini", name: "Gemini", developer: "Google", category: "الإنتاجية", rating: 4.6, colors: ["#4f7cff", "#8b5cf6"], blurb: "مساعد Google الذكي", description: "مساعد ذكاء اصطناعي من Google، يتكامل مع خدماتها." },
  { id: "perplexity", name: "Perplexity", developer: "Perplexity AI", category: "مراجع", rating: 4.7, colors: ["#1f6f78", "#134e54"], blurb: "بحث بإجابات ومصادر", description: "محرك بحث يجاوب ويذكر مصادره. نستخدمه قبل نختار ورقة الأسبوع." },
  { id: "notebooklm", name: "NotebookLM", developer: "Google", category: "التعليم", rating: 4.5, colors: ["#2b2b2b", "#555555"], blurb: "حوّل مصادرك لملاحظات وبودكاست", description: "ترفع أوراقك ويطلع لك ملخصات وأسئلة وحتى بودكاست صوتي. فكرة بودكاست سرب جت منه 🎧" },
  { id: "obsidian", name: "Obsidian", developer: "Dynalist Inc.", category: "الإنتاجية", rating: 4.6, colors: ["#7c3aed", "#4c1d95"], blurb: "ملاحظات مترابطة على جهازك", description: "ملاحظات Markdown مترابطة مع عرض شبكي. قلب مشروع Stratum 🦅 (واللي يقول إنها كذبة… 😏).", installed: true, opens: { appId: "notes", noteTitle: "Stratum 🦅" }, update: "تحسينات Graph view وإصلاحات" },
  { id: "notion", name: "Notion", developer: "Notion Labs", category: "الإنتاجية", rating: 4.7, colors: ["#3a3a3a", "#111111"], blurb: "مساحة عمل للفريق", description: "صفحات وجداول وقوائم مهام. لمياء تنظم فيه جداول الفعاليات." },
  { id: "github", name: "GitHub", developer: "GitHub", category: "أدوات المطوّرين", rating: 4.8, colors: ["#30363d", "#0d1117"], blurb: "الكود معك وين ما رحت", description: "تابع الـ repos والـ pull requests من جوالك.", installed: true, update: "إشعارات أسرع للمراجعات" },
  { id: "discord", name: "Discord", developer: "Discord Inc.", category: "التواصل", rating: 4.6, colors: ["#5865f2", "#4752c4"], blurb: "سيرفرات المجتمع", description: "بيت سرب الرقمي: المسارات، الإعلانات، والنقاشات.", installed: true, opens: { appId: "discord", discordServerId: "serb", discordChannelId: "announce" } },
  { id: "whatsapp", name: "WhatsApp", developer: "WhatsApp Inc.", category: "التواصل", rating: 4.7, colors: ["#25d366", "#128c7e"], blurb: "رسائل ومكالمات", description: "قروبات الفعالية وكل الدفعات.", installed: true, opens: { appId: "whatsapp" } },
];

/* ───────────── Maps (illustrative local map, not real geography) ───────────── */
export interface MapPlace {
  id: string;
  name: string;
  subtitle: string;
  x: number;
  y: number;
  tone: EventTone;
  minutes?: number;
  note?: string;
  link?: { label: string; target: PhoneLaunchTarget };
}
export const MAP_ORIGIN = { x: 520, y: 470 };
export const MAP_PLACES: MapPlace[] = [
  { id: "tuwaiq", name: "أكاديمية طويق", subtitle: "مقر سرب 🐝 · أنت هنا", x: 520, y: 470, tone: "violet", note: "اللقاءات: الاثنين والثلوث" },
  { id: "hall", name: "القاعة الرئيسية", subtitle: "فعالية سرب · ٤:٠٥ م", x: 585, y: 430, tone: "coral", minutes: 3, link: { label: "قروب الفعالية", target: { appId: "whatsapp", whatsappChatId: "group-event8" } } },
  { id: "home", name: "البيت 🏠", subtitle: "أمي تنتظر…", x: 190, y: 760, tone: "green", minutes: 18, note: "«تعال نم بالبيت»", link: { label: "رسالة لأمي", target: { appId: "whatsapp", whatsappChatId: "mom" } } },
  { id: "cafe", name: "كوفي الاسبريسو ☕", subtitle: "محطة معاذ اليومية", x: 690, y: 600, tone: "amber", minutes: 6, link: { label: "محادثة معاذ", target: { appId: "whatsapp", whatsappChatId: "muath" } } },
  { id: "ksu", name: "جامعة الملك سعود", subtitle: "صور فيصل 📸", x: 330, y: 250, tone: "cyan", minutes: 14 },
  { id: "matcha", name: "محل الماتشا 🍵", subtitle: "مفضّل لمى", x: 760, y: 300, tone: "green", minutes: 9 },
];

/* ───────────── Weather (local demonstration data) ───────────── */
export interface WeatherCity {
  id: string;
  name: string;
  timeZone: string;
  /** Coordinates for the live forecast (Open-Meteo). */
  lat: number;
  lon: number;
  /** Local sample values, used only when the live forecast cannot be reached. */
  high: number;
  low: number;
  pattern: ("sun" | "cloud" | "partly" | "rain" | "wind")[];
}
export const WEATHER_CITIES: WeatherCity[] = [
  { id: "riyadh", name: "الرياض", timeZone: "Asia/Riyadh", lat: 24.7136, lon: 46.6753, high: 23, low: 11, pattern: ["sun", "sun", "partly", "sun", "wind", "sun", "cloud"] },
  { id: "jeddah", name: "جدة", timeZone: "Asia/Riyadh", lat: 21.4858, lon: 39.1925, high: 30, low: 22, pattern: ["partly", "sun", "sun", "cloud", "sun", "rain", "sun"] },
  { id: "abha", name: "أبها", timeZone: "Asia/Riyadh", lat: 18.2164, lon: 42.5053, high: 19, low: 8, pattern: ["cloud", "rain", "partly", "cloud", "sun", "partly", "rain"] },
  { id: "dammam", name: "الدمام", timeZone: "Asia/Riyadh", lat: 26.4207, lon: 50.0888, high: 24, low: 14, pattern: ["wind", "sun", "partly", "sun", "cloud", "sun", "sun"] },
];

/* ───────────── Clock ───────────── */
export const WORLD_CLOCKS = [
  { id: "riyadh", city: "الرياض", timeZone: "Asia/Riyadh" },
  { id: "london", city: "لندن", timeZone: "Europe/London" },
  { id: "sf", city: "سان فرانسيسكو", timeZone: "America/Los_Angeles" },
  { id: "tokyo", city: "طوكيو", timeZone: "Asia/Tokyo" },
];
export const DEFAULT_ALARMS = [
  { id: "a1", time: "06:23", label: "من أصبح أفلح", on: false },
  { id: "a2", time: "09:30", label: "سرب · الصباحي ☀️", on: true },
  { id: "a3", time: "15:30", label: "ترتيب القاعة — الفعالية", on: true },
];
