import {
  BatteryLow,
  Calculator,
  Camera,
  CloudSun,
  Compass,
  Mail,
  Map,
  MessageCircle,
  Music2,
  Phone,
  Settings,
} from "lucide-react";
import type { RiyadhClockDisplay } from "@/lib/riyadhClock";

export const DECORATIVE_APPS = [
  { id: "settings", label: "الإعدادات" },
  { id: "clock", label: "الساعة" },
  { id: "calendar", label: "التقويم" },
  { id: "weather", label: "الطقس" },
  { id: "maps", label: "الخرائط" },
  { id: "calculator", label: "الحاسبة" },
  { id: "camera", label: "الكاميرا" },
  { id: "mail", label: "البريد" },
  { id: "store", label: "App Store" },
] as const;
export const DECORATIVE_DOCK = [
  { id: "phone", label: "الهاتف" },
  { id: "safari", label: "Safari" },
  { id: "messages", label: "الرسائل" },
  { id: "music", label: "الموسيقى" },
] as const;

export function SystemAppIcon({
  id,
  clock,
  small = false,
}: {
  id: string;
  clock?: RiyadhClockDisplay;
  small?: boolean;
}) {
  const Glyph = (
    {
      settings: Settings,
      weather: CloudSun,
      maps: Map,
      calculator: Calculator,
      camera: Camera,
      mail: Mail,
      phone: Phone,
      safari: Compass,
      messages: MessageCircle,
      music: Music2,
      battery: BatteryLow,
    } as Record<string, typeof Phone>
  )[id];
  return (
    <div
      aria-hidden="true"
      className={`system-app-icon system-icon-${id} ${small ? "system-icon-small" : ""}`}
    >
      {id === "calendar" ? (
        <>
          <span className="calendar-weekday" dir="auto">
            {clock?.weekday}
          </span>
          <span className="calendar-day">{clock?.day}</span>
        </>
      ) : id === "clock" ? (
        <svg viewBox="0 0 60 60" className="h-full w-full">
          <circle cx="30" cy="30" r="26" fill="var(--icon-paper)" />
          {Array.from({ length: 12 }, (_, i) => (
            <line
              key={i}
              x1="30"
              y1="6"
              x2="30"
              y2="10"
              stroke="var(--icon-ink)"
              strokeWidth="1.5"
              transform={`rotate(${i * 30} 30 30)`}
            />
          ))}
          <line
            x1="30"
            y1="32"
            x2="30"
            y2="17"
            stroke="var(--icon-ink)"
            strokeWidth="3"
            strokeLinecap="round"
            transform={`rotate(${(clock?.hour ?? 0) * 30 + (clock?.minute ?? 0) / 2} 30 30)`}
          />
          <line
            x1="30"
            y1="33"
            x2="30"
            y2="10"
            stroke="var(--icon-ink)"
            strokeWidth="2"
            strokeLinecap="round"
            transform={`rotate(${(clock?.minute ?? 0) * 6} 30 30)`}
          />
          <line
            x1="30"
            y1="36"
            x2="30"
            y2="8"
            stroke="var(--icon-orange)"
            strokeWidth="1"
            transform={`rotate(${(clock?.second ?? 0) * 6} 30 30)`}
          />
          <circle cx="30" cy="30" r="2" fill="var(--icon-ink)" />
        </svg>
      ) : id === "store" ? (
        <svg viewBox="0 0 60 60" className="h-[78%] w-[78%]">
          <path
            d="M22 12l25 39M35 12L10 51M12 39h28"
            fill="none"
            stroke="var(--icon-paper)"
            strokeWidth="5"
            strokeLinecap="round"
          />
        </svg>
      ) : Glyph ? (
        <Glyph className="h-[58%] w-[58%]" strokeWidth={1.7} />
      ) : null}
    </div>
  );
}
