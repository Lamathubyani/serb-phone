import { useEffect, useState } from "react";
import {
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSnow,
  CloudSun,
  Info,
  List,
  Moon,
  Sun,
  Wind,
} from "lucide-react";
import { WEATHER_CITIES, type WeatherCity } from "@/data/phoneContent";
import { arabicDigits } from "@/lib/messageTime";
import { useRiyadhClock } from "@/lib/riyadhClock";
import {
  fetchWeather,
  useLiveWeather,
  type LiveWeather,
  type WeatherKind,
} from "@/lib/liveWeather";
import { Tap, type SystemAppProps } from "./kit";

type Kind = WeatherKind;
const ICON: Record<Kind, typeof Sun> = {
  sun: Sun,
  moon: Moon,
  partly: CloudSun,
  cloud: Cloud,
  fog: CloudFog,
  drizzle: CloudDrizzle,
  rain: CloudRain,
  snow: CloudSnow,
  storm: CloudLightning,
  wind: Wind,
};
const LABEL: Record<Kind, string> = {
  sun: "مشمس",
  moon: "صافٍ",
  partly: "غائم جزئيًا",
  cloud: "غائم",
  fog: "ضباب",
  drizzle: "رذاذ",
  rain: "أمطار",
  snow: "ثلوج",
  storm: "عواصف رعدية",
  wind: "رياح نشطة",
};
const DAYS = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
const weekdayOf = (date: string) => DAYS[new Date(`${date}T12:00:00Z`).getUTCDay()] ?? "";
const hourLabel = (hour: number) => arabicDigits(`${hour % 12 || 12}${hour < 12 ? "ص" : "م"}`);

/** Deterministic sample temperature for an hour of the day (coolest ~5am, warmest ~3pm). */
export function demoTemp(city: WeatherCity, hour: number, dayOffset = 0) {
  const swing = (Math.cos(((hour - 15) / 24) * Math.PI * 2) + 1) / 2;
  const drift = [0, 1, -1, 0, 2, -1, 1][dayOffset % 7] ?? 0;
  return Math.round(city.low + drift + (city.high - city.low) * swing);
}

interface WeatherView {
  now: number;
  kind: Kind;
  label: string;
  high: number;
  low: number;
  hours: { label: string; kind: Kind; temp: number }[];
  days: { label: string; kind: Kind; lo: number; hi: number }[];
  humidity: number;
  wind: number;
  uv: number;
  feels: number;
  live: boolean;
  updated?: string;
}

/** One shape for the screen, from the live forecast or, if it is unavailable, the local sample. */
function viewOf(
  city: WeatherCity,
  live: LiveWeather | null,
  hour: number,
  weekday: number,
): WeatherView {
  if (live) {
    const today = live.days[0];
    return {
      now: live.temp,
      kind: live.kind,
      label: live.label,
      high: today?.max ?? live.temp,
      low: today?.min ?? live.temp,
      hours: live.hours.map((h, i) => ({
        label: i === 0 ? "الآن" : hourLabel(h.hour),
        kind: h.kind,
        temp: h.temp,
      })),
      days: live.days.map((d, i) => ({
        label: i === 0 ? "اليوم" : weekdayOf(d.date),
        kind: d.kind,
        lo: d.min,
        hi: d.max,
      })),
      humidity: live.humidity,
      wind: live.wind,
      uv: live.uv,
      feels: live.feelsLike,
      live: true,
      updated: arabicDigits(live.observedAt.slice(11, 16)),
    };
  }
  const today = city.pattern[0]!;
  return {
    now: demoTemp(city, hour),
    kind: today,
    label: LABEL[today],
    high: city.high,
    low: city.low,
    hours: Array.from({ length: 12 }, (_, i) => {
      const h = (hour + i) % 24;
      return {
        label: i === 0 ? "الآن" : hourLabel(h),
        kind: h >= 18 || h < 6 ? "cloud" : today,
        temp: demoTemp(city, h),
      };
    }),
    days: city.pattern.map((kind, i) => {
      const drift = [0, 1, -1, 0, 2, -1, 1][i] ?? 0;
      return {
        label: i === 0 ? "اليوم" : (DAYS[(Math.max(0, weekday) + i) % 7] ?? ""),
        kind,
        lo: city.low + drift,
        hi: city.high + drift,
      };
    }),
    humidity: city.id === "jeddah" ? 64 : 22,
    wind: 14,
    uv: 5,
    feels: demoTemp(city, hour) - 1,
    live: false,
  };
}

