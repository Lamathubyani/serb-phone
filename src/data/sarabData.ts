import type {
  AppId,
  BannerNotification,
  CalendarEventItem,
  DiscordChannel,
  NoteItem,
  ReminderItem,
  TeamMember,
  WhatsAppChat,
} from "@/types/iphone";

export const OWNER_NAME = "سعود";
export const OWNER_EMAIL = "saud@sarab.ai";

export const TEAM_MEMBERS: Record<TeamMember["id"], TeamMember> = {
  saud: {
    id: "saud",
    name: "سعود",
    handle: "@saud.sarab",
    roleTitle: "قائد فريق سرب",
    roleBadge: "Leader",
    status: "online",
    customStatus: "نجهز لدفعة 8 بأكاديمية طويق 🚀",
    avatarBg: "from-[oklch(0.62_0.18_292)] to-[oklch(0.55_0.16_250)]",
    initials: "س",
  },
  lama: {
    id: "lama",
    name: "لمى",
    handle: "@lama.ai",
    roleTitle: "الأفكار الإبداعية والفعاليات",
    roleBadge: "Creative",
    status: "online",
    customStatus: "أفكار جديدة للقاء الجاي ✨",
    avatarBg: "from-[oklch(0.69_0.18_14)] to-[oklch(0.66_0.17_345)]",
    initials: "ل",
  },
  lamia: {
    id: "lamia",
    name: "لمياء",
    handle: "@lamia.exp",
    roleTitle: "الأنشطة التفاعلية وتجربة المجتمع",
    roleBadge: "Activities",
    status: "online",
    customStatus: "تحديات تفاعلية لدفعة 8 🎯",
    avatarBg: "from-[oklch(0.75_0.14_215)] to-[oklch(0.62_0.16_245)]",
    initials: "لم",
  },
  fadwa: {
    id: "fadwa",
    name: "فدوى",
    handle: "@fadwa.ops",
    roleTitle: "التنظيم والتنفيذ",
    roleBadge: "Operations",
    status: "online",
    customStatus: "مراجعة الجدول والقاعة ✅",
    avatarBg: "from-[oklch(0.72_0.15_162)] to-[oklch(0.58_0.14_185)]",
    initials: "فد",
  },
  muath: {
    id: "muath",
    name: "معاذ",
    handle: "@muath.ml",
    roleTitle: "التقنية ومختبر الذكاء الاصطناعي",
    roleBadge: "AI Lab",
    status: "idle",
    customStatus: "أجرب Agent جديد لدفعة 8 🤖",
    avatarBg: "from-[oklch(0.68_0.16_260)] to-[oklch(0.55_0.19_290)]",
    initials: "م",
  },
  fasil: {
    id: "fasil",
    name: "فصيل",
    handle: "@fasil.dev",
    roleTitle: "التطوير والملاحظات",
    roleBadge: "Strategy",
    status: "online",
    customStatus: "مراجعة تفاصيل التحدي 💡",
    avatarBg: "from-[oklch(0.76_0.16_74)] to-[oklch(0.66_0.18_42)]",
    initials: "فص",
  },
};

export const TEAM_LIST: TeamMember[] = [
  TEAM_MEMBERS.saud,
  TEAM_MEMBERS.lama,
  TEAM_MEMBERS.lamia,
  TEAM_MEMBERS.fadwa,
  TEAM_MEMBERS.muath,
  TEAM_MEMBERS.fasil,
];

