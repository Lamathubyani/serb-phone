import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Moon, Plane, Volume1, Volume2, VolumeX } from "lucide-react";
import { usePhoneSettings } from "@/lib/phoneSettings";
import { isUnlockSwipe } from "@/lib/phoneGestures";
import { readStageInsets, useStageInsets } from "@/lib/stageInsets";
import { player, setMediaVolume } from "@/components/apps/system/MusicApp";
import { haptic } from "@/lib/phoneSettings";

const SCREEN_WIDTH = 393;
const SCREEN_HEIGHT = 852;
const FRAME_PADDING = 10;
const PHONE_WIDTH = SCREEN_WIDTH + FRAME_PADDING * 2;
const PHONE_HEIGHT = SCREEN_HEIGHT + FRAME_PADDING * 2;
/** Under the framed phone on larger screens: the lock / switcher / note buttons row. */
const CONTROL_ROW_SPACE = 40;
const CONTROL_ROW_BREAKPOINT_PX = 600;
/** Measure before the first paint in the browser so the frame never flashes at the wrong size. */
const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

interface IphoneFrameProps {
  lockBackground?: ReactNode;
  timeStr: string;
  isLocked: boolean;
  hasOpenApp: boolean;
  onSwipeHome: () => void;
  onOpenSwitcher: () => void;
  onToggleLock: () => void;
  onTapIsland: () => void;
  /** Screen switched off with the side button; any tap or the button wakes it. */
  screenOff?: boolean;
  onWake?: () => void;
  children: ReactNode;
}

