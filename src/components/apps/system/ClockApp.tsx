import { useEffect, useRef, useState } from "react";
import { AlarmClock, Globe, Plus, Timer as TimerIcon, Watch } from "lucide-react";
import { DEFAULT_ALARMS, WORLD_CLOCKS } from "@/data/phoneContent";
import { arabicDigits } from "@/lib/messageTime";
import { createPhoneStore, uid } from "@/lib/phoneStore";
import { haptic } from "@/lib/phoneSettings";
import { AppScreen, LargeTitle, Sheet, TabBar, Tap, Toggle, pad2, type SystemAppProps } from "./kit";

type Tab = "world" | "alarms" | "stopwatch" | "timer";
const TABS = [
  { id: "world", label: "الساعة العالمية", icon: Globe },
  { id: "alarms", label: "المنبه", icon: AlarmClock },
  { id: "stopwatch", label: "ساعة الإيقاف", icon: Watch },
  { id: "timer", label: "المؤقت", icon: TimerIcon },
] as const;

interface Alarm {
  id: string;
  time: string;
  label: string;
  on: boolean;
}
export const alarmStore = createPhoneStore<{ alarms: Alarm[] }>({ alarms: DEFAULT_ALARMS }, "serb.alarms");
/** Stopwatch and timer keep running while the app is closed, like on iOS. */
const runStore = createPhoneStore({
  swStart: 0,
  swElapsed: 0,
  swRunning: false,
  laps: [] as number[],
  timerEnd: 0,
  timerLeft: 300_000,
  timerTotal: 300_000,
  timerRunning: false,
});

function useNow(ms = 1000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), ms);
    return () => clearInterval(id);
  }, [ms]);
  return now;
}

function to12(time: string) {
  const [h = 0, m = 0] = time.split(":").map(Number);
  return { clock: arabicDigits(`${h % 12 || 12}:${pad2(m)}`), period: h < 12 ? "ص" : "م" };
}
function fmtDuration(ms: number, centis = true) {
  const total = Math.max(0, ms);
  const m = Math.floor(total / 60000);
  const s = Math.floor((total % 60000) / 1000);
  const c = Math.floor((total % 1000) / 10);
  return arabicDigits(centis ? `${pad2(m)}:${pad2(s)},${pad2(c)}` : `${pad2(m)}:${pad2(s)}`);
}

function beep() {
  try {
    const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    [0, 0.35, 0.7].forEach((offset) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.value = 880;
      gain.gain.setValueAtTime(0.0001, ctx.currentTime + offset);
      gain.gain.exponentialRampToValueAtTime(0.2, ctx.currentTime + offset + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + offset + 0.25);
      osc.connect(gain).connect(ctx.destination);
      osc.start(ctx.currentTime + offset);
      osc.stop(ctx.currentTime + offset + 0.3);
    });
    setTimeout(() => void ctx.close(), 1500);
  } catch {
    /* Audio unavailable. */
  }
}

export function ClockApp({ focus }: SystemAppProps) {
  const [tab, setTab] = useState<Tab>(focus === "timer" || focus === "stopwatch" || focus === "alarms" ? focus : "world");
  return (
    <AppScreen testId="clock-app" className="bg-hardware">
      {tab === "world" && <WorldClock />}
      {tab === "alarms" && <Alarms />}
      {tab === "stopwatch" && <Stopwatch />}
      {tab === "timer" && <Timer />}
      <TabBar tabs={TABS} value={tab} onChange={setTab} active="text-ios-amber" />
    </AppScreen>
  );
}

function WorldClock() {
  const now = useNow();
  return (
    <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto">
      <LargeTitle>الساعة العالمية</LargeTitle>
      {WORLD_CLOCKS.map((c) => {
        const parts = new Intl.DateTimeFormat("en-US", { timeZone: c.timeZone, hour: "numeric", minute: "2-digit", hourCycle: "h23" }).formatToParts(now);
        const h = Number(parts.find((p) => p.type === "hour")?.value ?? 0);
        const m = parts.find((p) => p.type === "minute")?.value ?? "00";
        const riyadh = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Riyadh", hour: "numeric", hourCycle: "h23" }).format(now);
        const diff = ((h - Number(riyadh) + 36) % 24) - 12;
        const t = to12(`${h}:${m}`);
        return (
          <div key={c.id} data-testid={`world-clock-${c.id}`} className="mx-4 flex items-end justify-between border-b border-border py-3">
            <div>
              <p className="text-[12px] text-muted-foreground">
                {diff === 0 ? "اليوم، نفس الوقت" : `${diff > 0 ? "+" : "−"}${arabicDigits(Math.abs(diff))} ساعة`}
              </p>
              <p className="text-[22px]">{c.city}</p>
            </div>
            <p className="font-display text-[44px] font-light tabular-nums leading-none">
              {t.clock}
              <span className="ms-1 text-[18px]">{t.period}</span>
            </p>
          </div>
        );
      })}
    </div>
  );
}