export const DISCORD_CHANNELS: DiscordChannel[] = [
  {
    id: "event-planning",
    name: "event-planning",
    category: "الفريق",
    topic: "تخطيط وتنسيق فعاليات دفعة 8 — مجتمع سرب",
    unread: 4,
    messages: [
      {
        id: "ep-1",
        authorId: "saud",
        timestamp: "اليوم 7:12 م",
        content:
          "مساء الخير يا رهيبين 👋 نبي اليوم نثبّت خطة فعاليات دفعة 8، نبي شي يخلّي أول أسبوع لهم تجربة ما تنسى وتفتح شهيتهم على الذكاء الاصطناعي من أول يوم.",
        reactions: [
          { emoji: "🔥", count: 5, reacted: true },
          { emoji: "🐝", count: 4 },
        ],
      },
      {
        id: "ep-2",
        authorId: "lama",
        timestamp: "اليوم 7:14 م",
        content:
          "أهلاً سعود! عندي فكرة بتعجبكم: بدل التعريف التقليدي الممل، نسوي فعالية «ابنِ فكرتك في 30 دقيقة» — نقسمهم فرق صغيرة وكل فريق يطلع بـ Prototype حقيقي باستخدام أدوات AI!",
        reactions: [
          { emoji: "🤩", count: 4 },
          { emoji: "💡", count: 3 },
        ],
      },
      {
        id: "ep-3",
        authorId: "lamia",
        timestamp: "اليوم 7:15 م",
        replyTo: {
          authorName: "لمى",
          preview: "نسوي فعالية «ابنِ فكرتك في 30 دقيقة»...",
        },
        content:
          "الله يا لمى الفكرة تجنن! ونقدر نضيف قبلها كسر جليد تفاعلي «تحدي البرومبت الأسرع» — نعطيهم صورة أو مشكلة واقعية بالسعودية وأفضل برومبت يفوز بنقاط للفريق 🎯",
        reactions: [{ emoji: "👏", count: 5 }],
      },
      {
        id: "ep-4",
        authorId: "muath",
        timestamp: "اليوم 7:17 م",
        content:
          "حلو مررة! وأنا أقدر أجهز لهم Live AI Sandbox فيه نماذج محلية ووكلاء ذكيين (Agents) يجربونها قدام الكل عشان يشوفون كيف الفكرة تتحول من مجرد نص إلى أداة شغالة 🤖⚡",
        reactions: [
          { emoji: "🤖", count: 6, reacted: true },
          { emoji: "⚡", count: 3 },
        ],
      },
      {
        id: "ep-5",
        authorId: "fadwa",
        timestamp: "اليوم 7:19 م",
        content:
          "ممتازين كلكم 👌 من ناحية التنفيذ والوقت: نقسم اللقاء 3 فقرات — 20 دقيقة ترحيب وكسر جليد مع لمياء، 40 دقيقة تجربة معاذ وورشة لمى، وآخر 25 دقيقة عرض سريع وقهوة وتعارف. القاعة بطويق جاهزة بس نثبت عدد المقاعد والضيافة.",
        reactions: [{ emoji: "✅", count: 5 }],
      },
      {
        id: "ep-6",
        authorId: "fasil",
        timestamp: "اليوم 7:21 م",
        content:
          "التوزيع رهيب يا فدوى، وعندي إضافة بسيطة: نخلي فيه زاوية «جدار الأفكار» أي أحد عنده فكرة مشروع AI يكتبها ونرجع لها بجلسات الأسبوع الجاي عشان ما يروح الحماس بعد اللقاء.",
        reactions: [
          { emoji: "🧠", count: 4 },
          { emoji: "❤️", count: 3 },
        ],
      },
      {
        id: "ep-7",
        authorId: "saud",
        timestamp: "اليوم 7:23 م",
        content:
          "يا سلام عليكم هذا الشغل اللي يبيض الوجه! خلاص اعتمدنا الثلاث فقرات + جدار الأفكار 🔥 فدوى ثبّتي القاعة، معاذ جهز الديمو، لمى ولمياء نسقوا بطاقات التحدي، وفصيل خلنا نراجع التفاصيل سوا بعد الاجتماع. والقهوة عليّ لا تشيلون هم 😂☕",
        reactions: [
          { emoji: "☕", count: 6, reacted: true },
          { emoji: "😂", count: 4 },
          { emoji: "🚀", count: 5 },
        ],
      },
      {
        id: "ep-8",
        authorId: "lama",
        timestamp: "اليوم 7:24 م",
        content: "تمم سعود! بس لا تنام بطويق اليوم تكفى أمك بتذبحنا 😂",
        reactions: [{ emoji: "💀", count: 5 }],
      },
    ],
  },
  {
    id: "general",
    name: "general",
    category: "المجتمع",
    topic: "المساحة العامة لنقاشات أعضاء مجتمع سرب",
    unread: 1,
    messages: [
      {
        id: "gen-1",
        authorId: "saud",
        timestamp: "أمس 9:05 م",
        content:
          "حياكم الله جميعاً في سرب 🐝 هنا نشارك تجاربنا، أسئلتنا، وحتى الأخطاء اللي تعلمنا منها في عالم الذكاء الاصطناعي.",
        reactions: [{ emoji: "🐝", count: 9 }],
      },
      {
        id: "gen-2",
        authorId: "lamia",
        timestamp: "أمس 9:12 م",
        content:
          "أحلى شي في هالمجتمع إن أي فكرة تبدأ بسؤال بسيط، فجأة تتحول لمشروع كامل بنهاية الأسبوع ✨",
      },
      {
        id: "gen-3",
        authorId: "fasil",
        timestamp: "اليوم 2:30 م",
        content: "مين جرب آخر تحديث لنماذج الصوت العربية؟ الجودة صارت خيالية صراحة!",
        reactions: [{ emoji: "🔥", count: 4 }],
      },
    ],
  },
  {
    id: "team-discussions",
    name: "team-discussions",
    category: "الفريق",
    topic: "تنسيق الفريق الأسبوعي ومشاركة التحديثات",
    messages: [
      {
        id: "td-1",
        authorId: "fadwa",
        timestamp: "أمس 4:15 م",
        content: "رفعت ملف توزيع المهام لشهر ديسمبر، شيكوا عليه وعطوني ملاحظاتكم قبل اجتماع الليلة.",
      },
      {
        id: "td-2",
        authorId: "saud",
        timestamp: "أمس 4:22 م",
        content: "يعطيك العافية فدوى، شيكت عليه وكل شي مرتب. بنمر عليه سريع باجتماع اليوم الساعة 8.",
        reactions: [{ emoji: "👍", count: 4 }],
      },
      {
        id: "td-3",
        authorId: "fasil",
        timestamp: "اليوم 1:10 م",
        content: "حدثت خطة جلسة تبادل المعرفة وأضفت فقرة أسئلة مفتوحة للمبتدئين.",
      },
    ],
  },
  {
    id: "cohort-8",
    name: "cohort-8",
    category: "الفريق",
    topic: "كل ما يخص استقبال وتجربة الدفعة الثامنة",
    unread: 1,
    messages: [
      {
        id: "c8-1",
        authorId: "lama",
        timestamp: "اليوم 5:02 م",
        content: "صممت ثيم ترحيب دفعة 8 بنفس ألوان هوية سرب البكسلية — طلع فخم بشكل! 💜🩵",
        reactions: [{ emoji: "💜", count: 6 }],
      },
      {
        id: "c8-2",
        authorId: "lamia",
        timestamp: "اليوم 5:09 م",
        content: "جهزت استبيان سريع نعرف فيه اهتمامات كل شخص بدفعة 8 (رؤية حاسوبية، وكلاء AI، منتجات ذكية).",
      },
      {
        id: "c8-3",
        authorId: "saud",
        timestamp: "اليوم 5:14 م",
        content: "ممتاز، كذا نقدر نربط كل شخص بالتحدي اللي يناسب شغفه من أول جلسة.",
      },
    ],
  },
  {
    id: "ai-lab",
    name: "ai-lab",
    category: "المختبر",
    topic: "تجارب، نماذج، وأدوات الذكاء الاصطناعي العملية",
    messages: [
      {
        id: "lab-1",
        authorId: "muath",
        timestamp: "اليوم 3:40 م",
        content:
          "يا شباب جربت أربط RAG عربي مع وكيل يلخص أوراق بحثية ويعطي أمثلة كود مباشرة — السرعة تحت ثانيتين! بنعرضه في AI Challenge 🔥",
        reactions: [
          { emoji: "🤯", count: 5 },
          { emoji: "💻", count: 4 },
        ],
      },
      {
        id: "lab-2",
        authorId: "fasil",
        timestamp: "اليوم 3:47 م",
        content: "أسطوري يا معاذ! ارسل لي الـ repo أجربه على بيانات المشاريع السابقة.",
      },
      {
        id: "lab-3",
        authorId: "saud",
        timestamp: "اليوم 3:55 م",
        content: "هذا بالضبط روح سرب: تجربة حقيقية ومشاركة مباشرة بدل الكلام النظري بس 🙌",
      },
    ],
  },
  {
    id: "random",
    name: "random",
    category: "المجتمع",
    topic: "سواليف، قهوة، ولحظات خارج وقت الشغل",
    messages: [
      {
        id: "rnd-1",
        authorId: "fasil",
        timestamp: "أمس 11:20 م",
        content: "كم كوب قهوة شربتم اليوم؟ أنا وصلت الثالث وأحس إني أسمع الألوان 😂",
        reactions: [{ emoji: "😂", count: 6 }],
      },
      {
        id: "rnd-2",
        authorId: "fadwa",
        timestamp: "أمس 11:24 م",
        content: "أهم شي القهوة السعودية في اجتماع بكرة، شفتوا طاولة الضيافة المرة الماضية كانت تفتح النفس!",
      },
      {
        id: "rnd-3",
        authorId: "lama",
        timestamp: "اليوم 12:05 م",
        content: "سعود يقول بيطلع بدري من طويق اليوم... نراهن الساعة كم بيطلع؟ 😂",
        reactions: [{ emoji: "👀", count: 5 }],
      },
    ],
  },
];

