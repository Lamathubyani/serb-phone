import { CloudMoon, Droplets, Sun, Wind } from "lucide-react";

const HOURLY = [
  { time: "الآن", temp: "21°", icon: "moon" },
  { time: "10 م", temp: "19°", icon: "moon" },
  { time: "11 م", temp: "18°", icon: "moon" },
  { time: "12 ص", temp: "17°", icon: "moon" },
  { time: "6 ص", temp: "14°", icon: "sun" },
  { time: "12 م", temp: "24°", icon: "sun" },
];

const FORECAST = [
  { day: "اليوم", low: 14, high: 24, pct: 76 },
  { day: "الأحد", low: 13, high: 23, pct: 68 },
  { day: "الاثنين", low: 15, high: 25, pct: 82 },
  { day: "الثلاثاء", low: 14, high: 22, pct: 62 },
  { day: "الأربعاء", low: 12, high: 21, pct: 56 },
];

export function WeatherApp() {
  return (
    <div className="no-scrollbar flex h-full w-full flex-col overflow-y-auto bg-gradient-to-b from-[#172848] via-[#1C3A68] to-[#0E1E38] px-4 pt-14 pb-8 text-white">
      <div className="text-center">
        <p className="text-[12px] font-medium text-white/75">موقعي الحالي</p>
        <h1 className="mt-0.5 text-[28px] font-semibold">الرياض</h1>
        <p className="font-display text-[68px] font-extralight leading-none tracking-tight tabular-nums">
          21°
        </p>
        <p className="mt-1 text-[14px] text-white/85">صافٍ ولطيف مساءً</p>
        <p className="font-display text-[12px] text-white/65">عظمى 24° · صغرى 14°</p>
      </div>

      {/* Hourly Strip */}
      <div className="mt-5 rounded-2xl border border-white/15 bg-white/10 p-3 backdrop-blur-md">
        <p className="border-b border-white/10 pb-2 text-[11.5px] text-white/80">
          أجواء شتوية لطيفة ومثالية للقاء فريق سرب المسائي في أكاديمية طويق.
        </p>
        <div className="mt-3 grid grid-cols-6 gap-1 text-center">
          {HOURLY.map((h) => (
            <div key={h.time} className="flex flex-col items-center gap-1.5">
              <span className="text-[10.5px] text-white/75">{h.time}</span>
              {h.icon === "sun" ? (
                <Sun className="h-4 w-4 text-ios-amber" />
              ) : (
                <CloudMoon className="h-4 w-4 text-sky-200" />
              )}
              <span className="font-display text-[13px] font-semibold tabular-nums">{h.temp}</span>
            </div>
          ))}
        </div>
      </div>

      {/* 5-Day Forecast */}
      <div className="mt-3 rounded-2xl border border-white/15 bg-white/10 p-3.5 backdrop-blur-md">
        <p className="mb-2 text-[11px] font-semibold text-white/65">توقعات الأيام القادمة</p>
        <div className="space-y-2.5">
          {FORECAST.map((f) => (
            <div key={f.day} className="flex items-center gap-2.5 text-[12.5px]">
              <span className="w-14 font-medium">{f.day}</span>
              <span className="font-display w-7 text-left text-white/60 tabular-nums">{f.low}°</span>
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-black/25">
                <div
                  className="h-full rounded-full bg-gradient-to-l from-ios-amber to-sky-300"
                  style={{ width: `${f.pct}%` }}
                />
              </div>
              <span className="font-display w-7 font-semibold tabular-nums">{f.high}°</span>
            </div>
          ))}
        </div>
      </div>

      {/* Wind & Humidity */}
      <div className="mt-3 grid grid-cols-2 gap-2.5">
        <div className="rounded-2xl border border-white/15 bg-white/10 p-3">
          <div className="flex items-center gap-1.5 text-[11px] text-white/65">
            <Wind className="h-3.5 w-3.5" />
            <span>الرياح</span>
          </div>
          <p className="font-display mt-1 text-[20px] font-semibold tabular-nums">11 كم/س</p>
        </div>
        <div className="rounded-2xl border border-white/15 bg-white/10 p-3">
          <div className="flex items-center gap-1.5 text-[11px] text-white/65">
            <Droplets className="h-3.5 w-3.5" />
            <span>الرطوبة</span>
          </div>
          <p className="font-display mt-1 text-[20px] font-semibold tabular-nums">28%</p>
        </div>
      </div>
    </div>
  );
}