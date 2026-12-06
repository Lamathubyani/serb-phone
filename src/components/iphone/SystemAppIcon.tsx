import type { RiyadhClockDisplay } from "@/lib/riyadhClock";
import { IconArtwork } from "./IconArtwork";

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
  return (
    <div
      aria-hidden="true"
      className={`system-app-icon system-icon-${id} ${small ? "system-icon-small" : ""}`}
    >
      <IconArtwork id={id} {...(clock ? { clock } : {})} />
    </div>
  );
}
