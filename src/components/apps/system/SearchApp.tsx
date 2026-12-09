import { useMemo, useState } from "react";
import { CalendarDays, FileText, Globe, Hash, Mail, MessageCircle, StickyNote, UserRound } from "lucide-react";
import { APP_META, NOTES_DATA, WHATSAPP_DATA } from "@/data/serbData";
import { CALENDAR_EVENTS, CONTACTS, MAIL, WEB_PAGES } from "@/data/phoneContent";
import { DISCORD_DATA } from "@/lib/discordData";
import { FILE_DISPLAY_ITEMS } from "@/lib/filesPresentation";
import { IosAppIcon } from "@/components/iphone/IosAppIcon";
import type { AppId, PhoneLaunchTarget } from "@/types/iphone";
import { SearchField, Tap, type SystemAppProps } from "./kit";

interface Hit {
  id: string;
  group: string;
  title: string;
  subtitle?: string | undefined;
  icon: React.ReactNode;
  target: PhoneLaunchTarget;
  haystack: string;
}
const SEARCHABLE_APPS = (Object.keys(APP_META) as AppId[]).filter((id) => id !== "search");
const icon = (Icon: typeof Mail, cls: string) => (
  <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-[9px] text-icon-paper ${cls}`}>
    <Icon className="h-5 w-5" />
  </span>
);

/** Everything Spotlight can reach. The locked file's contents are deliberately not indexed. */
export function buildIndex(): Hit[] {
  const hits: Hit[] = [];
  for (const id of SEARCHABLE_APPS)
    hits.push({ id: `app-${id}`, group: "التطبيقات", title: APP_META[id].label, icon: <IosAppIcon appId={id} size="sm" />, target: { appId: id }, haystack: `${APP_META[id].label} ${id}` });
  for (const chat of WHATSAPP_DATA.chats) {
    hits.push({ id: `chat-${chat.id}`, group: "WhatsApp", title: chat.name, subtitle: "محادثة", icon: icon(MessageCircle, "bg-whatsapp-green"), target: { appId: "whatsapp", whatsappChatId: chat.id }, haystack: chat.name });
    chat.days.forEach((day) =>
      day.messages.forEach((m) => {
        if (m.text) hits.push({ id: `msg-${m.id}`, group: "WhatsApp", title: m.text, subtitle: `${chat.name} · ${m.from}`, icon: icon(MessageCircle, "bg-whatsapp-green"), target: { appId: "whatsapp", whatsappChatId: chat.id }, haystack: `${m.text} ${m.from}` });
      }),
    );
  }
  for (const note of NOTES_DATA)
    hits.push({ id: `note-${note.id}`, group: "الملاحظات", title: note.body.split("\n")[0] ?? note.title, subtitle: note.body.split("\n")[1], icon: icon(StickyNote, "bg-ios-amber"), target: { appId: "notes", noteTitle: note.title }, haystack: note.body });
  for (const m of MAIL.filter((m) => m.box !== "trash"))
    hits.push({ id: `mail-${m.id}`, group: "البريد", title: m.subject, subtitle: m.from, icon: icon(Mail, "bg-icon-mail-base"), target: { appId: "mail", focus: m.id }, haystack: `${m.subject} ${m.from} ${m.body}` });
  for (const e of CALENDAR_EVENTS)
    hits.push({ id: `event-${e.id}`, group: "التقويم", title: e.title, subtitle: e.date, icon: icon(CalendarDays, "bg-ios-red"), target: { appId: "calendar", focus: e.date }, haystack: `${e.title} ${e.location ?? ""} ${e.notes ?? ""}` });
  for (const c of CONTACTS)
    hits.push({ id: `contact-${c.id}`, group: "جهات الاتصال", title: c.name, subtitle: c.subtitle, icon: icon(UserRound, "bg-icon-steel"), target: c.chat ? { appId: "whatsapp", whatsappChatId: c.chat } : { appId: "phone", focus: "contacts" }, haystack: `${c.name} ${c.subtitle}` });
  for (const f of FILE_DISPLAY_ITEMS) {
    hits.push({ id: `file-${f.name}`, group: "الملفات", title: f.name, subtitle: f.folder ? "مجلد" : "ملف", icon: icon(FileText, "bg-icon-folder"), target: { appId: "files", ...(f.folder ? { focus: f.name } : {}) }, haystack: f.name });
    for (const doc of f.items)
      hits.push({ id: `doc-${f.name}-${doc.name}`, group: "الملفات", title: doc.name, subtitle: f.name, icon: icon(FileText, "bg-icon-folder"), target: { appId: "files", focus: `${f.name}/${doc.name}` }, haystack: `${doc.name} ${doc.body}` });
  }
  const serb = DISCORD_DATA.servers.find((s) => s.id === "serb");
  for (const ch of serb?.channels ?? [])
    hits.push({ id: `discord-${ch.id}`, group: "Discord", title: `# ${ch.name}`, subtitle: ch.topicText || "سرب", icon: icon(Hash, "bg-discord-blurple"), target: { appId: "discord", discordServerId: "serb", discordChannelId: ch.id }, haystack: `${ch.name} ${ch.topicText} ${ch.history.map((m) => m.text).join(" ")}` });
  for (const p of WEB_PAGES)
    hits.push({ id: `web-${p.id}`, group: "Safari", title: p.title, subtitle: p.url.replace(/^https?:\/\//, ""), icon: icon(Globe, "bg-ios-blue"), target: { appId: "safari", focus: p.id }, haystack: `${p.title} ${p.summary.join(" ")}` });
  return hits;
}

const SUGGESTED: AppId[] = ["whatsapp", "discord", "notes", "files"];

export function SearchApp({ onOpenApp, focus }: SystemAppProps) {
  const [query, setQuery] = useState(focus ?? "");
  const index = useMemo(buildIndex, []);
  const q = query.trim().toLowerCase();
  const results = q ? index.filter((h) => h.haystack.toLowerCase().includes(q)) : [];
  const groups = [...new Set(results.map((r) => r.group))];
  return (
    <div dir="rtl" data-testid="search-app" className="phone-safe-screen relative flex h-full w-full flex-col bg-hardware/80 text-foreground backdrop-blur-2xl">
      <div className="shrink-0 px-4 pt-2 pb-3">
        <SearchField value={query} onChange={setQuery} placeholder="بحث في الجوال" autoFocus />
      </div>
      <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto px-4 pb-4">
        {!q && (
          <>
            <p className="mb-2 text-[13px] font-semibold text-muted-foreground">اقتراحات Siri</p>
            <div className="mb-6 grid grid-cols-4 gap-3 rounded-[16px] bg-foreground/5 p-3">
              {SUGGESTED.map((id) => (
                <Tap key={id} onClick={() => onOpenApp?.({ appId: id })} className="flex flex-col items-center gap-1">
                  <IosAppIcon appId={id} />
                  <span className="text-[11px]">{APP_META[id].label}</span>
                </Tap>
              ))}
            </div>
            <p className="mb-2 text-[13px] font-semibold text-muted-foreground">جرّب تبحث عن</p>
            <div className="flex flex-wrap gap-2">
              {["Stratum", "فعالية", "Attention", "ماتشا", "أوبسيديان", "سرب"].map((s) => (
                <Tap key={s} onClick={() => setQuery(s)} className="rounded-full bg-foreground/10 px-3 py-1.5 text-[13px]">{s}</Tap>
              ))}
            </div>
          </>
        )}
        {q && results.length === 0 && <p className="py-12 text-center text-[15px] text-muted-foreground">لا توجد نتائج لـ «{query}»</p>}
        {groups.map((group) => (
          <section key={group} className="mb-4">
            <h3 className="mb-1.5 text-[13px] font-semibold text-muted-foreground">{group}</h3>
            <div className="overflow-hidden rounded-[14px] bg-foreground/5">
              {results
                .filter((r) => r.group === group)
                .slice(0, 6)
                .map((r) => (
                  <Tap key={r.id} data-testid="search-result" onClick={() => onOpenApp?.(r.target)} className="flex w-full items-center gap-3 border-b border-border/60 px-3 py-2.5 text-right last:border-b-0">
                    {r.icon}
                    <span className="min-w-0 flex-1">
                      <span dir="auto" className="block truncate text-[15px]">{r.title}</span>
                      {r.subtitle && <span dir="auto" className="block truncate text-[12px] text-muted-foreground">{r.subtitle}</span>}
                    </span>
                  </Tap>
                ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
