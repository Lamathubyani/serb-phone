import { useRef, useState } from "react";
import { Camera, Flashlight, LockOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LOCK_DATA } from "@/data/serbData";
import type { ParsedLockData, PhoneLaunchTarget } from "@/types/iphone";
import { IosAppIcon } from "./IosAppIcon";
import { SerbWallpaper } from "./SerbWallpaper";

interface LockScreenProps {
  timeStr: string;
  gregorianDate: string;
  hijriDate: string;
  onUnlock: (target?: PhoneLaunchTarget) => void;
  lockData?: ParsedLockData;
}

export function LockScreen({
  timeStr,
  gregorianDate,
  hijriDate,
  onUnlock,
  lockData = LOCK_DATA,
}: LockScreenProps) {
  const [flashlightOn, setFlashlightOn] = useState(false);
  const swipeStartY = useRef<number | null>(null);

  const beginSwipe = (y: number | undefined) => {
    swipeStartY.current = y ?? null;
  };

  const finishSwipe = (y: number | undefined) => {
    if (swipeStartY.current !== null && y !== undefined && swipeStartY.current - y > 45) {
      onUnlock();
    }
    swipeStartY.current = null;
  };

  return (
    <div
      dir="rtl"
      className="phone-lock relative flex h-full w-full flex-col overflow-hidden text-foreground select-none"
      style={{
        paddingTop: "calc(var(--phone-top-inset) + 12px)",
        paddingBottom: "calc(var(--phone-bottom-inset) + 12px)",
        paddingLeft: "calc(var(--phone-left-inset) + 16px)",
        paddingRight: "calc(var(--phone-right-inset) + 16px)",
      }}
      onTouchStart={(event) => beginSwipe(event.touches[0]?.clientY)}
      onTouchEnd={(event) => finishSwipe(event.changedTouches[0]?.clientY)}
      onPointerDown={(event) => {
        if (event.pointerType !== "touch") beginSwipe(event.clientY);
      }}
      onPointerUp={(event) => {
        if (event.pointerType !== "touch") finishSwipe(event.clientY);
      }}
    >
      <SerbWallpaper variant="lock" wallpaperText={lockData.wallpaperText} />
      <div className="relative z-10 flex flex-col items-center text-center">
        <LockOpen className="mb-2 h-4 w-4 text-foreground/75" strokeWidth={1.8} />
        {gregorianDate && (
          <p dir="auto" data-testid="lock-gregorian-date" className="text-[15px] font-medium text-foreground/90">
            {gregorianDate}
          </p>
        )}
        {hijriDate && (
          <p dir="auto" data-testid="lock-hijri-date" className="mt-0.5 text-[12.5px] font-normal text-foreground/70">
            {hijriDate}
          </p>
        )}
        {timeStr && (
          <time dir="auto" data-testid="lock-clock" className="font-display mt-1.5 text-[82px] font-semibold leading-[1.08] tabular-nums">
            {timeStr}
          </time>
        )}
        {lockData.title.length > 0 && (
          <h1 dir="auto" data-testid="lock-title" className="mt-2 whitespace-pre-wrap text-[22px] font-semibold leading-snug">
            {lockData.title}
          </h1>
        )}
        {lockData.sublineText.length > 0 && (
          <p dir="auto" data-testid="lock-subline" className="mt-1.5 whitespace-pre-wrap text-[13.5px] leading-6 text-foreground/75">
            {lockData.sublineText}
          </p>
        )}
      </div>
      <div className="no-scrollbar relative z-10 mt-4 min-h-0 flex-1 overflow-y-auto pb-3">
        <div className="flex flex-col gap-2">
          {lockData.notifications.map((notif, index) => (
            <Button
              variant="ios"
              size="unstyled"
              key={`${notif.chat}-${index}`}
              data-testid={`lock-notification-${index}`}
              onClick={() =>
                onUnlock(
                  notif.chat.length > 0
                    ? { appId: "whatsapp", whatsappChatId: notif.chat }
                    : { appId: "whatsapp" }
                )
              }
              className="lock-notification flex min-h-[68px] w-full items-center gap-3 rounded-[22px] px-3 py-2.5 text-right transition active:scale-[0.98]"
            >
              <IosAppIcon appId="whatsapp" size="sm" />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  {notif.from.length > 0 && (
                    <span dir="auto" className="min-w-0 whitespace-pre-wrap truncate text-[14px] font-semibold">
                      {notif.from}
                    </span>
                  )}
                  {notif.t.length > 0 && (
                    <span dir="auto" className="shrink-0 whitespace-pre-wrap text-[10.5px] text-foreground/55">
                      {notif.t}
                    </span>
                  )}
                </div>
                {notif.text.length > 0 && (
                  <p dir="auto" className="mt-1 line-clamp-3 whitespace-pre-wrap text-[12px] leading-[1.5] text-foreground/85">
                    {notif.text}
                  </p>
                )}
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
        <Button variant="ios" size="unstyled" onClick={() => onUnlock()} aria-label="فتح الشاشة" className="px-2 py-3 text-[12px] text-foreground/65">اسحب لفوق للفتح</Button>
        <Button variant="ios" size="unstyled" type="button" aria-label="الكاميرا" title="الكاميرا" className="lock-shortcut h-12 w-12 rounded-full text-foreground">
          <Camera className="h-5 w-5" />
        </Button>
      </div>
    </div>
  );
}