export const WHATSAPP_CHATS: WhatsAppChat[] = [
  {
    id: "mom",
    name: "أمي ❤️",
    subtitle: "متصل الآن",
    pinned: true,
    unread: 2,
    lastTime: "9:38 م",
    avatarText: "❤️",
    avatarTone: "from-[oklch(0.68_0.19_15)] to-[oklch(0.56_0.18_350)]",
    messages: [
      {
        id: "m-1",
        sender: "saud",
        text: "يمه شكلي اليوم بنام بطويق، ضغط الشغل والمشاريع مو طبيعي 😂",
        timestamp: "9:12 م",
        read: true,
      },
      {
        id: "m-2",
        sender: "other",
        text: "وش يعني تنام بطويق؟ تعال نام بالبيت!",
        timestamp: "9:13 م",
      },
      {
        id: "m-3",
        sender: "saud",
        text: "يمه عندنا شغل كثير واجتماعات وبكرة لازم نخلص أشياء.",
        timestamp: "9:15 م",
        read: true,
      },
      {
        id: "m-4",
        sender: "other",
        text: "الشغل ما يخلص يا سعود، البيت أولى فيك.",
        timestamp: "9:16 م",
      },
      {
        id: "m-5",
        sender: "saud",
        text: "طيب إذا خلصنا بدري برجع إن شاء الله 😂",
        timestamp: "9:18 م",
        read: true,
      },
      {
        id: "m-6",
        sender: "other",
        text: "ما فيه إن شاء الله، أبيك ترجع البيت.",
        timestamp: "9:19 م",
      },
      {
        id: "m-7",
        sender: "other",
        text: "سعود لا تنسى ترجع البيت، لا تخليني أنتظرك ❤️",
        timestamp: "9:38 م",
      },
    ],
  },
  {
    id: "sarab-team",
    name: "فريق سرب 🐝",
    subtitle: "سعود، لمى، لمياء، فدوى، معاذ، فصيل",
    isGroup: true,
    pinned: true,
    unread: 1,
    lastTime: "9:20 م",
    avatarText: "🐝",
    avatarTone: "from-[oklch(0.62_0.18_292)] to-[oklch(0.74_0.14_222)]",
    messages: [
      {
        id: "st-1",
        sender: "other",
        senderName: "فدوى",
        senderColor: "text-emerald-300",
        text: "يا جماعة وصلت الضيافة والقهوة بالقاعة، باقي ربع ساعة ونبدأ اجتماعنا ☕",
        timestamp: "7:45 م",
      },
      {
        id: "st-2",
        sender: "other",
        senderName: "لمى",
        senderColor: "text-rose-300",
        text: "أنا عند البوابة ومعي بطاقات تحدي دفعة 8 ✨",
        timestamp: "7:48 م",
      },
      {
        id: "st-3",
        sender: "other",
        senderName: "معاذ",
        senderColor: "text-sky-300",
        voiceDuration: "0:24",
        text: "رسالة صوتية — ديمو الذكاء الاصطناعي اشتغل بدون أي لاق!",
        timestamp: "7:50 م",
      },
      {
        id: "st-4",
        sender: "other",
        senderName: "لمياء",
        senderColor: "text-cyan-300",
        text: "كفو معاذ! وصورنا طاولة الضيافة وجلسة النقاش، سعود نزلها بألبوم ذكريات سرب 📸",
        timestamp: "8:55 م",
      },
      {
        id: "st-5",
        sender: "other",
        senderName: "فصيل",
        senderColor: "text-amber-300",
        text: "اجتماع اليوم كان رهيب صراحة، حماس دفعة 8 غير 🔥",
        timestamp: "9:15 م",
      },
      {
        id: "st-6",
        sender: "saud",
        text: "الله يسعدكم جميعاً، رفعت الصور بالألبوم وبنكمل اللمسات الأخيرة بكرة 🐝🚀",
        timestamp: "9:20 م",
        read: true,
      },
    ],
  },
  {
    id: "muath-dm",
    name: "معاذ — AI Lab",
    subtitle: "آخر ظهور اليوم 8:40 م",
    unread: 0,
    lastTime: "8:30 م",
    avatarText: "م",
    avatarTone: "from-[oklch(0.68_0.16_260)] to-[oklch(0.55_0.19_290)]",
    messages: [
      {
        id: "md-1",
        sender: "other",
        text: "سعود، تبي نخلي تجربة الـ AI Agent في لقاء دفعة 8 مفتوحة يجربونها من جوالاتهم مباشرة؟",
        timestamp: "8:24 م",
      },
      {
        id: "md-2",
        sender: "saud",
        text: "إي أكيد! لما يجربونها بيدهم تترسخ الفكرة أكثر بكثير.",
        timestamp: "8:30 م",
        read: true,
      },
    ],
  },
  {
    id: "fadwa-dm",
    name: "فدوى — تنظيم سرب",
    subtitle: "آخر ظهور اليوم 9:05 م",
    unread: 0,
    lastTime: "7:10 م",
    avatarText: "فد",
    avatarTone: "from-[oklch(0.72_0.15_162)] to-[oklch(0.58_0.14_185)]",
    messages: [
      {
        id: "fd-1",
        sender: "other",
        text: "سعود تم تأكيد القاعة والشاشة في أكاديمية طويق ليوم اللقاء ✅",
        timestamp: "7:05 م",
      },
      {
        id: "fd-2",
        sender: "saud",
        text: "ما قصرتي يا فدوى، يعطيك ألف عافية 🙌",
        timestamp: "7:10 م",
        read: true,
      },
    ],
  },
];