function advice(view: WeatherView) {
  if (view.kind === "rain" || view.kind === "drizzle" || view.kind === "storm")
    return "فيه مطر اليوم… خذ مظلة ☔";
  if (view.kind === "wind") return "رياح نشطة اليوم… انتبه لأوراق الفعالية 📄";
  if (view.kind === "fog") return "ضباب… انتبه وأنت تسوق 🚗";
  if (view.low <= 10) return "الجو بارد الليلة… لا تنسى جاكيتك 🧥";
  return "جو مناسب لسيشن خارجي اليوم 🐝";
}

/** Live readings for every city in the list (each one cached for 10 minutes). */
function useCityList(open: boolean) {
  const [byCity, setByCity] = useState<Record<string, LiveWeather>>({});
  useEffect(() => {
    if (!open || import.meta.env.MODE === "test" || typeof fetch === "undefined") return;
    let alive = true;
    for (const city of WEATHER_CITIES)
      fetchWeather(city)
        .then((data) => alive && setByCity((prev) => ({ ...prev, [city.id]: data })))
        .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, [open]);
  return byCity;
}

export function WeatherApp(_: SystemAppProps) {
  const clock = useRiyadhClock();
  const [cityId, setCityId] = useState("riyadh");
  const [list, setList] = useState(false);
  const city = WEATHER_CITIES.find((c) => c.id === cityId) ?? WEATHER_CITIES[0]!;
  const weekday = DAYS.indexOf(clock.weekday);
  const weather = useLiveWeather(city);
  const listWeather = useCityList(list);
  const view = viewOf(city, weather.data, clock.hour, weekday);
  const night = view.kind === "moon" || clock.hour < 6 || clock.hour >= 18;
  const TodayIcon = ICON[view.kind];
  const weekMin = Math.min(...view.days.map((d) => d.lo));
  const weekSpan = Math.max(1, Math.max(...view.days.map((d) => d.hi)) - weekMin);

  if (list)
    return (
      <div
        dir="rtl"
        data-testid="weather-list"
        className="phone-safe-screen flex h-full w-full flex-col bg-hardware text-foreground"
      >
        <h1 className="px-4 pt-2 pb-3 text-[30px] font-bold">الطقس</h1>
        <div className="no-scrollbar min-h-0 flex-1 space-y-3 overflow-y-auto px-4">
          {WEATHER_CITIES.map((c) => {
            const v = viewOf(
              c,
              listWeather[c.id] ?? (c.id === city.id ? weather.data : null),
              clock.hour,
              weekday,
            );
            return (
              <Tap
                key={c.id}
                data-testid={`weather-city-${c.id}`}
                onClick={() => {
                  setCityId(c.id);
                  setList(false);
                }}
                className="flex w-full items-start justify-between rounded-[18px] bg-gradient-to-l from-icon-weather-top to-icon-weather-base p-4 text-right"
              >
                <span>
                  <span className="block text-[20px] font-bold">{c.name}</span>
                  <span className="block text-[12px] opacity-85">{clock.timeStr}</span>
                  <span className="mt-4 block text-[13px]">{v.label}</span>
                </span>
                <span className="text-left">
                  <span className="font-display block text-[44px] font-light leading-none">
                    {arabicDigits(v.now)}°
                  </span>
                  <span className="mt-4 block text-[12px]">
                    ع:{arabicDigits(v.high)}° د:{arabicDigits(v.low)}°
                  </span>
                </span>
              </Tap>
            );
          })}
          <p className="px-2 pb-4 text-center text-[11px] text-muted-foreground">
            {Object.keys(listWeather).length > 0
              ? "بيانات حيّة من Open-Meteo"
              : "بيانات تقريبية — ما قدرنا نوصل لخدمة الطقس"}
          </p>
        </div>
      </div>
    );

  return (
    <div
      dir="rtl"
      data-testid="weather-app"
      data-live={view.live || undefined}
      className={`phone-safe-screen flex h-full w-full flex-col text-icon-paper ${night ? "bg-gradient-to-b from-icon-lens to-icon-weather-top" : "bg-gradient-to-b from-icon-weather-top via-icon-weather-mid to-icon-weather-base"}`}
    >
      <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto px-4">
        <div className="pt-6 pb-6 text-center">
          <p className="text-[30px]">{city.name}</p>
          <p data-testid="weather-now" className="font-display text-[96px] font-thin leading-none">
            {arabicDigits(view.now)}°
          </p>
          <p className="text-[18px]">{view.label}</p>
          <p className="text-[16px]">
            العظمى: {arabicDigits(view.high)}° الصغرى: {arabicDigits(view.low)}°
          </p>
        </div>
        <section className="mb-3 rounded-[16px] bg-hardware/20 p-3 backdrop-blur-md">
          <p className="border-b border-icon-paper/20 pb-2 text-[13px]">{advice(view)}</p>
          <div className="no-scrollbar flex gap-5 overflow-x-auto pt-3">
            {view.hours.map((h, i) => {
              const Icon = ICON[h.kind];
              return (
                <div key={i} className="flex shrink-0 flex-col items-center gap-2 text-[13px]">
                  <span>{h.label}</span>
                  <Icon className="h-5 w-5" />
                  <span className="font-semibold">{arabicDigits(h.temp)}°</span>
                </div>
              );
            })}
          </div>
        </section>
        <section className="mb-3 rounded-[16px] bg-hardware/20 p-3 backdrop-blur-md">
          <p className="border-b border-icon-paper/20 pb-2 text-[12px] opacity-80">توقعات ٧ أيام</p>
          {view.days.map(({ kind, lo, hi, label }, i) => {
            const Icon = ICON[kind];
            return (
              <div
                key={i}
                data-testid="weather-day"
                className="flex items-center gap-3 border-b border-icon-paper/10 py-2.5 text-[16px] last:border-b-0"
              >
                <span className="w-20">{label}</span>
                <Icon className="h-5 w-5" />
                <span className="w-8 text-left opacity-70">{arabicDigits(lo)}°</span>
                <span className="relative h-1 flex-1 rounded-full bg-hardware/25">
                  <span
                    className="absolute inset-y-0 rounded-full bg-gradient-to-l from-ios-amber to-serb-cyan"
                    style={{
                      right: `${((lo - weekMin) / weekSpan) * 100}%`,
                      left: `${100 - ((hi - weekMin) / weekSpan) * 100}%`,
                    }}
                  />
                </span>
                <span className="w-8">{arabicDigits(hi)}°</span>
              </div>
            );
          })}
        </section>
        <div className="mb-3 grid grid-cols-2 gap-3">
          {[
            ["الرطوبة", `${arabicDigits(view.humidity)}٪`],
            ["الرياح", `${arabicDigits(view.wind)} كم/س`],
            ["الأشعة فوق البنفسجية", arabicDigits(view.uv)],
            ["الإحساس", `${arabicDigits(view.feels)}°`],
          ].map(([k, v]) => (
            <div key={k} className="rounded-[16px] bg-hardware/20 p-3 backdrop-blur-md">
              <p className="text-[12px] opacity-75">{k}</p>
              <p className="mt-1 text-[24px] font-semibold">{v}</p>
            </div>
          ))}
        </div>
        <p className="flex items-center justify-center gap-1 pb-4 text-[11px] opacity-80">
          <Info className="h-3.5 w-3.5" />
          {view.live
            ? `بيانات حيّة من Open-Meteo · آخر قراءة ${view.updated}`
            : weather.status === "loading"
              ? "جارٍ جلب الطقس الحالي…"
              : "ما قدرنا نوصل لخدمة الطقس — بيانات تقريبية"}
        </p>
      </div>
      <div className="flex shrink-0 items-center justify-between border-t border-icon-paper/20 px-5 py-2">
        <TodayIcon className="h-5 w-5 opacity-80" />
        <div className="flex gap-1.5">
          {WEATHER_CITIES.map((c) => (
            <Tap
              key={c.id}
              aria-label={c.name}
              onClick={() => setCityId(c.id)}
              className={`h-2 w-2 rounded-full ${c.id === city.id ? "bg-icon-paper" : "bg-icon-paper/40"}`}
            />
          ))}
        </div>
        <Tap aria-label="قائمة المدن" onClick={() => setList(true)}>
          <List className="h-6 w-6" />
        </Tap>
      </div>
    </div>
  );
}
