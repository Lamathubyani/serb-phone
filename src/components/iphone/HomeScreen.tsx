import { useRef, useState } from "react";
import { CalendarDays, Sparkles } from "lucide-react";
import sarabCube from "@/assets/sarab-cube.png.asset.json";
import { APP_META } from "@/data/sarabData";
import type { AppId, PhoneLaunchTarget } from "@/types/iphone";
import { IosAppIcon } from "./IosAppIcon";
import { SarabWallpaper } from "./SarabWallpaper";

interface HomeScreenProps {
  onOpenApp: (target: PhoneLaunchTarget) => void;
  visitedApps: AppId[];
  onOpenReveal: () => void;
}

const PAGE_ONE_APPS: AppId[] = [
  "discord",
  "whatsapp",
  "photos",
  "camera",
  "notes",
  "calendar",
  "reminders",
  "clock",
  "weather",
  "maps",
  "mail",
  "settings",
];

const PAGE_TWO_APPS: AppId[] = ["music", "files"];
const DOCK_APPS: AppId[] = ["discord", "whatsapp", "photos", "notes"];

export function HomeScreen({ onOpenApp, visitedApps, onOpenReveal }: HomeScreenProps) {
  const [page, setPage] = useState<0 | 1>(0);
  const dragStartX = useRef<number | null>(null);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    dragStartX.current = e.clientX;
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStartX.current === null) return;
    const dx = e.clientX - dragStartX.current;
    dragStartX.current = null;
    // In RTL, dragging left-to-right or right-to-left swaps pages smoothly
    if (dx > 50 && page === 0) setPage(1);
    else if (dx < -50 && page === 1) setPage(0);
  };

  return (
    <div
      className="relative flex h-full w-full flex-col justify-between overflow-hidden pt-14 pb-5 text-white select-none"
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
    >
      <SarabWallpaper variant="home" />

      {/* Home Screen Pages */}
      <div className="relative z-10 flex-1 overflow-hidden px-5 pt-2">
        {page === 0 ? (
          <div className="flex h-full flex-col justify-between">
            {/* Top iOS Widget — Saud's Next Event */}
            <button
              type="button"
              onClick={() => onOpenApp({ appId: "calendar" })}
              className="ios-glass flex w-full items-center justify-between gap-3 rounded-[24px] p-3.5 text-right transition hover:bg-white/20 active:scale-[0.98]"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-sarab-cyan">
                  <CalendarDays className="h-3.5 w-3.5" />
                  <span>القادم اليوم · جوال سعود</span>
                </div>
                <p className="mt-1 truncate text-[15px] font-semibold text-white">
                  اجتماع فريق سرب — تجهيز دفعة 8
                </p>
                <p className="mt-0.5 text-[11px] text-white/70">
                  8:00 م · أكاديمية طويق، الرياض
                </p>
              </div>
              <img
                src={sarabCube.url}
                alt="أيقونة سرب"
                className="h-12 w-12 shrink-0 object-contain drop-shadow-[0_6px_14px_rgba(0,0,0,0.45)]"
              />
            </button>

            {/* 4x3 App Grid */}
            <div className="my-auto grid grid-cols-4 gap-x-3 gap-y-4 pt-4">
              {PAGE_ONE_APPS.map((appId) => {
                const meta = APP_META[appId];
                return (
                  <button
                    key={appId}
                    type="button"
                    onClick={() => onOpenApp({ appId })}
                    className="group flex flex-col items-center gap-1.5 focus:outline-none"
                  >
                    <div className="transition-transform duration-150 group-hover:scale-105 group-active:scale-90">
                      <IosAppIcon appId={appId} badge={meta.badge} />
                    </div>
                    <span className="max-w-[70px] truncate text-[11px] font-medium text-white drop-shadow-[0_1px_4px_rgba(0,0,0,0.85)]">
                      {meta.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="flex h-full flex-col gap-6 pt-1">
            {/* Page 2 SARAB Discovery Widget */}
            <div className="ios-glass rounded-[24px] p-4 text-right">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-sarab-cyan">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>استكشاف حكاية سرب</span>
                </span>
                <span className="font-display rounded-full bg-white/15 px-2 py-0.5 text-[11px] font-semibold tabular-nums">
                  {visitedApps.length} / 14
                </span>
              </div>
              <p className="mt-2 text-[12.5px] leading-relaxed text-white/85">
                تصفح ديسكورد، واتساب، الصور، والملاحظات لتكتشف روح مجتمع سرب من داخل يوميات سعود وفريقه.
              </p>
              <button
                type="button"
                onClick={onOpenReveal}
                className="mt-3 w-full rounded-xl bg-white/15 py-2 text-[12px] font-semibold text-white transition hover:bg-white/25 active:scale-[0.98]"
              >
                اكتشف قصة SARAB | سرب ✨
              </button>
            </div>

            {/* Page 2 Apps */}
            <div className="grid grid-cols-4 gap-x-3 gap-y-4">
              {PAGE_TWO_APPS.map((appId) => {
                const meta = APP_META[appId];
                return (
                  <button
                    key={appId}
                    type="button"
                    onClick={() => onOpenApp({ appId })}
                    className="group flex flex-col items-center gap-1.5 focus:outline-none"
                  >
                    <div className="transition-transform duration-150 group-hover:scale-105 group-active:scale-90">
                      <IosAppIcon appId={appId} badge={meta.badge} />
                    </div>
                    <span className="max-w-[70px] truncate text-[11px] font-medium text-white drop-shadow-[0_1px_4px_rgba(0,0,0,0.85)]">
                      {meta.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Page Indicator Dots */}
      <div className="relative z-10 flex items-center justify-center gap-2 py-2.5">
        {([0, 1] as const).map((idx) => (
          <button
            key={idx}
            type="button"
            aria-label={idx === 0 ? "الصفحة الأولى" : "الصفحة الثانية"}
            onClick={() => setPage(idx)}
            className={`h-[7px] rounded-full transition-all ${
              page === idx ? "w-5 bg-white" : "w-[7px] bg-white/40 hover:bg-white/65"
            }`}
          />
        ))}
      </div>

      {/* iOS Frosted Glass Dock */}
      <div className="relative z-10 mx-4 mb-1">
        <div className="ios-glass-light grid grid-cols-4 place-items-center rounded-[28px] px-3 py-2.5">
          {DOCK_APPS.map((appId) => {
            const meta = APP_META[appId];
            return (
              <button
                key={appId}
                type="button"
                aria-label={meta.label}
                onClick={() => onOpenApp({ appId })}
                className="transition-transform duration-150 hover:scale-105 active:scale-90"
              >
                <IosAppIcon appId={appId} badge={meta.badge} />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}