export const FINAL_NOTE: NoteItem = {
  id: "things-worth-continuing",
  title: "أشياء تستاهل نكمل عشانها",
  dateLabel: "5 ديسمبر",
  folder: "مقفلة",
  locked: true,
  passcodeHint: "رقم الدفعة القادمة مكرر (أو اضغط فتح مباشر)",
  preview: "أحيانًا تبدأ السالفة بفكرة بسيطة...",
  paragraphs: [
    "أحيانًا تبدأ السالفة بفكرة بسيطة، وبعدها تكتشف إنها صارت أكبر مما توقعت.",
    "أجمل شيء مو إننا نعرف كل شيء، بل إننا نجرب، نغلط، نتعلم، ونلقى ناس عندهم نفس الفضول والحماس.",
    "يمكن هذا أكثر شيء أحبه في سرب... كل شخص يجي بشيء مختلف، وبالنهاية نطلع بشيء ما كان أحد يتوقعه.",
    "لسه قدامنا أشياء كثيرة نجربها 🐝",
  ],
};

export const INITIAL_NOTES: NoteItem[] = [
  {
    id: "ideas",
    title: "أفكار ما نبغى ننساها",
    dateLabel: "8:15 م",
    folder: "سرب",
    preview: "أخلي أول ربع ساعة تجربة حرة بدل مقدمة طويلة...",
    paragraphs: [
      "أخلي أول ربع ساعة تجربة حرة بدل مقدمة طويلة. الكل يمسك الأداة ويجرّب، وبعدها نتكلم.",
      "• تحدي الخميس: مشكلة صغيرة من يومنا، والحل في رسالة واحدة على Discord.",
      "• مراجعة الأفكار مع لمى قبل ما نزود فقرات؛ الأهم أن يكون فيه وقت للنقاش.",
      "• تخصيص آخر اللقاء لعرض الأشياء نصف المكتملة، بدون شرح مرتب أو سلايدات.",
    ],
  },
  {
    id: "cohort-8-prep",
    title: "تجهيز دفعة 8",
    dateLabel: "6:40 م",
    folder: "دفعة 8",
    preview: "أرسل رابط التجربة لمعاذ قبل اللقاء...",
    checklist: [
      { id: "c1", text: "تأكيد القاعة والشاشة مع فدوى", done: true },
      { id: "c2", text: "تقليل مقدمة «ابنِ فكرتك في 30 دقيقة» مع لمى", done: true },
      { id: "c3", text: "تجربة بطاقات التحدي مع لمياء", done: false },
      { id: "c4", text: "فتح رابط الديمو على جوال ثاني مع معاذ", done: true },
      { id: "c5", text: "إحضار لوح صغير لجدار أفكار فصيل", done: false },
      { id: "c6", text: "القهوة توصل قبل اللقاء بنصف ساعة ☕", done: true },
    ],
  },
  {
    id: "meeting-tuesday",
    title: "بعد اجتماع الثلاثاء",
    dateLabel: "أمس",
    folder: "سرب",
    preview: "فدوى محقة، جدولنا مليان أكثر من اللازم...",
    paragraphs: [
      "فدوى محقة، جدولنا مليان أكثر من اللازم. أحذف فقرة الأسئلة المنفصلة وأخلي الأسئلة داخل التجربة نفسها.",
      "لمياء لاحظت أن أول مجموعة سكتت لأن التعليمات كانت عامة. أكتب مثالاً واحداً واضحاً على البطاقة.",
      "فصيل اقترح نحتفظ بالأفكار المكتوبة حتى لو ما نفذناها. نرجع لها بعد أسبوعين ونشوف أيها ما زال يحمّسنا.",
    ],
  },
  {
    id: "worth-trying",
    title: "فكرة تستحق التجربة!",
    dateLabel: "الأربعاء",
    folder: "أفكار",
    preview: "وكيل يقرأ أسئلة المتدربين ويجمع المتشابه منها...",
    paragraphs: [
      "وكيل بسيط يقرأ أسئلة المتدربين بعد كل جلسة ويجمع المتشابه منها، بدون ما يجاوب عنهم.",
      "في بداية الأسبوع التالي نشوف أكثر ثلاث عقد تكررت ونبني عليها تمريناً قصيراً. الفائدة لنا أكثر من لو أعطى إجابة جاهزة.",
      "أبدأ بعشر أسئلة قديمة وأجرب التصنيف مع معاذ قبل ما نفكر بأي واجهة.",
    ],
  },
  {
    id: "agent-experiment",
    title: "تجربة مع معاذ",
    dateLabel: "الثلاثاء",
    folder: "أفكار",
    preview: "لا نبدأ بالوكيل؛ نبدأ بجدول فيه عشرين سؤالاً...",
    paragraphs: [
      "لا نبدأ بالوكيل؛ نبدأ بجدول فيه عشرين سؤالاً ونصنفها بأيدينا. بعدها نقارن النتيجة بالنموذج.",
      "إذا النموذج اختلق مصدراً، نوقف التجربة ونراجع السياق. لا نخلي حماس الديمو يغطي على الخطأ.",
    ],
  },
  {
    id: "cohort-questions",
    title: "أسئلة أبغى أسمعها من دفعة 8",
    dateLabel: "الاثنين",
    folder: "دفعة 8",
    preview: "وش الشي اللي جربته وتمنى أحد قالك عنه قبل؟",
    paragraphs: [
      "وش الشي اللي جربته وتمنى أحد قالك عنه قبل؟",
      "متى حسيت أن الأداة وفرت عليك وقت فعلاً، ومتى زادت الشغل؟",
      "إذا عندك ساعة واحدة ومشكلة من يومك، وش أول شي تبنيه؟",
    ],
  },
  {
    id: "what-is-sarab",
    title: "وش يعني سرب؟",
    dateLabel: "30 نوفمبر",
    folder: "شخصي",
    preview: "يمكن سرب مو مجرد اسم، يمكن هو كل فكرة بدأت بنقاش...",
    quote:
      "يمكن سرب مو مجرد اسم، يمكن هو كل فكرة بدأت بنقاش، وكل تجربة شاركناها، وكل شخص أضاف شيئًا للفريق.",
    paragraphs: [
      "كل مرة نجلس فيها دائرة ونتناقش بحماس، أكتشف إن أجمل شي في سرب مو التقنية لحالها — بل الناس اللي يجمعهم شغف التجربة والتعلم مع بعض.",
    ],
  },
  FINAL_NOTE,
];

