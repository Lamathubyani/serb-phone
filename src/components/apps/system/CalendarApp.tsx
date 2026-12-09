import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Clock3, MapPin, Plus, Trash2 } from "lucide-react";
import {
  CALENDAR_EVENTS,
  RECURRING_EVENTS,
  RECURRING_FROM,
  type CalendarEvent,
  type EventTone,
} from "@/data/phoneContent";
import { arabicDigits } from "@/lib/messageTime";
import { createPhoneStore, uid } from "@/lib/phoneStore";
import { AppScreen, NavBar, Sheet, TONE_BG, TONE_TEXT, Tap, pad2, type SystemAppProps } from "./kit";

const MONTHS = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];
const WEEKDAYS = ["ح", "ن", "ث", "ر", "خ", "ج", "س"];
const WEEKDAY_NAMES = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];

export const userEvents = createPhoneStore<{ events: CalendarEvent[]; removed: string[] }>({ events: [], removed: [] }, "serb.events");

const iso = (y: number, m: number, d: number) => `${y}-${pad2(m + 1)}-${pad2(d)}`;
function riyadhToday() {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Riyadh" }).format(new Date());
  return parts;
}
function fmtTime(t: string) {
  if (!t) return "طوال اليوم";
  const [h = 0, m = 0] = t.split(":").map(Number);
  return arabicDigits(`${h % 12 || 12}:${pad2(m)} ${h < 12 ? "ص" : "م"}`);
}

/** All events (fixed + user + weekly SARAB meetups) falling on an ISO date. */
export function eventsOn(date: string, extra: CalendarEvent[] = [], removed: string[] = []): CalendarEvent[] {
  const [y = 0, m = 1, d = 1] = date.split("-").map(Number);
  const weekday = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  const recurring: CalendarEvent[] =
    date >= RECURRING_FROM
      ? RECURRING_EVENTS.filter((r) => r.weekdays.includes(weekday)).map((r) => ({
          id: `${r.id}-${date}`,
          title: r.title,
          date,
          start: r.start,
          end: r.end,
          tone: r.tone,
          location: r.location,
          notes: "لقاء سرب الأسبوعي · مفتوح لكل الدفعات",
        }))
      : [];
  return [...CALENDAR_EVENTS, ...extra, ...recurring]
    .filter((e) => e.date === date && !removed.includes(e.id))
    .sort((a, b) => (a.allDay ? -1 : b.allDay ? 1 : a.start.localeCompare(b.start)));
}