function Alarms() {
  const { alarms } = alarmStore.use();
  const [editing, setEditing] = useState(false);
  const [adding, setAdding] = useState(false);
  const [time, setTime] = useState("07:00");
  const [label, setLabel] = useState("منبه");
  const sorted = [...alarms].sort((a, b) => a.time.localeCompare(b.time));
  return (
    <>
      <div className="flex shrink-0 items-center justify-between px-4 pt-1 text-ios-amber">
        <Tap onClick={() => setEditing((e) => !e)} className="text-[16px]">
          {editing ? "تم" : "تعديل"}
        </Tap>
        <Tap aria-label="إضافة منبه" onClick={() => setAdding(true)}>
          <Plus className="h-6 w-6" />
        </Tap>
      </div>
      <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto">
        <LargeTitle>المنبه</LargeTitle>
        {sorted.map((alarm) => {
          const t = to12(alarm.time);
          return (
            <div key={alarm.id} data-testid="alarm-row" className="mx-4 flex items-center gap-3 border-b border-border py-3">
              {editing && (
                <Tap
                  aria-label={`حذف ${alarm.label}`}
                  onClick={() => alarmStore.set((s) => ({ alarms: s.alarms.filter((a) => a.id !== alarm.id) }))}
                  className="h-6 w-6 rounded-full bg-ios-red text-[18px] leading-none"
                >
                  −
                </Tap>
              )}
              <div className={`min-w-0 flex-1 ${alarm.on ? "" : "text-muted-foreground"}`}>
                <p className="font-display text-[48px] font-light leading-none tabular-nums">
                  {t.clock}
                  <span className="ms-1 text-[20px]">{t.period}</span>
                </p>
                <p dir="auto" className="mt-1 truncate text-[13px]">{alarm.label}</p>
              </div>
              <Toggle
                label={`منبه ${alarm.label}`}
                checked={alarm.on}
                onChange={(on) => alarmStore.set((s) => ({ alarms: s.alarms.map((a) => (a.id === alarm.id ? { ...a, on } : a)) }))}
              />
            </div>
          );
        })}
      </div>
      <Sheet open={adding} onClose={() => setAdding(false)} title="منبه جديد" testId="alarm-sheet">
        <div className="space-y-4 px-4 py-4">
          <input type="time" aria-label="الوقت" value={time} onChange={(e) => setTime(e.target.value)} className="w-full rounded-lg bg-ios-surface px-3 py-3 text-center text-[28px] [color-scheme:dark]" />
          <input dir="auto" aria-label="التسمية" value={label} onChange={(e) => setLabel(e.target.value)} className="w-full rounded-lg bg-ios-surface px-3 py-2.5 text-[15px] outline-none" />
          <Tap
            onClick={() => {
              if (!time) return;
              alarmStore.set((s) => ({ alarms: [...s.alarms, { id: uid("alarm"), time, label: label.trim() || "منبه", on: true }] }));
              setAdding(false);
            }}
            className="w-full rounded-xl bg-ios-amber py-3 text-[16px] font-semibold text-hardware"
          >
            حفظ
          </Tap>
        </div>
      </Sheet>
    </>
  );
}