export const CALENDAR_EVENTS: CalendarEventItem[] = [
  {
    id: "ev-1",
    day: 5,
    monthLabel: "ديسمبر",
    title: "اجتماع فريق سرب",
    time: "8:00 م — 9:30 م",
    location: "أكاديمية طويق — الرياض",
    tone: "violet",
    notes: "مراجعة خطة دفعة 8 وتوزيع الأدوار بين الفريق + القهوة السعودية.",
  },
  {
    id: "ev-2",
    day: 8,
    monthLabel: "ديسمبر",
    title: "تجهيز فعاليات دفعة 8",
    time: "5:00 م — 7:30 م",
    location: "قاعة الابتكار — طويق",
    tone: "cyan",
    notes: "بروفة كسر الجليد، تجهيز جدار الأفكار، وتجربة الديمو التقني مع معاذ.",
  },
  {
    id: "ev-3",
    day: 12,
    monthLabel: "ديسمبر",
    title: "AI Challenge",
    time: "6:00 م — 9:00 م",
    location: "أكاديمية طويق — المسرح الجانبي",
    tone: "coral",
    notes: "تحدي عملي لبناء نموذج أولي ذكي في وقت قياسي بروح جماعية.",
  },
  {
    id: "ev-4",
    day: 16,
    monthLabel: "ديسمبر",
    title: "جلسة تبادل المعرفة",
    time: "7:30 م — 9:00 م",
    location: "لاونج مجتمع سرب",
    tone: "green",
    notes: "جلسة مفتوحة لمشاركة الأدوات والتجارب الجديدة بين الأعضاء.",
  },
  {
    id: "ev-5",
    day: 22,
    monthLabel: "ديسمبر",
    title: "Project Showcase",
    time: "6:30 م — 9:30 م",
    location: "القاعة الرئيسية — الرياض",
    tone: "amber",
    notes: "عرض مشاريع الدفعة والاحتفاء بأفكار وتجارب أعضاء سرب.",
  },
];