export function CalendarApp({ focus, onOpenApp }: SystemAppProps) {
  const today = riyadhToday();
  const initial = focus && /^\d{4}-\d{2}-\d{2}$/.test(focus) ? focus : today;
  const [selected, setSelected] = useState(initial);
  const [cursor, setCursor] = useState(() => {
    const [y = 2026, m = 1] = initial.split("-").map(Number);
    return { y, m: m - 1 };
  });
  const [openEvent, setOpenEvent] = useState<CalendarEvent | null>(null);
  const [adding, setAdding] = useState(false);
  const { events: extra, removed } = userEvents.use();

  const cells = useMemo(() => {
    const first = new Date(Date.UTC(cursor.y, cursor.m, 1)).getUTCDay();
    const days = new Date(Date.UTC(cursor.y, cursor.m + 1, 0)).getUTCDate();
    return [...Array<null>(first).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)];
  }, [cursor]);
  const move = (delta: number) =>
    setCursor((c) => {
      const m = c.m + delta;
      return { y: c.y + Math.floor(m / 12), m: ((m % 12) + 12) % 12 };
    });
  const dayEvents = eventsOn(selected, extra, removed);
  const [sy = 0, sm = 1, sd = 1] = selected.split("-").map(Number);
  const selWeekday = new Date(Date.UTC(sy, sm - 1, sd)).getUTCDay();

  if (openEvent)
    return (
      <AppScreen testId="calendar-event-detail" className="rtl-push-view">
        <NavBar back={MONTHS[sm - 1]} onBack={() => setOpenEvent(null)} tone="text-ios-red" />
        <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto px-5 pt-3">
          <h1 dir="auto" className="text-[24px] font-bold leading-snug">{openEvent.title}</h1>
          {openEvent.location && (
            <p className="mt-2 flex items-center gap-1.5 text-[14px] text-muted-foreground">
              <MapPin className="h-4 w-4" />
              {openEvent.location}
            </p>
          )}
          <p className="mt-4 text-[15px]">
            {WEEKDAY_NAMES[selWeekday]}، {arabicDigits(sd)} {MONTHS[sm - 1]} {arabicDigits(sy)}
          </p>
          <p className="mt-1 text-[15px] text-muted-foreground">
            {openEvent.allDay ? "طوال اليوم" : `من ${fmtTime(openEvent.start)}${openEvent.end ? ` إلى ${fmtTime(openEvent.end)}` : ""}`}
          </p>
          {openEvent.notes && (
            <div className="mt-6 rounded-[12px] bg-ios-surface-elevated p-4">
              <p className="text-[12px] text-muted-foreground">ملاحظات</p>
              <p dir="auto" className="mt-1 whitespace-pre-line text-[15px] leading-7">{openEvent.notes}</p>
            </div>
          )}
          {openEvent.link && (
            <Tap onClick={() => openEvent.link && onOpenApp?.(openEvent.link.target)} className="mt-4 w-full rounded-[12px] bg-ios-surface-elevated px-4 py-3 text-[15px] text-ios-blue">
              {openEvent.link.label}
            </Tap>
          )}
          <Tap
            onClick={() => {
              userEvents.set((s) => ({ events: s.events.filter((e) => e.id !== openEvent.id), removed: [...s.removed, openEvent.id] }));
              setOpenEvent(null);
            }}
            className="mt-4 w-full gap-2 rounded-[12px] bg-ios-surface-elevated px-4 py-3 text-[15px] text-ios-red"
          >
            <Trash2 className="h-4 w-4" />
            حذف الحدث
          </Tap>
        </div>
      </AppScreen>
    );

  return (
    <AppScreen testId="calendar-app">
      <div className="flex shrink-0 items-center justify-between px-4 pt-1 text-ios-red">
        <Tap
          onClick={() => {
            setSelected(today);
            const [y = 2026, m = 1] = today.split("-").map(Number);
            setCursor({ y, m: m - 1 });
          }}
          className="text-[16px]"
        >
          اليوم
        </Tap>
        <Tap aria-label="إضافة حدث" onClick={() => setAdding(true)}>
          <Plus className="h-6 w-6" />
        </Tap>
      </div>
      <div className="flex shrink-0 items-center justify-between px-4 pt-2">
        <h1 data-testid="calendar-month" className="text-[28px] font-bold">
          {MONTHS[cursor.m]} <span className="text-ios-red">{arabicDigits(cursor.y)}</span>
        </h1>
        <div className="flex gap-4 text-ios-red">
          <Tap aria-label="الشهر السابق" onClick={() => move(-1)}>
            <ChevronRight className="h-6 w-6" />
          </Tap>
          <Tap aria-label="الشهر التالي" onClick={() => move(1)}>
            <ChevronLeft className="h-6 w-6" />
          </Tap>
        </div>
      </div>
      <div className="grid shrink-0 grid-cols-7 px-2 pt-3 text-center text-[11px] text-muted-foreground">
        {WEEKDAYS.map((w) => (
          <span key={w}>{w}</span>
        ))}
      </div>
      <div className="grid shrink-0 grid-cols-7 gap-y-1 border-b border-border px-2 pt-1 pb-3">
        {cells.map((day, i) => {
          if (day === null) return <span key={`b${i}`} />;
          const date = iso(cursor.y, cursor.m, day);
          const has = eventsOn(date, extra, removed);
          const isSel = date === selected;
          const isToday = date === today;
          return (
            <Tap key={date} data-testid={`calendar-day-${date}`} aria-label={`${arabicDigits(day)} ${MONTHS[cursor.m]}`} aria-pressed={isSel} onClick={() => setSelected(date)} className="flex h-11 flex-col items-center justify-start gap-0.5 rounded-none">
              <span
                className={`flex h-8 w-8 items-center justify-center rounded-full text-[17px] ${isSel ? (isToday ? "bg-ios-red font-semibold" : "bg-foreground font-semibold text-hardware") : isToday ? "font-semibold text-ios-red" : ""}`}
              >
                {arabicDigits(day)}
              </span>
              <span className="flex h-1.5 gap-0.5">
                {has.slice(0, 3).map((e) => (
                  <span key={e.id} className={`h-1.5 w-1.5 rounded-full ${TONE_BG[e.tone]}`} />
                ))}
              </span>
            </Tap>
          );
        })}
      </div>
      <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto px-4 pt-3">
        <p className="mb-2 text-[13px] font-semibold text-muted-foreground">
          {WEEKDAY_NAMES[selWeekday]} {arabicDigits(sd)} {MONTHS[sm - 1]}
        </p>
        {dayEvents.length === 0 ? (
          <p className="py-8 text-center text-[15px] text-muted-foreground">لا توجد أحداث</p>
        ) : (
          dayEvents.map((event) => (
            <Tap key={event.id} data-testid="calendar-event" onClick={() => setOpenEvent(event)} className="mb-2 flex w-full items-stretch gap-3 rounded-[10px] bg-ios-surface-elevated p-3 text-right">
              <span className={`w-1 shrink-0 rounded-full ${TONE_BG[event.tone]}`} />
              <span className="min-w-0 flex-1">
                <span dir="auto" className="block truncate text-[15px] font-semibold">{event.title}</span>
                {event.location && <span className="mt-0.5 block truncate text-[12px] text-muted-foreground">{event.location}</span>}
              </span>
              <span className={`flex shrink-0 items-center gap-1 text-[12px] ${TONE_TEXT[event.tone]}`}>
                <Clock3 className="h-3.5 w-3.5" />
                {fmtTime(event.start)}
              </span>
            </Tap>
          ))
        )}
      </div>
      <AddEvent open={adding} date={selected} onClose={() => setAdding(false)} />
    </AppScreen>
  );
}

