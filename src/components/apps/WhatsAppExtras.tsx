import { useEffect, useRef, useState } from "react";
import { Camera, FileText, Image as ImageIcon, MapPin, Mic, Plus, SendHorizontal, Sticker, Trash2, User, UserRound, Users, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createPhoneStore, uid } from "@/lib/phoneStore";
import { arabicDigits, currentRiyadhMessageTime } from "@/lib/messageTime";
import type { ParsedWhatsAppChat, PhoneLaunchTarget, WhatsAppDay, WhatsAppDayMessage } from "@/types/iphone";

/** Messages typed on this phone during the visit. Kept apart from story data so unread logic never changes. */
export const whatsappDrafts = createPhoneStore<{ sent: Record<string, WhatsAppDayMessage[]> }>({ sent: {} }, "serb.waSent");

export function withSentMessages(chat: ParsedWhatsAppChat, sent: Record<string, WhatsAppDayMessage[]>): ParsedWhatsAppChat {
  const extra = sent[chat.id];
  if (!extra?.length) return chat;
  const day: WhatsAppDay = { label: "اليوم", messages: extra };
  return { ...chat, days: [...chat.days, day] };
}

export function sendWhatsAppMessage(chatId: string, from: string, text: string) {
  const message: WhatsAppDayMessage = { id: uid("wa"), from, text, t: currentRiyadhMessageTime(), pinned: false };
  whatsappDrafts.set((s) => ({ sent: { ...s.sent, [chatId]: [...(s.sent[chatId] ?? []), message] } }));
}

const Tap = (props: React.ComponentProps<typeof Button>) => <Button variant="ios" size="unstyled" type="button" {...props} />;

/* ───────── Composer ───────── */
export function WhatsAppComposer({
  onSend,
  onAttach,
  onCamera,
}: {
  onSend: (text: string) => void;
  onAttach: () => void;
  onCamera: () => void;
}) {
  const [text, setText] = useState("");
  const [recording, setRecording] = useState<number | null>(null);
  const [now, setNow] = useState(0);
  useEffect(() => {
    if (recording === null) return;
    const id = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(id);
  }, [recording]);
  const seconds = recording === null ? 0 : Math.max(1, Math.round((now - recording) / 1000));
  if (recording !== null)
    return (
      <div data-testid="whatsapp-recording" className="wa-bar relative z-20 flex shrink-0 items-center gap-3 border-t border-foreground/6 px-3 py-2.5">
        <Tap aria-label="إلغاء التسجيل" onClick={() => setRecording(null)} className="text-ios-red">
          <Trash2 className="h-5 w-5" />
        </Tap>
        <span className="flex flex-1 items-center gap-2 text-[14px]">
          <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-ios-red" />
          {arabicDigits(`0:${String(seconds).padStart(2, "0")}`)}
        </span>
        <Tap
          aria-label="إرسال الرسالة الصوتية"
          onClick={() => {
            onSend(`🎤 رسالة صوتية · ${arabicDigits(`0:${String(seconds).padStart(2, "0")}`)}`);
            setRecording(null);
          }}
          className="h-9 w-9 rounded-full bg-whatsapp-green text-hardware"
        >
          <SendHorizontal className="h-5 w-5 rotate-180" />
        </Tap>
      </div>
    );
  return (
    <form
      data-testid="whatsapp-composer"
      onSubmit={(event) => {
        event.preventDefault();
        if (!text.trim()) return;
        onSend(text.trim());
        setText("");
      }}
      dir="ltr"
      className="wa-bar relative z-20 flex shrink-0 items-center gap-3.5 border-t border-foreground/6 px-3 py-2 text-foreground"
    >
      <Tap aria-label="إرفاق" onClick={onAttach} className="shrink-0">
        <Plus className="h-[26px] w-[26px]" />
      </Tap>
      <div className="flex h-9 min-w-0 flex-1 items-center gap-2 rounded-[18px] bg-whatsapp-in px-2.5">
        <input
          dir="auto"
          aria-label="رسالة"
          data-testid="whatsapp-input"
          value={text}
          onChange={(event) => setText(event.target.value)}
          className="min-w-0 flex-1 rounded-[6px] bg-transparent text-right text-[16px] text-foreground outline-none focus-visible:ring-2 focus-visible:ring-whatsapp-green"
        />
        <Tap aria-label="ملصق" onClick={() => setText((t) => `${t}🐝`)}>
          <Sticker className="h-5 w-5" />
        </Tap>
      </div>
      {text.trim() ? (
        <Tap type="submit" aria-label="إرسال" data-testid="whatsapp-send" className="h-8 w-8 shrink-0 rounded-full bg-whatsapp-green text-hardware">
          <SendHorizontal className="h-4 w-4 rotate-180" />
        </Tap>
      ) : (
        <>
          <Tap aria-label="الكاميرا" onClick={onCamera} className="shrink-0">
            <Camera className="h-6 w-6" />
          </Tap>
          <Tap aria-label="تسجيل رسالة صوتية" onClick={() => { setRecording(Date.now()); setNow(Date.now()); }} className="shrink-0">
            <Mic className="h-6 w-6" />
          </Tap>
        </>
      )}
    </form>
  );
}