export const INITIAL_REMINDERS: ReminderItem[] = [
  {
    id: "rem-1",
    title: "لا تنسى تجهيز فعالية دفعة 8.",
    due: "اليوم، 7:00 م",
    list: "سرب",
    priority: "high",
    done: false,
  },
  {
    id: "rem-2",
    title: "راجع أفكار الفريق.",
    due: "اليوم، 8:30 م",
    list: "سرب",
    priority: "high",
    done: false,
  },
  {
    id: "rem-3",
    title: "تأكد من تجهيز المحتوى.",
    due: "غداً، 4:00 م",
    list: "اليوم",
    priority: "normal",
    done: false,
  },
  {
    id: "rem-4",
    title: "لا تنسى اجتماع الفريق.",
    due: "اليوم، 8:00 م",
    list: "سرب",
    priority: "high",
    done: false,
  },
  {
    id: "rem-5",
    title: "ارجع البيت بدري قبل ما تزعل أمي ❤️😂",
    due: "الليلة، 10:00 م",
    list: "اليوم",
    priority: "high",
    done: false,
  },
];

export const LOCK_SCREEN_NOTIFICATIONS: BannerNotification[] = [
  {
    id: "notif-mom",
    appId: "whatsapp",
    appLabel: "WhatsApp",
    title: "أمي ❤️",
    body: "سعود لا تنسى ترجع البيت، لا تخليني أنتظرك ❤️",
    timeLabel: "الآن",
    target: { appId: "whatsapp", whatsappChatId: "mom" },
  },
  {
    id: "notif-discord",
    appId: "discord",
    appLabel: "Discord",
    title: "SARAB · #event-planning",
    body: "لمى: عندي فكرة بتعجبكم لدفعة 8 — «ابنِ فكرتك في 30 دقيقة» 🔥",
    timeLabel: "قبل 3 د",
    target: { appId: "discord", discordChannelId: "event-planning" },
  },
  {
    id: "notif-cal",
    appId: "calendar",
    appLabel: "التقويم",
    title: "اجتماع فريق سرب",
    body: "اليوم 8:00 م · أكاديمية طويق — الرياض",
    timeLabel: "قبل 15 د",
    target: { appId: "calendar" },
  },
];