function AddEvent({ open, date, onClose }: { open: boolean; date: string; onClose: () => void }) {
  const [title, setTitle] = useState("");
  const [start, setStart] = useState("19:00");
  const [tone, setTone] = useState<EventTone>("violet");
  return (
    <Sheet open={open} onClose={onClose} title="حدث جديد" testId="event-sheet">
      <div className="space-y-3 px-4 py-4">
        <input dir="auto" aria-label="العنوان" placeholder="العنوان" value={title} onChange={(e) => setTitle(e.target.value)} className="w-full rounded-lg bg-ios-surface px-3 py-2.5 text-[15px] outline-none" />
        <div className="flex gap-2">
          <input type="date" aria-label="التاريخ" defaultValue={date} id="event-date" className="min-w-0 flex-1 rounded-lg bg-ios-surface px-3 py-2.5 text-[15px] [color-scheme:dark]" />
          <input type="time" aria-label="الوقت" value={start} onChange={(e) => setStart(e.target.value)} className="w-28 rounded-lg bg-ios-surface px-3 py-2.5 text-[15px] [color-scheme:dark]" />
        </div>
        <div className="flex justify-center gap-3">
          {(Object.keys(TONE_BG) as EventTone[]).map((t) => (
            <Tap key={t} aria-label={t} aria-pressed={tone === t} onClick={() => setTone(t)} className={`h-7 w-7 rounded-full ${TONE_BG[t]} ${tone === t ? "ring-2 ring-foreground ring-offset-2 ring-offset-ios-surface-elevated" : ""}`} />
          ))}
        </div>
        <Tap
          onClick={() => {
            const chosen = (document.getElementById("event-date") as HTMLInputElement | null)?.value || date;
            if (!title.trim()) return;
            userEvents.set((s) => ({ ...s, events: [...s.events, { id: uid("event"), title: title.trim(), date: chosen, start, tone }] }));
            setTitle("");
            onClose();
          }}
          className="w-full rounded-xl bg-ios-red py-3 text-[16px] font-semibold"
        >
          إضافة
        </Tap>
      </div>
    </Sheet>
  );
}