function Stopwatch() {
  const run = runStore.use();
  const now = useNow(40);
  const elapsed = run.swElapsed + (run.swRunning ? now - run.swStart : 0);
  const lapStart = run.laps.reduce((a, b) => a + b, 0);
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <p data-testid="stopwatch-display" className="font-display mt-16 text-center text-[64px] font-thin tabular-nums" dir="ltr">
        {fmtDuration(elapsed)}
      </p>
      <div className="mt-10 flex justify-between px-6">
        <Tap
          onClick={() => {
            if (run.swRunning) runStore.set((s) => ({ ...s, laps: [...s.laps, elapsed - lapStart] }));
            else runStore.set((s) => ({ ...s, swElapsed: 0, laps: [] }));
          }}
          className="h-20 w-20 rounded-full bg-foreground/15 text-[15px]"
        >
          {run.swRunning ? "لفّة" : "إعادة"}
        </Tap>
        <Tap
          data-testid="stopwatch-toggle"
          onClick={() =>
            runStore.set((s) =>
              s.swRunning ? { ...s, swRunning: false, swElapsed: s.swElapsed + Date.now() - s.swStart } : { ...s, swRunning: true, swStart: Date.now() },
            )
          }
          className={`h-20 w-20 rounded-full text-[15px] ${run.swRunning ? "bg-ios-red/25 text-ios-red" : "bg-ios-green/25 text-ios-green"}`}
        >
          {run.swRunning ? "إيقاف" : "بدء"}
        </Tap>
      </div>
      <div className="no-scrollbar mt-6 min-h-0 flex-1 overflow-y-auto px-4">
        {run.swRunning && (
          <div className="flex justify-between border-b border-border py-2.5 text-[15px]">
            <span>لفّة {arabicDigits(run.laps.length + 1)}</span>
            <span dir="ltr" className="tabular-nums">{fmtDuration(elapsed - lapStart)}</span>
          </div>
        )}
        {run.laps.map((lap, i) => (
          <div key={i} className="flex justify-between border-b border-border py-2.5 text-[15px]">
            <span>لفّة {arabicDigits(i + 1)}</span>
            <span dir="ltr" className="tabular-nums">{fmtDuration(lap)}</span>
          </div>
        )).reverse()}
      </div>
    </div>
  );
}

const PRESETS = [
  { label: "١ د", ms: 60_000 },
  { label: "٥ د", ms: 300_000 },
  { label: "٢٥ د · تركيز", ms: 1_500_000 },
  { label: "٤٥ د · سيشن", ms: 2_700_000 },
];
function Timer() {
  const run = runStore.use();
  const now = useNow(200);
  const left = run.timerRunning ? run.timerEnd - now : run.timerLeft;
  const done = useRef(false);
  useEffect(() => {
    if (run.timerRunning && left <= 0 && !done.current) {
      done.current = true;
      runStore.set((s) => ({ ...s, timerRunning: false, timerLeft: 0 }));
      haptic(400);
      beep();
    }
    if (left > 0) done.current = false;
  }, [left, run.timerRunning]);
  const progress = run.timerTotal ? Math.max(0, left) / run.timerTotal : 0;
  const idle = !run.timerRunning && run.timerLeft === run.timerTotal;
  return (
    <div className="flex min-h-0 flex-1 flex-col items-center">
      <div className="relative mt-10 h-60 w-60">
        <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
          <circle cx="50" cy="50" r="46" fill="none" stroke="currentColor" strokeOpacity="0.15" strokeWidth="3" />
          <circle cx="50" cy="50" r="46" fill="none" className="text-ios-amber" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeDasharray={289} strokeDashoffset={289 * (1 - progress)} />
        </svg>
        <p data-testid="timer-display" dir="ltr" className="font-display absolute inset-0 flex items-center justify-center text-[50px] font-thin tabular-nums">
          {left <= 0 ? "انتهى ⏰" : fmtDuration(left, false)}
        </p>
      </div>
      {idle && (
        <div className="mt-6 flex flex-wrap justify-center gap-2 px-4">
          {PRESETS.map((p) => (
            <Tap
              key={p.ms}
              aria-pressed={run.timerTotal === p.ms}
              onClick={() => runStore.set((s) => ({ ...s, timerTotal: p.ms, timerLeft: p.ms }))}
              className={`rounded-full px-3 py-1.5 text-[13px] ${run.timerTotal === p.ms ? "bg-ios-amber text-hardware" : "bg-foreground/15"}`}
            >
              {p.label}
            </Tap>
          ))}
        </div>
      )}
      <div className="mt-8 flex w-full justify-between px-6">
        <Tap onClick={() => runStore.set((s) => ({ ...s, timerRunning: false, timerLeft: s.timerTotal }))} className="h-20 w-20 rounded-full bg-foreground/15 text-[15px]">
          إلغاء
        </Tap>
        <Tap
          data-testid="timer-toggle"
          onClick={() =>
            runStore.set((s) => {
              if (s.timerRunning) return { ...s, timerRunning: false, timerLeft: s.timerEnd - Date.now() };
              const remaining = s.timerLeft > 0 ? s.timerLeft : s.timerTotal;
              return { ...s, timerRunning: true, timerEnd: Date.now() + remaining, timerLeft: remaining };
            })
          }
          className={`h-20 w-20 rounded-full text-[15px] ${run.timerRunning ? "bg-ios-amber/25 text-ios-amber" : "bg-ios-green/25 text-ios-green"}`}
        >
          {run.timerRunning ? "إيقاف مؤقت" : idle ? "بدء" : "استئناف"}
        </Tap>
      </div>
    </div>
  );
}
