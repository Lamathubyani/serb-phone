import { useEffect, useState } from "react";
import { AlarmClock, Globe, Timer } from "lucide-react";

const CITIES = [
  { name: "الرياض", offset: 3, diff: "اليوم، نفس التوقيت" },
  { name: "دبي", offset: 4, diff: "+1 ساعة" },
  { name: "لندن", offset: 0, diff: "-3 ساعات" },
  { name: "سان فرانسيسكو", offset: -8, diff: "-11 ساعة" },
];

export function ClockApp() {
  const [tab, setTab] = useState<"world" | "alarm" | "stopwatch">("world");
  const [now, setNow] = useState(() => new Date());
  const [alarms, setAlarms] = useState([
    { id: "a1", time: "07:00 ص", label: "دوام وتجهيز أكاديمية طويق", on: true },
    { id: "a2", time: "06:30 م", label: "القهوة قبل اجتماع فريق سرب ☕", on: true },
    { id: "a3", time: "10:00 م", label: "الرجعة للبيت قبل ما تزعل أمي 😂", on: true },
  ]);
  const [swMs, setSwMs] = useState(0);
  const [swRunning, setSwRunning] = useState(false);

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (!swRunning) return;
    const start = Date.now() - swMs;
    const id = setInterval(() => setSwMs(Date.now() - start), 50);
    return () => clearInterval(id);
  }, [swRunning]);

  const formatOffsetTime = (offsetHours: number) => {
    const utcMs = now.getTime() + now.getTimezoneOffset() * 60000;
    const target = new Date(utcMs + offsetHours * 3600000);
    return target.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
  };

  const formatStopwatch = (ms: number) => {
    const mins = Math.floor(ms / 60000);
    const secs = Math.floor((ms % 60000) / 1000);
    const cs = Math.floor((ms % 1000) / 10);
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}.${String(cs).padStart(2, "0")}`;
  };

  return (
    <div className="flex h-full w-full flex-col bg-black pt-12 pb-6 text-white">
      <div className="px-4 pt-1 pb-3">
        <h1 className="text-[24px] font-bold">
          {tab === "world" ? "الساعة العالمية" : tab === "alarm" ? "المنبه" : "ساعة الإيقاف"}
        </h1>
      </div>

      <div className="no-scrollbar flex-1 overflow-y-auto px-4">
        {tab === "world" && (
          <div className="divide-y divide-white/10">
            {CITIES.map((c) => (
              <div key={c.name} className="flex items-center justify-between py-4">
                <div>
                  <p className="text-[11px] text-white/50">{c.diff}</p>
                  <p className="text-[18px] font-semibold">{c.name}</p>
                </div>
                <span className="font-display text-[32px] font-light tracking-tight tabular-nums">
                  {formatOffsetTime(c.offset)}
                </span>
              </div>
            ))}
          </div>
        )}

        {tab === "alarm" && (
          <div className="divide-y divide-white/10">
            {alarms.map((a) => (
              <div key={a.id} className="flex items-center justify-between py-3.5">
                <div>
                  <p className="font-display text-[28px] font-light leading-none tabular-nums">
                    {a.time}
                  </p>
                  <p className="mt-1 text-[12px] text-white/60">{a.label}</p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setAlarms((prev) =>
                      prev.map((item) => (item.id === a.id ? { ...item, on: !item.on } : item))
                    )
                  }
                  aria-label={`تبديل ${a.label}`}
                  className={`relative h-7 w-12 rounded-full transition ${
                    a.on ? "bg-ios-green" : "bg-white/20"
                  }`}
                >
                  <span
                    className={`absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition-all ${
                      a.on ? "left-0.5" : "right-0.5"
                    }`}
                  />
                </button>
              </div>
            ))}
          </div>
        )}

        {tab === "stopwatch" && (
          <div className="flex h-full flex-col items-center justify-center gap-8">
            <p className="font-display text-[52px] font-light tracking-tight tabular-nums">
              {formatStopwatch(swMs)}
            </p>
            <div className="flex items-center gap-6">
              <button
                type="button"
                onClick={() => {
                  setSwRunning(false);
                  setSwMs(0);
                }}
                className="flex h-16 w-16 items-center justify-center rounded-full bg-white/15 text-[13px] font-semibold"
              >
                إعادة
              </button>
              <button
                type="button"
                onClick={() => setSwRunning((r) => !r)}
                className={`flex h-16 w-16 items-center justify-center rounded-full text-[13px] font-semibold ${
                  swRunning
                    ? "bg-ios-red/25 text-ios-red"
                    : "bg-ios-green/25 text-ios-green"
                }`}
              >
                {swRunning ? "إيقاف" : "بدء"}
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-3 border-t border-white/10 pt-2 text-[10.5px]">
        <button
          type="button"
          onClick={() => setTab("world")}
          className={`flex flex-col items-center gap-0.5 ${tab === "world" ? "text-ios-amber" : "text-white/50"}`}
        >
          <Globe className="h-5 w-5" />
          <span>العالمية</span>
        </button>
        <button
          type="button"
          onClick={() => setTab("alarm")}
          className={`flex flex-col items-center gap-0.5 ${tab === "alarm" ? "text-ios-amber" : "text-white/50"}`}
        >
          <AlarmClock className="h-5 w-5" />
          <span>المنبه</span>
        </button>
        <button
          type="button"
          onClick={() => setTab("stopwatch")}
          className={`flex flex-col items-center gap-0.5 ${tab === "stopwatch" ? "text-ios-amber" : "text-white/50"}`}
        >
          <Timer className="h-5 w-5" />
          <span>الإيقاف</span>
        </button>
      </div>
    </div>
  );
}