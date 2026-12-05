import { Camera, Flashlight, LockOpen } from "lucide-react";
import { LOCK_SCREEN_NOTIFICATIONS } from "@/data/sarabData";
import type { BannerNotification, PhoneLaunchTarget } from "@/types/iphone";
import { IosAppIcon } from "./IosAppIcon";
import { SarabWallpaper } from "./SarabWallpaper";

interface LockScreenProps {
  timeStr: string;
  onUnlock: (target?: PhoneLaunchTarget) => void;
}

export function LockScreen({ timeStr, onUnlock }: LockScreenProps) {
  const handleNotifClick = (notif: BannerNotification) => {
    onUnlock(notif.target);
  };

  return (
    <div className="relative flex h-full w-full flex-col justify-between overflow-hidden px-5 pt-14 pb-6 text-white select-none">
      <SarabWallpaper variant="lock" />

      {/* Top iOS Date & Clock */}
      <div className="relative z-10 flex flex-col items-center text-center mt-2">
        <div className="flex items-center gap-1.5 text-[13px] font-medium text-white/85">
          <LockOpen className="h-3.5 w-3.5 text-white/75" />
          <span>السبت، ٥ ديسمبر</span>
        </div>
        <div className="font-display mt-0.5 text-[68px] font-semibold leading-none tracking-[-0.04em] text-white drop-shadow-[0_6px_22px_rgba(0,0,0,0.45)] tabular-nums">
          {timeStr}
        </div>
      </div>

      {/* Bottom Notifications Stack + Quick Actions */}
      <div className="relative z-10 flex flex-col gap-2.5">
        <div className="flex flex-col gap-2">
          {LOCK_SCREEN_NOTIFICATIONS.map((notif, idx) => (
            <button
              key={notif.id}
              type="button"
              onClick={() => handleNotifClick(notif)}
              className="ios-glass group flex w-full items-center gap-3 rounded-[22px] px-3.5 py-2.5 text-right transition-all duration-200 hover:bg-white/20 active:scale-[0.98]"
              style={{ animationDelay: `${idx * 90}ms` }}
            >
              <IosAppIcon appId={notif.appId} size="sm" />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-[13px] font-semibold text-white">
                    {notif.appLabel} — {notif.title}
                  </span>
                  <span className="shrink-0 text-[11px] text-white/60">{notif.timeLabel}</span>
                </div>
                <p className="mt-0.5 truncate text-[12px] leading-snug text-white/85">
                  {notif.body}
                </p>
              </div>
            </button>
          ))}
        </div>

        {/* Flashlight + Unlock CTA + Camera */}
        <div className="mt-3 flex items-center justify-between px-3">
          <button
            type="button"
            onClick={() => onUnlock()}
            aria-label="المصباح"
            className="ios-glass flex h-11 w-11 items-center justify-center rounded-full text-white/90 transition hover:bg-white/25 active:scale-95"
          >
            <Flashlight className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={() => onUnlock()}
            className="flex flex-col items-center gap-1 rounded-full px-5 py-2 text-[12px] font-medium text-white/90 transition hover:text-white active:scale-95"
          >
            <span className="animate-pulse">اسحب للأعلى أو اضغط لفتح جوال سعود</span>
          </button>

          <button
            type="button"
            onClick={() => onUnlock({ appId: "camera" })}
            aria-label="فتح الكاميرا"
            className="ios-glass flex h-11 w-11 items-center justify-center rounded-full text-white/90 transition hover:bg-white/25 active:scale-95"
          >
            <Camera className="h-5 w-5" />
          </button>
        </div>
      </div>
    </div>
  );
}