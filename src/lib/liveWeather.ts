import { useEffect, useState } from "react";
import type { WeatherCity } from "@/data/phoneContent";

/**
 * Live weather from Open-Meteo (free, no key, called from the visitor's browser).
 * Times come back in Riyadh time. If the request fails the Weather app falls back to its
 * local sample data and says so.
 */
export type WeatherKind =
  "sun" | "moon" | "partly" | "cloud" | "fog" | "drizzle" | "rain" | "snow" | "storm" | "wind";

export interface LiveHour {
  hour: number;
  temp: number;
  kind: WeatherKind;
}
export interface LiveDay {
  date: string;
  min: number;
  max: number;
  kind: WeatherKind;
}
export interface LiveWeather {
  fetchedAt: number;
  observedAt: string;
  temp: number;
  feelsLike: number;
  humidity: number;
  wind: number;
  uv: number;
  kind: WeatherKind;
  label: string;
  hours: LiveHour[];
  days: LiveDay[];
}

const CACHE_MS = 10 * 60 * 1000;
const TIMEOUT_MS = 8000;
const cache = new Map<string, LiveWeather>();

/** WMO weather code → icon kind and Arabic label (day/night aware for clear skies). */
export function describeCode(
  code: number,
  isDay = true,
  wind = 0,
): { kind: WeatherKind; label: string } {
  const clear = isDay ? "sun" : "moon";
  let result: { kind: WeatherKind; label: string };
  if (code === 0) result = { kind: clear, label: "صافٍ" };
  else if (code === 1) result = { kind: clear, label: "صافٍ غالبًا" };
  else if (code === 2) result = { kind: "partly", label: "غائم جزئيًا" };
  else if (code === 3) result = { kind: "cloud", label: "غائم" };
  else if (code === 45 || code === 48) result = { kind: "fog", label: "ضباب" };
  else if (code >= 51 && code <= 57) result = { kind: "drizzle", label: "رذاذ" };
  else if (code === 61 || code === 66) result = { kind: "rain", label: "أمطار خفيفة" };
  else if (code === 63) result = { kind: "rain", label: "أمطار" };
  else if (code === 65 || code === 67) result = { kind: "rain", label: "أمطار غزيرة" };
  else if (code >= 71 && code <= 77) result = { kind: "snow", label: "ثلوج" };
  else if (code >= 80 && code <= 82) result = { kind: "rain", label: "زخات مطر" };
  else if (code === 85 || code === 86) result = { kind: "snow", label: "زخات ثلج" };
  else if (code >= 95) result = { kind: "storm", label: "عواصف رعدية" };
  else result = { kind: "cloud", label: "غائم" };
  // Strong wind on an otherwise dry sky is what people notice first.
  if (wind >= 30 && ["sun", "moon", "partly", "cloud"].includes(result.kind))
    return { kind: "wind", label: "رياح نشطة" };
  return result;
}

interface ApiResponse {
  current: {
    time: string;
    temperature_2m: number;
    relative_humidity_2m: number;
    apparent_temperature: number;
    is_day: number;
    weather_code: number;
    wind_speed_10m: number;
    uv_index: number;
  };
  hourly: { time: string[]; temperature_2m: number[]; weather_code: number[]; is_day: number[] };
  daily: {
    time: string[];
    weather_code: number[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
  };
}

export function parseWeather(data: ApiResponse, now = Date.now()): LiveWeather {
  const c = data.current;
  const { kind, label } = describeCode(c.weather_code, c.is_day === 1, c.wind_speed_10m);
  // Next 12 hours, starting with the hour the current reading falls in.
  const currentHour = `${c.time.slice(0, 13)}:00`;
  const start = Math.max(0, data.hourly.time.indexOf(currentHour));
  const hours = data.hourly.time.slice(start, start + 12).map((time, i) => ({
    hour: Number(time.slice(11, 13)),
    temp: Math.round(data.hourly.temperature_2m[start + i] ?? c.temperature_2m),
    kind: describeCode(
      data.hourly.weather_code[start + i] ?? 3,
      data.hourly.is_day[start + i] === 1,
    ).kind,
  }));
  const days = data.daily.time.map((date, i) => ({
    date,
    min: Math.round(data.daily.temperature_2m_min[i] ?? 0),
    max: Math.round(data.daily.temperature_2m_max[i] ?? 0),
    kind: describeCode(data.daily.weather_code[i] ?? 3).kind,
  }));
  return {
    fetchedAt: now,
    observedAt: c.time,
    temp: Math.round(c.temperature_2m),
    feelsLike: Math.round(c.apparent_temperature),
    humidity: Math.round(c.relative_humidity_2m),
    wind: Math.round(c.wind_speed_10m),
    uv: Math.round(c.uv_index),
    kind,
    label,
    hours,
    days,
  };
}

export async function fetchWeather(city: WeatherCity): Promise<LiveWeather> {
  const cached = cache.get(city.id);
  if (cached && Date.now() - cached.fetchedAt < CACHE_MS) return cached;
  const params = new URLSearchParams({
    latitude: String(city.lat),
    longitude: String(city.lon),
    current:
      "temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m,uv_index",
    hourly: "temperature_2m,weather_code,is_day",
    daily: "weather_code,temperature_2m_max,temperature_2m_min",
    timezone: "Asia/Riyadh",
    forecast_days: "7",
  });
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`, {
      signal: controller.signal,
    });
    if (!response.ok) throw new Error(`weather ${response.status}`);
    const weather = parseWeather((await response.json()) as ApiResponse);
    cache.set(city.id, weather);
    return weather;
  } finally {
    clearTimeout(timer);
  }
}

export type WeatherState =
  | { status: "loading"; data: LiveWeather | null }
  | { status: "live"; data: LiveWeather }
  | { status: "offline"; data: null };

/** Live weather for one city; refreshes every 10 minutes while the app is open. */
export function useLiveWeather(city: WeatherCity): WeatherState {
  const [state, setState] = useState<WeatherState>(() => {
    const cached = cache.get(city.id);
    return cached ? { status: "live", data: cached } : { status: "loading", data: null };
  });
  useEffect(() => {
    // Tests run without the network; they keep the local sample data.
    if (import.meta.env.MODE === "test" || typeof fetch === "undefined") {
      setState({ status: "offline", data: null });
      return;
    }
    let alive = true;
    const load = () => {
      setState((prev) => ({
        status: "loading",
        data: prev.data && cache.has(city.id) ? prev.data : (cache.get(city.id) ?? null),
      }));
      fetchWeather(city)
        .then((data) => alive && setState({ status: "live", data }))
        .catch(() => alive && setState({ status: "offline", data: null }));
    };
    load();
    const refresh = setInterval(load, CACHE_MS);
    return () => {
      alive = false;
      clearInterval(refresh);
    };
  }, [city]);
  return state;
}
