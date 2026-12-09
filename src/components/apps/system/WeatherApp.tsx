import { useState } from "react";
import { Cloud, CloudRain, CloudSun, Info, List, Sun, Wind } from "lucide-react";
import { WEATHER_CITIES, type WeatherCity } from "@/data/phoneContent";
import { arabicDigits } from "@/lib/messageTime";
import { useRiyadhClock } from "@/lib/riyadhClock";
import { Tap, type SystemAppProps } from "./kit";

type Kind = WeatherCity["pattern"][number];
const ICON: Record<Kind, typeof Sun> = { sun: Sun, cloud: Cloud, partly: CloudSun, rain: CloudRain, wind: Wind };
const LABEL: Record<Kind, string> = { sun: "مشمس", cloud: "غائم", partly: "غائم جزئيًا", rain: "أمطار خفيفة", wind: "رياح نشطة" };
const DAYS = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];

/** Deterministic demo temperature for an hour of the day (coolest ~5am, warmest ~3pm). */
export function demoTemp(city: WeatherCity, hour: number, dayOffset = 0) {
  const swing = (Math.cos(((hour - 15) / 24) * Math.PI * 2) + 1) / 2;
  const drift = [0, 1, -1, 0, 2, -1, 1][dayOffset % 7] ?? 0;
  return Math.round(city.low + drift + (city.high - city.low) * swing);
}