/* ───────── Sheets ───────── */
function SheetFrame({ children, onClose, title }: { children: React.ReactNode; onClose: () => void; title: string }) {
  return (
    <div className="absolute inset-0 z-40 flex flex-col justify-end bg-hardware/50" onClick={onClose}>
      <div role="dialog" aria-label={title} onClick={(e) => e.stopPropagation()} className="animate-in slide-in-from-bottom-8 max-h-[80%] overflow-y-auto rounded-t-[14px] bg-whatsapp-field pb-[var(--phone-bottom-inset)]">
        <div className="flex items-center justify-between px-4 py-3">
          <span className="text-[16px] font-semibold">{title}</span>
          <Tap aria-label="إغلاق" onClick={onClose} className="h-7 w-7 rounded-full bg-foreground/10">
            <X className="h-4 w-4" />
          </Tap>
        </div>
        {children}
      </div>
    </div>
  );
}

export function AttachSheet({ onClose, onOpenApp }: { onClose: () => void; onOpenApp?: ((t: PhoneLaunchTarget) => void) | undefined }) {
  const items = [
    { label: "الصور", icon: ImageIcon, tone: "bg-ios-blue", target: { appId: "photos" } as PhoneLaunchTarget },
    { label: "الكاميرا", icon: Camera, tone: "bg-icon-steel", target: { appId: "camera" } as PhoneLaunchTarget },
    { label: "مستند", icon: FileText, tone: "bg-serb-violet", target: { appId: "files" } as PhoneLaunchTarget },
    { label: "الموقع", icon: MapPin, tone: "bg-ios-green", target: { appId: "maps", focus: "tuwaiq" } as PhoneLaunchTarget },
    { label: "جهة اتصال", icon: UserRound, tone: "bg-ios-amber", target: { appId: "phone", focus: "contacts" } as PhoneLaunchTarget },
  ];
  return (
    <SheetFrame onClose={onClose} title="إرفاق">
      <div className="grid grid-cols-3 gap-4 px-4 pb-4">
        {items.map(({ label, icon: Icon, tone, target }) => (
          <Tap key={label} onClick={() => { onClose(); onOpenApp?.(target); }} className="flex flex-col items-center gap-2 text-[12px]">
            <span className={`flex h-14 w-14 items-center justify-center rounded-full text-icon-paper ${tone}`}>
              <Icon className="h-6 w-6" />
            </span>
            {label}
          </Tap>
        ))}
      </div>
    </SheetFrame>
  );
}

export function NewChatSheet({ chats, onClose, onPick }: { chats: ParsedWhatsAppChat[]; onClose: () => void; onPick: (id: string) => void }) {
  return (
    <SheetFrame onClose={onClose} title="دردشة جديدة">
      <p className="px-4 pb-1 text-[12px] text-muted-foreground">جهات الاتصال على WhatsApp</p>
      {chats.map((chat) => (
        <Tap key={chat.id} data-testid={`new-chat-${chat.id}`} onClick={() => onPick(chat.id)} className="flex w-full justify-start gap-3 px-4 py-2.5 text-right">
          <span className="wa-avatar flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-icon-paper">
            {chat.isGroup ? <Users className="h-5 w-5" /> : <User className="h-5 w-5" />}
          </span>
          <span dir="auto" className="self-center text-[15px]">{chat.name}</span>
        </Tap>
      ))}
    </SheetFrame>
  );
}

