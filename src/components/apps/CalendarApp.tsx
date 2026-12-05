import { useState } from "react";
import { Clock, MapPin } from "lucide-react";
import { CALENDAR_EVENTS } from "@/data/sarabData";
import type { CalendarEventItem } from "@/types/iphone";

const TONE_DOT: Record<CalendarEventItem["tone"], string> = {
  violet: "bg-sarab-violet",
  cyan: "bg-sarab-cyan",
  coral: "bg-sarab-coral",
  green: "bg-ios-green",
  amber: "bg-ios-amber",
};

const WEEKDAYS = ["أح", "إث", "ثل", "أر", "خم", "جم", "سب"];
const DAYS = Array.from({ length: 31 }, (_, i) => i + 1);

export function CalendarApp() {
  const [selectedDay, setSelectedDay] = useState<number>(5);
  const eventDays = new Set(CALENDAR_EVENTS.map((e) => e.day));
  const selectedEvent = CALENDAR_EVENTS.find((e) => e.day === selectedDay);

  return (
    <div className="flex h-full w-full flex-col bg-[#111214] pt-12 pb-6 text-white">
      <div className="flex items-center justify-between px-4 pt-1 pb-2">
        <div>
          <p className="text-[11px] font-semibold text-ios-red">ديسمبر ٢٠٢٦</p>
          <h1 className="text-[22px] font-bold">التقويم</h1>
        </div>
        <span className="rounded-full bg-white/8 px-2.5 py-1 text-[11px] text-white/70">
          أجندة سعود
        </span>
      </div>

      {/* Month Grid */}
      <div className="mx-3 rounded-2xl border border-white/8 bg-white/4 p-3">
        <div className="grid grid-cols-7 text-center text-[10.5px] font-medium text-white/45">
          {WEEKDAYS.map((w) => (
            <span key={w}>{w}</span>
          ))}
        </div>
        <div className="mt-2 grid grid-cols-7 gap-y-1 text-center">
          {/* Dec 1, 2026 starts on Tuesday -> 2 leading slots */}
          <span />
          <span />
          {DAYS.map((day) => {
            const hasEv = eventDays.has(day);
            const isSelected = selectedDay === day;
            return (
              <button
                key={day}
                type="button"
                onClick={() => setSelectedDay(day)}
                className={`relative mx-auto flex h-8 w-8 flex-col items-center justify-center rounded-full text-[12px] font-medium transition tabular-nums font-display ${
                  isSelected
                    ? "bg-ios-red font-bold text-white"
                    : day === 5
                      ? "bg-white/12 text-ios-red"
                      : "text-white/85 hover:bg-white/8"
                }`}
              >
                <span>{day}</span>
                {hasEv && (
                  <span
                    className={`absolute bottom-0.5 h-1 w-1 rounded-full ${
                      isSelected ? "bg-white" : "bg-sarab-cyan"
                    }`}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Events List */}
      <div className="no-scrollbar mt-3 flex-1 space-y-2 overflow-y-auto px-4 pb-2">
        <p className="text-[11.5px] font-semibold text-white/55">
          {selectedEvent ? `فعالية ${selectedDay} ديسمبر` : "الفعاليات القادمة لفريق سرب"}
        </p>

        {(selectedEvent ? [selectedEvent] : CALENDAR_EVENTS).map((ev) => (
          <button
            key={ev.id}
            type="button"
            onClick={() => setSelectedDay(ev.day)}
            className="flex w-full items-start gap-3 rounded-2xl border border-white/8 bg-white/5 p-3 text-right transition hover:bg-white/9"
          >
            <span className={`mt-1 h-10 w-1 shrink-0 rounded-full ${TONE_DOT[ev.tone]}`} />
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <p className="truncate text-[13.5px] font-bold text-white">{ev.title}</p>
                <span className="font-display shrink-0 rounded-md bg-white/8 px-2 py-0.5 text-[10.5px] text-white/75">
                  {ev.day} {ev.monthLabel}
                </span>
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-white/60">
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {ev.time}
                </span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3 w-3" />
                  {ev.location}
                </span>
              </div>
              <p className="mt-1.5 text-[11.5px] leading-relaxed text-white/75">{ev.notes}</p>
            </div>
          </button>
        ))}

        <p className="pt-1 text-center text-[10px] text-white/35">
          معاينة تفاعلية لمواعيد قصة جوال سعود — ليست حجوزات فعلية
        </p>
      </div>
    </div>
  );
}