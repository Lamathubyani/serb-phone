import { useRef, useState } from "react";
import { Camera, Flashlight, LockOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import sarabCube from "@/assets/sarab-cube.png.asset.json";
import { LOCK_SCREEN_NOTIFICATIONS } from "@/data/sarabData";
import type { PhoneLaunchTarget } from "@/types/iphone";
import { IosAppIcon } from "./IosAppIcon";
import { SarabWallpaper } from "./SarabWallpaper";

interface LockScreenProps {
  timeStr: string;
  onUnlock: (target?: PhoneLaunchTarget) => void;
}

export function LockScreen({ timeStr, onUnlock }: LockScreenProps) {
  const [flashlightOn, setFlashlightOn] = useState(false);
  const touchStart = useRef<number | null>(null);
  return (
    <div dir="rtl" className="phone-lock relative flex h-full w-full flex-col overflow-hidden px-4 pb-9 pt-[64px] text-foreground select-none"
      onTouchStart={(event) => { touchStart.current = event.touches[0]?.clientY ?? null; }}
      onTouchEnd={(event) => {
        const end = event.changedTouches[0]?.clientY;
        if (touchStart.current !== null && end !== undefined && touchStart.current - end > 45) onUnlock();
        touchStart.current = null;
      }}>
      <SarabWallpaper variant="lock" />
      <div className="relative z-10 flex flex-col items-center text-center">
        <LockOpen className="mb-2 h-4 w-4 text-foreground/75" strokeWidth={1.8} />
        <p className="text-[16px] font-medium text-foreground/85">السبت، ٥ ديسمبر · ٢٥ جمادى الآخرة</p>
        <time dir="ltr" className="font-display mt-2 text-[88px] font-semibold leading-[1.12] tabular-nums">{timeStr}</time>
        <div className="mt-2 flex items-center gap-2">
          <img src={sarabCube.url} alt="سرب" className="h-7 w-7 object-contain" />
          <h1 className="text-[18px] font-semibold">هذا جوال سعود</h1>
        </div>
        <p className="mt-2 text-[13px] leading-6 text-foreground/70">إذا لقيتوه، أنا غالبًا مع فريق سرب في طويق.</p>
      </div>
      <div className="no-scrollbar relative z-10 mt-4 min-h-0 flex-1 overflow-y-auto pb-3">
        <div className="flex flex-col gap-2">
          {LOCK_SCREEN_NOTIFICATIONS.map((notif) => (
            <Button variant="ios" size="unstyled" key={notif.id} onClick={() => onUnlock(notif.target)}
              className="lock-notification flex min-h-[70px] w-full items-center gap-3 rounded-[22px] px-3 py-2.5 text-right transition active:scale-[0.98]">
              <IosAppIcon appId={notif.appId} size="sm" />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="min-w-0 truncate text-[14px] font-semibold">{notif.title}</span>
                  <span className="shrink-0 text-[10px] text-foreground/50">{notif.timeLabel}</span>
                </div>
                <p className="mt-1 line-clamp-2 text-[12px] leading-[1.5] text-foreground/80">{notif.body}</p>
              </div>
            </Button>
          ))}
        </div>
      </div>
      <div className="relative z-10 mt-3 flex items-center justify-between px-5">
        <Button variant="ios" size="unstyled" onClick={() => setFlashlightOn((on) => !on)} aria-label="المصباح" aria-pressed={flashlightOn}
          title="المصباح" className={`lock-shortcut h-12 w-12 rounded-full ${flashlightOn ? "bg-foreground text-background" : "text-foreground"}`}>
          <Flashlight className="h-5 w-5" />
        </Button>
        <Button variant="ios" size="unstyled" onClick={() => onUnlock()} aria-label="فتح جوال سعود" className="px-2 py-3 text-[12px] text-foreground/65">اسحب لفوق للفتح</Button>
        <Button variant="ios" size="unstyled" onClick={() => onUnlock({ appId: "camera" })} aria-label="فتح الكاميرا" title="الكاميرا" className="lock-shortcut h-12 w-12 rounded-full text-foreground">
          <Camera className="h-5 w-5" />
        </Button>
      </div>
    </div>
  );
}