export const APP_META: Record<
  AppId,
  { label: string; badge?: number; previewTitle: string; previewSub: string }
> = {
  discord: {
    label: "Discord",
    badge: 6,
    previewTitle: "SARAB · #event-planning",
    previewSub: "6 أعضاء متصلين — نقاش دفعة 8",
  },
  whatsapp: {
    label: "WhatsApp",
    badge: 3,
    previewTitle: "أمي ❤️",
    previewSub: "سعود لا تنسى ترجع البيت ❤️",
  },
  photos: {
    label: "الصور",
    previewTitle: "ذكريات سرب 🐝",
    previewSub: "ألبوم صور حقيقية من لقاءات الفريق",
  },
  camera: {
    label: "الكاميرا",
    previewTitle: "عدسة 1x · بورتريه",
    previewSub: "جاهز لتوثيق لحظات سرب",
  },
  notes: {
    label: "الملاحظات",
    previewTitle: "وش يعني سرب؟",
    previewSub: "8 ملاحظات · واحدة مقفلة 🔒",
  },
  calendar: {
    label: "التقويم",
    previewTitle: "اجتماع فريق سرب",
    previewSub: "5 فعاليات قادمة في ديسمبر",
  },
  reminders: {
    label: "التذكيرات",
    badge: 4,
    previewTitle: "تجهيز فعالية دفعة 8",
    previewSub: "4 مهام نشطة للفريق",
  },
  clock: {
    label: "الساعة",
    previewTitle: "الرياض · التوقيت المحلي",
    previewSub: "منبهات وساعة إيقاف",
  },
  music: {
    label: "الموسيقى",
    previewTitle: "سهرة تجهيز دفعة 8",
    previewSub: "قائمة تشغيل سعود للتركيز",
  },
  files: {
    label: "الملفات",
    previewTitle: "iCloud Drive · سرب",
    previewSub: "خطط وهوية مجتمع سرب",
  },
  settings: {
    label: "الإعدادات",
    previewTitle: "iPhone سعود",
    previewSub: "حساب Apple وإدارة المعرض",
  },
  weather: {
    label: "الطقس",
    previewTitle: "الرياض · 21°",
    previewSub: "أجواء صافية ولطيفة مساءً",
  },
  maps: {
    label: "الخرائط",
    previewTitle: "أكاديمية طويق",
    previewSub: "آخر عمليات البحث والمواقع",
  },
  mail: {
    label: "البريد",
    badge: 2,
    previewTitle: "تأكيد حجز قاعة دفعة 8",
    previewSub: "5 رسائل واردة لفريق سرب",
  },
};