/* ───────── Updates (status) tab ───────── */
const STATUSES = [
  { id: "lama", name: "لمى", t: "أمس 4:45 ص", text: "سهرانين للفعالية 🌙\nوصرنا الصباح 🫩", tone: "bg-serb-violet" },
  { id: "muath", name: "معاذ", t: "2 ديسمبر", text: "شغّلت Qwen على لابتوبي بدون نت 🤯\nبس المروحة معترضة", tone: "bg-serb-cyan" },
  { id: "fadwa", name: "فدوى", t: "4 ديسمبر", text: "أخيرًا فهمت الـ Attention 😭📄\nشكرًا Paper to Plain Words", tone: "bg-ios-amber" },
  { id: "lamyaa", name: "لمياء", t: "5 ديسمبر", text: "بكرة فعالية سرب 🐝\nالبوكس جاهز… باقي الكراسي 😅", tone: "bg-serb-coral" },
];
export function UpdatesTab({ onOpenApp }: { onOpenApp?: ((t: PhoneLaunchTarget) => void) | undefined }) {
  const [viewing, setViewing] = useState<number | null>(null);
  const [seen, setSeen] = useState<string[]>([]);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => {
    clearTimeout(timer.current);
    if (viewing === null) return;
    const s = STATUSES[viewing];
    if (s) setSeen((prev) => (prev.includes(s.id) ? prev : [...prev, s.id]));
    timer.current = setTimeout(() => setViewing((v) => (v === null || v + 1 >= STATUSES.length ? null : v + 1)), 4000);
    return () => clearTimeout(timer.current);
  }, [viewing]);
  const current = viewing === null ? null : STATUSES[viewing];
  return (
    <div data-testid="whatsapp-updates" className="px-4">
      <h2 className="mt-2 mb-2 text-[20px] font-bold">الحالة</h2>
      <Tap onClick={() => onOpenApp?.({ appId: "camera" })} className="flex w-full justify-start gap-3 py-2 text-right">
        <span className="wa-avatar relative flex h-14 w-14 items-center justify-center rounded-full text-icon-paper">
          <User className="h-7 w-7" />
          <span className="absolute -bottom-0.5 -left-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-whatsapp-green text-hardware ring-2 ring-whatsapp-list"><Plus className="h-3.5 w-3.5" /></span>
        </span>
        <span className="self-center">
          <span className="block text-[15px] font-semibold">حالتي</span>
          <span className="block text-[12px] text-muted-foreground">اضغط لإضافة حالة</span>
        </span>
      </Tap>
      <p className="mt-3 mb-1 text-[12px] text-muted-foreground">التحديثات الأخيرة</p>
      {STATUSES.map((s, i) => (
        <Tap key={s.id} data-testid={`status-${s.id}`} onClick={() => setViewing(i)} className="flex w-full justify-start gap-3 border-b border-border py-2.5 text-right">
          <span className={`flex h-14 w-14 items-center justify-center rounded-full p-[3px] ring-2 ${seen.includes(s.id) ? "ring-foreground/25" : "ring-whatsapp-green"}`}>
            <span className={`flex h-full w-full items-center justify-center rounded-full text-[18px] text-icon-paper ${s.tone}`}>{Array.from(s.name)[0]}</span>
          </span>
          <span className="self-center">
            <span className="block text-[15px] font-semibold">{s.name}</span>
            <span className="block text-[12px] text-muted-foreground">{arabicDigits(s.t)}</span>
          </span>
        </Tap>
      ))}
      {current && viewing !== null && (
        <div data-testid="status-viewer" className={`phone-safe-screen absolute inset-0 z-40 flex flex-col text-icon-paper ${current.tone}`}>
          <div className="flex gap-1 px-2 pt-2">
            {STATUSES.map((s, i) => (
              <span key={s.id} className="h-0.5 flex-1 overflow-hidden rounded-full bg-icon-paper/35">
                <span className={`block h-full bg-icon-paper ${i < viewing ? "w-full" : i === viewing ? "status-progress" : "w-0"}`} />
              </span>
            ))}
          </div>
          <div className="flex items-center gap-3 px-3 py-3">
            <span className="text-[15px] font-semibold">{current.name}</span>
            <span className="text-[12px] opacity-80">{arabicDigits(current.t)}</span>
            <Tap aria-label="إغلاق" onClick={() => setViewing(null)} className="ms-auto">
              <X className="h-6 w-6" />
            </Tap>
          </div>
          <div className="relative flex flex-1 items-center justify-center px-8">
            <p dir="auto" className="whitespace-pre-line text-center text-[26px] leading-relaxed font-semibold">{current.text}</p>
            <button type="button" aria-label="الحالة السابقة" onClick={() => setViewing((v) => Math.max(0, (v ?? 0) - 1))} className="absolute inset-y-0 right-0 w-1/3" />
            <button type="button" aria-label="الحالة التالية" onClick={() => setViewing((v) => (v === null || v + 1 >= STATUSES.length ? null : v + 1))} className="absolute inset-y-0 left-0 w-2/3" />
          </div>
        </div>
      )}
    </div>
  );
}

/* ───────── Communities tab ───────── */
export function CommunitiesTab({ chats, onOpenChat }: { chats: ParsedWhatsAppChat[]; onOpenChat: (id: string) => void }) {
  const groups = chats.filter((c) => c.id === "sarab-all" || c.id === "group-event8");
  return (
    <div data-testid="whatsapp-communities" className="px-4 pt-2">
      <div className="mb-3 flex items-center gap-3 border-b border-border pb-4">
        <span className="flex h-14 w-14 items-center justify-center rounded-[16px] bg-serb-violet text-[26px]">🐝</span>
        <div>
          <p className="text-[18px] font-bold">سرب</p>
          <p className="text-[12px] text-muted-foreground">مجتمع AI مفتوح لكل الدفعات · Beyond the Prompt</p>
        </div>
      </div>
      {groups.map((chat) => {
        const last = chat.days.flatMap((d) => d.messages).at(-1);
        return (
          <Tap key={chat.id} data-testid={`community-group-${chat.id}`} onClick={() => onOpenChat(chat.id)} className="flex w-full justify-start gap-3 py-2.5 text-right">
            <span className="wa-avatar flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] text-icon-paper"><Users className="h-5 w-5" /></span>
            <span className="min-w-0 flex-1 border-b border-border pb-2.5">
              <span dir="auto" className="block truncate text-[15px] font-semibold">{chat.name}</span>
              {last && <span dir="auto" className="block truncate text-[12px] text-muted-foreground">{last.from}: {last.text}</span>}
            </span>
          </Tap>
        );
      })}
      <p className="mt-4 text-center text-[11px] leading-5 text-muted-foreground">من كل الدفعات… وأي أحد عنده فضول 🐝</p>
    </div>
  );
}