export function IphoneFrame({
  timeStr,
  isLocked,
  hasOpenApp,
  onSwipeHome,
  onOpenSwitcher,
  onToggleLock,
  onTapIsland,
  children,
  lockBackground,
  screenOff = false,
  onWake,
}: IphoneFrameProps) {
  const [dragOffsetY, setDragOffsetY] = useState(0);
  const [scale, setScale] = useState(1);
  const [volumeHud, setVolumeHud] = useState<number | null>(null);
  const volumeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const startYRef = useRef<number | null>(null);
  const settings = usePhoneSettings();
  const lastTapRef = useRef<number>(0);

  // Re-fit whenever the usable stage changes: browser bars, rotation, or a banner/toolbar
  // pinned over the page appearing or going away.
  const stage = useStageInsets();
  useIsomorphicLayoutEffect(() => {
    const { width, height } = stage ?? readStageInsets();
    // The stage's padding already holds the bars pinned over the page and the device notch.
    const stageElement = document.querySelector<HTMLElement>("[data-phone-stage]");
    const pad = stageElement ? getComputedStyle(stageElement) : null;
    const px = (value: string | undefined) => Number.parseFloat(value ?? "") || 0;
    const controls = window.innerWidth >= CONTROL_ROW_BREAKPOINT_PX ? CONTROL_ROW_SPACE : 0;
    // Scale the whole device uniformly so its proportions never change, only its size.
    const availableHeight = Math.max(
      120,
      (height || window.innerHeight) - px(pad?.paddingTop) - px(pad?.paddingBottom) - controls,
    );
    const availableWidth = Math.max(
      120,
      (width || window.innerWidth) - px(pad?.paddingLeft) - px(pad?.paddingRight) - 8,
    );
    const nextScale = Math.min(1, availableHeight / PHONE_HEIGHT, availableWidth / PHONE_WIDTH);
    setScale(Math.floor(nextScale * 1000) / 1000);
  }, [stage]);
  useEffect(() => () => clearTimeout(volumeTimer.current), []);

  // Side volume buttons: step the media volume like iOS (16 steps) and show the volume pill.
  const stepVolume = (direction: 1 | -1) => {
    haptic(6);
    const next = setMediaVolume(player.get().volume + direction / 16);
    setVolumeHud(next);
    clearTimeout(volumeTimer.current);
    volumeTimer.current = setTimeout(() => setVolumeHud(null), 1400);
  };

  const handleHomeBarDown = (event: React.PointerEvent<HTMLDivElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    startYRef.current = event.clientY;
  };

  const handleHomeBarMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (startYRef.current === null) return;
    const distance = startYRef.current - event.clientY;
    if (distance > 0) setDragOffsetY(Math.min(isLocked ? window.innerHeight : 95, distance));
  };

  const handleHomeBarUp = (event: React.PointerEvent<HTMLDivElement>) => {
    if (startYRef.current === null) return;
    const distance = startYRef.current - event.clientY;
    startYRef.current = null;
    if (isLocked) {
      const height = event.currentTarget.parentElement?.clientHeight ?? SCREEN_HEIGHT;
      if (isUnlockSwipe(distance, height)) {
        setDragOffsetY(height);
        setTimeout(() => {
          onSwipeHome();
          setDragOffsetY(0);
        }, 350);
      } else {
        setDragOffsetY(0);
        if (Math.abs(distance) < 5) onSwipeHome();
      }
      return;
    }
    setDragOffsetY(0);

    if (distance > 32) {
      onSwipeHome();
      return;
    }

    const now = Date.now();
    if (now - lastTapRef.current < 320 && !isLocked) {
      onOpenSwitcher();
      lastTapRef.current = 0;
    } else {
      lastTapRef.current = now;
      onSwipeHome();
    }
  };

  const appTransform =
    isLocked && dragOffsetY > 0
      ? { transform: `translateY(${-dragOffsetY}px)` }
      : dragOffsetY > 0 && hasOpenApp
        ? {
            transform: `translateY(${-dragOffsetY * 0.45}px) scale(${1 - dragOffsetY * 0.0014})`,
            borderRadius: `${Math.min(40, dragOffsetY * 0.4)}px`,
          }
        : undefined;
  const screenMotion = {
    ...appTransform,
    transition:
      startYRef.current === null && (isLocked || hasOpenApp)
        ? "transform 350ms cubic-bezier(0.32,0.72,0,1), border-radius 350ms"
        : "none",
  };

  const homeIndicator = (
    <div
      onPointerDown={handleHomeBarDown}
      onPointerMove={handleHomeBarMove}
      onPointerUp={handleHomeBarUp}
      onPointerCancel={() => {
        startYRef.current = null;
        setDragOffsetY(0);
      }}
      role="button"
      tabIndex={0}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") onSwipeHome();
      }}
      aria-label="اسحب للأعلى للعودة للشاشة الرئيسية"
      title="اسحب للأعلى للخروج · اضغط مرتين لمبدل التطبيقات"
      className="absolute inset-x-0 bottom-0 z-50 flex cursor-grab touch-none items-end justify-center pt-2 active:cursor-grabbing"
      style={{
        paddingBottom: "max(8px, var(--device-safe-bottom))",
        paddingLeft: "var(--phone-left-inset)",
        paddingRight: "var(--phone-right-inset)",
      }}
    >
      <div className="h-[5px] w-[134px] rounded-full bg-foreground/85 shadow-sm transition-all hover:bg-foreground" />
    </div>
  );

  const dimmer =
    settings.brightness < 100 ? (
      <div
        aria-hidden="true"
        data-testid="brightness-dimmer"
        className="pointer-events-none absolute inset-0 z-[45] bg-hardware"
        style={{ opacity: (100 - settings.brightness) / 100 }}
      />
    ) : null;
  const systemChrome = (
    <>
      {dimmer}
      <div
        dir="ltr"
        data-testid="phone-status-bar"
        className="phone-status-bar pointer-events-none absolute inset-x-0 top-0 z-40 flex items-center justify-between text-icon-paper"
      >
        <div className="flex items-center gap-[5px]">
          <svg
            data-battery-percent="19"
            aria-label="البطارية ١٩٪"
            viewBox="0 0 27 13"
            className="h-[13px] w-[27px]"
            fill="none"
          >
            <rect
              x="0.5"
              y="0.5"
              width="23"
              height="12"
              rx="3.8"
              stroke="currentColor"
              strokeOpacity="0.4"
            />
            <rect
              x="2"
              y="2"
              width="4.2"
              height="9"
              rx="2"
              fill="currentColor"
              className={settings.lowPower ? "text-ios-amber" : "text-ios-red"}
              data-low-power={settings.lowPower || undefined}
            />
            <path
              d="M25 4.4v4.2c.8-.3 1.4-1.2 1.4-2.1S25.8 4.7 25 4.4Z"
              fill="currentColor"
              fillOpacity="0.45"
            />
          </svg>
          {settings.wifi && !settings.airplane && (
            <svg
              data-testid="status-wifi"
              aria-label="Wi‑Fi"
              viewBox="0 0 16 12"
              className="h-3 w-4"
              fill="currentColor"
            >
              <path d="M8 2.6c2.3 0 4.4.9 6 2.4l1.2-1.2A10.2 10.2 0 0 0 8 .9C5.2.9 2.7 2 .8 3.8L2 5C3.6 3.5 5.7 2.6 8 2.6Z" />
              <path d="M8 6c1.4 0 2.6.5 3.6 1.4l1.2-1.2A6.9 6.9 0 0 0 8 4.3c-1.9 0-3.6.7-4.8 1.9l1.2 1.2C5.4 6.5 6.6 6 8 6Z" />
              <path d="M8 9.3c.5 0 1 .2 1.3.5L8 11.2 6.7 9.8c.3-.3.8-.5 1.3-.5Z" />
            </svg>
          )}
          {settings.airplane ? (
            <Plane data-testid="status-airplane" className="h-3.5 w-3.5 fill-current" />
          ) : (
            <svg
              aria-label="الشبكة"
              viewBox="0 0 17 11"
              className="h-[11px] w-[17px]"
              fill="currentColor"
            >
              <rect x="0" y="7.5" width="3" height="3.5" rx="0.9" />
              <rect x="4.6" y="5.2" width="3" height="5.8" rx="0.9" />
              <rect x="9.2" y="2.7" width="3" height="8.3" rx="0.9" />
              <rect x="13.8" y="0" width="3" height="11" rx="0.9" fillOpacity="0.35" />
            </svg>
          )}
          {settings.dnd && <Moon data-testid="status-dnd" className="h-3 w-3 fill-current" />}
        </div>
        <span dir="auto" className="font-display text-[16px] font-semibold tabular-nums">
          {timeStr}
        </span>
      </div>
      <Button
        variant="ios"
        size="unstyled"
        type="button"
        onClick={onTapIsland}
        aria-label="Dynamic Island"
        className="phone-island absolute left-1/2 z-50 h-[36px] w-[126px] -translate-x-1/2 rounded-full bg-hardware"
      />
    </>
  );

  return (
    <div
      className="relative flex shrink-0 items-center justify-center"
      style={{ width: `${PHONE_WIDTH * scale}px`, height: `${PHONE_HEIGHT * scale}px` }}
      data-testid="iphone-frame"
      data-screen-width={SCREEN_WIDTH}
      data-screen-height={SCREEN_HEIGHT}
    >
      <div
        className="relative shrink-0 origin-center"
        style={{
          width: `${PHONE_WIDTH}px`,
          height: `${PHONE_HEIGHT}px`,
          transform: `scale(${scale})`,
        }}
      >
        {/* Action button, then volume up and volume down. The volume buttons get a wider,
            invisible hit area so they are easy to press, even on a small screen. */}
        <div className="absolute top-[132px] -left-[3px] h-[30px] w-[3px] rounded-l-sm hardware-button" />
        <button
          type="button"
          aria-label="رفع الصوت"
          title="رفع الصوت"
          data-testid="volume-up"
          onClick={() => stepVolume(1)}
          className="group absolute top-[186px] -left-[14px] flex h-[54px] w-[14px] items-center justify-start"
        >
          <span className="h-full w-[3px] rounded-l-sm hardware-button transition group-hover:brightness-125 group-active:translate-x-[1px]" />
        </button>
        <button
          type="button"
          aria-label="خفض الصوت"
          title="خفض الصوت"
          data-testid="volume-down"
          onClick={() => stepVolume(-1)}
          className="group absolute top-[252px] -left-[14px] flex h-[54px] w-[14px] items-center justify-start"
        >
          <span className="h-full w-[3px] rounded-l-sm hardware-button transition group-hover:brightness-125 group-active:translate-x-[1px]" />
        </button>

        {/* Power / lock button */}
        <Button
          variant="ios"
          size="unstyled"
          type="button"
          onClick={onToggleLock}
          title="زر القفل / التشغيل"
          aria-label="زر القفل والتشغيل"
          data-testid="power-button"
          className="group absolute top-[210px] -right-[14px] flex h-[82px] w-[14px] items-center justify-end rounded-none"
        >
          <span className="h-full w-[3.5px] rounded-r-sm hardware-button transition group-hover:brightness-125 group-active:translate-x-[-1px]" />
        </Button>

        {/* Symmetrical titanium chassis */}
        <div className="titanium-frame relative h-full w-full rounded-[60px] p-[10px]">
          <div className="pointer-events-none absolute top-[72px] left-0 h-[3px] w-[10px] bg-foreground/12" />
          <div className="pointer-events-none absolute top-[72px] right-0 h-[3px] w-[10px] bg-foreground/12" />
          <div className="pointer-events-none absolute bottom-[72px] left-0 h-[3px] w-[10px] bg-foreground/12" />
          <div className="pointer-events-none absolute bottom-[72px] right-0 h-[3px] w-[10px] bg-foreground/12" />

          {/* 393×852 OLED screen */}
          <div className="relative h-full w-full overflow-hidden rounded-[50px] bg-background ring-[3px] ring-hardware">
            <div className="pointer-events-none absolute top-[5px] left-1/2 z-50 h-[3px] w-[44px] -translate-x-1/2 rounded-full bg-ios-surface-elevated" />

            {systemChrome}

            {/* Active application */}
            {isLocked && <div className="absolute inset-0">{lockBackground}</div>}
            <div
              className="relative h-full w-full overflow-hidden transition-[transform,border-radius] duration-150"
              style={screenMotion}
            >
              {children}
            </div>

            {/* Home indicator gesture area */}
            {homeIndicator}

            {/* Volume pill on the side, like iOS. */}
            <div
              aria-hidden={volumeHud === null}
              role="status"
              aria-label={
                volumeHud === null ? undefined : `مستوى الصوت ${Math.round(volumeHud * 100)}٪`
              }
              data-testid="volume-hud"
              className={`pointer-events-none absolute top-[170px] left-3 z-[55] flex h-[150px] w-[42px] flex-col items-center justify-end overflow-hidden rounded-[16px] bg-hardware/55 backdrop-blur-xl transition-all duration-200 ${volumeHud === null ? "-translate-x-2 opacity-0" : "opacity-100"}`}
            >
              <span
                className="absolute inset-x-0 bottom-0 bg-icon-paper/90 transition-[height] duration-150"
                style={{ height: `${(volumeHud ?? 0) * 100}%` }}
              />
              <span className="relative mb-2 text-hardware mix-blend-normal">
                {(volumeHud ?? 0) === 0 ? (
                  <VolumeX className="h-4 w-4 text-icon-paper" />
                ) : (volumeHud ?? 0) < 0.5 ? (
                  <Volume1 className="h-4 w-4" />
                ) : (
                  <Volume2 className="h-4 w-4" />
                )}
              </span>
            </div>

            {/* Screen off: the side button turns it black; a tap or the button wakes it. */}
            <div
              data-testid="screen-off"
              aria-hidden={!screenOff}
              onClick={screenOff ? onWake : undefined}
              className={`absolute inset-0 z-[70] bg-hardware transition-opacity duration-300 ${screenOff ? "opacity-100" : "pointer-events-none opacity-0"}`}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