export function WeatherApp(_: SystemAppProps) {
  const clock = useRiyadhClock();
  const [cityId, setCityId] = useState("riyadh");
  const [list, setList] = useState(false);
  const city = WEATHER_CITIES.find((c) => c.id === cityId) ?? WEATHER_CITIES[0]!;
  const weekday = DAYS.indexOf(clock.weekday);
  const today = city.pattern[0]!;
  const night = clock.hour < 6 || clock.hour >= 18;
  const now = demoTemp(city, clock.hour);
  const TodayIcon = ICON[today];

  if (list)
    return (
      <div dir="rtl" data-testid="weather-list" className="phone-safe-screen flex h-full w-full flex-col bg-hardware text-foreground">
        <h1 className="px-4 pt-2 pb-3 text-[30px] font-bold">الطقس</h1>
        <div className="no-scrollbar min-h-0 flex-1 space-y-3 overflow-y-auto px-4">
          {WEATHER_CITIES.map((c) => (
            <Tap key={c.id} data-testid={`weather-city-${c.id}`} onClick={() => { setCityId(c.id); setList(false); }} className="flex w-full items-start justify-between rounded-[18px] bg-gradient-to-l from-icon-weather-top to-icon-weather-base p-4 text-right">
              <span>
                <span className="block text-[20px] font-bold">{c.name}</span>
                <span className="block text-[12px] opacity-85">{clock.timeStr}</span>
                <span className="mt-4 block text-[13px]">{LABEL[c.pattern[0]!]}</span>
              </span>
              <span className="text-left">
                <span className="font-display block text-[44px] font-light leading-none">{arabicDigits(demoTemp(c, clock.hour))}°</span>
                <span className="mt-4 block text-[12px]">ع:{arabicDigits(c.high)}° د:{arabicDigits(c.low)}°</span>
              </span>
            </Tap>
          ))}
          <p className="px-2 pb-4 text-center text-[11px] text-muted-foreground">بيانات تجريبية محلية — بدون اتصال بخدمة طقس</p>
        </div>
      </div>
    );

  return (
    <div
      dir="rtl"
      data-testid="weather-app"
      className={`phone-safe-screen flex h-full w-full flex-col text-icon-paper ${night ? "bg-gradient-to-b from-icon-lens to-icon-weather-top" : "bg-gradient-to-b from-icon-weather-top via-icon-weather-mid to-icon-weather-base"}`}
    >
      <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto px-4">
        <div className="pt-6 pb-6 text-center">
          <p className="text-[30px]">{city.name}</p>
          <p data-testid="weather-now" className="font-display text-[96px] font-thin leading-none">{arabicDigits(now)}°</p>
          <p className="text-[18px]">{LABEL[today]}</p>
          <p className="text-[16px]">العظمى: {arabicDigits(city.high)}° الصغرى: {arabicDigits(city.low)}°</p>
        </div>
        <section className="mb-3 rounded-[16px] bg-hardware/20 p-3 backdrop-blur-md">
          <p className="border-b border-icon-paper/20 pb-2 text-[13px]">
            {today === "wind" ? "رياح نشطة اليوم… انتبه لأوراق الفعالية 📄" : "جو مناسب لسيشن خارجي اليوم 🐝"}
          </p>
          <div className="no-scrollbar flex gap-5 overflow-x-auto pt-3">
            {Array.from({ length: 12 }, (_, i) => {
              const hour = (clock.hour + i) % 24;
              const kind: Kind = hour >= 18 || hour < 6 ? "cloud" : today;
              const Icon = ICON[kind];
              return (
                <div key={i} className="flex shrink-0 flex-col items-center gap-2 text-[13px]">
                  <span>{i === 0 ? "الآن" : arabicDigits(`${hour % 12 || 12}${hour < 12 ? "ص" : "م"}`)}</span>
                  <Icon className="h-5 w-5" />
                  <span className="font-semibold">{arabicDigits(demoTemp(city, hour))}°</span>
                </div>
              );
            })}
          </div>
        </section>
        <section className="mb-3 rounded-[16px] bg-hardware/20 p-3 backdrop-blur-md">
          <p className="border-b border-icon-paper/20 pb-2 text-[12px] opacity-80">توقعات ٧ أيام</p>
          {city.pattern.map((kind, i) => {
            const Icon = ICON[kind];
            const lo = city.low + ([0, 1, -1, 0, 2, -1, 1][i] ?? 0);
            const hi = city.high + ([0, 1, -1, 0, 2, -1, 1][i] ?? 0);
            return (
              <div key={i} data-testid="weather-day" className="flex items-center gap-3 border-b border-icon-paper/10 py-2.5 text-[16px] last:border-b-0">
                <span className="w-20">{i === 0 ? "اليوم" : DAYS[(Math.max(0, weekday) + i) % 7]}</span>
                <Icon className="h-5 w-5" />
                <span className="w-8 text-left opacity-70">{arabicDigits(lo)}°</span>
                <span className="relative h-1 flex-1 rounded-full bg-hardware/25">
                  <span className="absolute inset-y-0 rounded-full bg-gradient-to-l from-ios-amber to-serb-cyan" style={{ right: `${(lo - 5) * 3}%`, left: `${100 - (hi - 5) * 3}%` }} />
                </span>
                <span className="w-8">{arabicDigits(hi)}°</span>
              </div>
            );
          })}
        </section>
        <div className="mb-3 grid grid-cols-2 gap-3">
          {[
            ["الرطوبة", `${arabicDigits(city.id === "jeddah" ? 64 : 22)}٪`],
            ["الرياح", `${arabicDigits(14)} كم/س`],
            ["الأشعة فوق البنفسجية", arabicDigits(5)],
            ["الإحساس", `${arabicDigits(now - 1)}°`],
          ].map(([k, v]) => (
            <div key={k} className="rounded-[16px] bg-hardware/20 p-3 backdrop-blur-md">
              <p className="text-[12px] opacity-75">{k}</p>
              <p className="mt-1 text-[24px] font-semibold">{v}</p>
            </div>
          ))}
        </div>
        <p className="flex items-center justify-center gap-1 pb-4 text-[11px] opacity-80">
          <Info className="h-3.5 w-3.5" />
          عرض توضيحي: بيانات طقس محلية تقريبية، بدون اتصال بخدمة طقس
        </p>
      </div>
      <div className="flex shrink-0 items-center justify-between border-t border-icon-paper/20 px-5 py-2">
        <TodayIcon className="h-5 w-5 opacity-80" />
        <div className="flex gap-1.5">
          {WEATHER_CITIES.map((c) => (
            <Tap key={c.id} aria-label={c.name} onClick={() => setCityId(c.id)} className={`h-2 w-2 rounded-full ${c.id === city.id ? "bg-icon-paper" : "bg-icon-paper/40"}`} />
          ))}
        </div>
        <Tap aria-label="قائمة المدن" onClick={() => setList(true)}>
          <List className="h-6 w-6" />
        </Tap>
      </div>
    </div>
  );
}
