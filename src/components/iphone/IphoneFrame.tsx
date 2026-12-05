import { useEffect, useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { BatteryFull, Signal, Wifi } from "lucide-react";

const SCREEN_WIDTH = 393;
const SCREEN_HEIGHT = 852;
const FRAME_PADDING = 10;
const PHONE_WIDTH = SCREEN_WIDTH + FRAME_PADDING * 2;
const PHONE_HEIGHT = SCREEN_HEIGHT + FRAME_PADDING * 2;
const MOBILE_BREAKPOINT_PX = 600;

interface IphoneFrameProps {
  timeStr: string;
  isLocked: boolean;
  hasOpenApp: boolean;
  onSwipeHome: () => void;
  onOpenSwitcher: () => void;
  onToggleLock: () => void;
  onTapIsland: () => void;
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
}: IphoneFrameProps) {
  const [dragOffsetY, setDragOffsetY] = useState(0);
  const [scale, setScale] = useState(1);
  const [isMobileFullscreen, setIsMobileFullscreen] = useState(false);
  const startYRef = useRef<number | null>(null);
  const lastTapRef = useRef<number>(0);

  useEffect(() => {
    const updateViewport = () => {
      const mobile = window.innerWidth < MOBILE_BREAKPOINT_PX;
      setIsMobileFullscreen(mobile);
      if (mobile) {
        setScale(1);
        return;
      }
      const availableHeight = Math.max(120, window.innerHeight - 72);
      const availableWidth = Math.max(120, window.innerWidth - 32);
      const nextScale = Math.min(
        1,
        availableHeight / PHONE_HEIGHT,
        availableWidth / PHONE_WIDTH
      );
      setScale(Number(nextScale.toFixed(3)));
    };

    updateViewport();
    window.addEventListener("resize", updateViewport);
    return () => window.removeEventListener("resize", updateViewport);
  }, []);

  const handleHomeBarDown = (event: React.PointerEvent<HTMLDivElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    startYRef.current = event.clientY;
  };

  const handleHomeBarMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (startYRef.current === null) return;
    const distance = startYRef.current - event.clientY;
    if (distance > 0) setDragOffsetY(Math.min(95, distance));
  };

  const handleHomeBarUp = (event: React.PointerEvent<HTMLDivElement>) => {
    if (startYRef.current === null) return;
    const distance = startYRef.current - event.clientY;
    startYRef.current = null;
    setDragOffsetY(0);

    if (distance > 80 && hasOpenApp) {
      onOpenSwitcher();
      return;
    }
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
    dragOffsetY > 0 && hasOpenApp
      ? {
          transform: `translateY(${-dragOffsetY * 0.45}px) scale(${1 - dragOffsetY * 0.0014})`,
          borderRadius: `${Math.min(40, dragOffsetY * 0.4)}px`,
        }
      : undefined;

  const homeIndicator = (
    <div
      onPointerDown={handleHomeBarDown}
      onPointerMove={handleHomeBarMove}
      onPointerUp={handleHomeBarUp}
      role="button"
      tabIndex={0}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") onSwipeHome();
      }}
      aria-label="اسحب للأعلى للعودة للشاشة الرئيسية"
      title="اسحب للأعلى للخروج · اضغط مرتين لمبدل التطبيقات"
      className="absolute inset-x-0 bottom-0 z-50 flex cursor-grab touch-none items-end justify-center pt-2 active:cursor-grabbing"
      style={{
        paddingBottom: "max(8px, env(safe-area-inset-bottom, 0px))",
        paddingLeft: "env(safe-area-inset-left, 0px)",
        paddingRight: "env(safe-area-inset-right, 0px)",
      }}
    >
      <div className="h-[5px] w-[134px] rounded-full bg-foreground/85 shadow-sm transition-all hover:bg-foreground" />
    </div>
  );

  if (isMobileFullscreen) {
    return (
      <div
        className="relative h-dvh w-full overflow-hidden bg-background"
        data-testid="iphone-fullscreen"
      >
        <div
          className="relative h-full w-full overflow-hidden transition-[transform,border-radius] duration-150"
          style={appTransform}
        >
          {children}
        </div>
        {homeIndicator}
      </div>
    );
  }

  return (
    <div
      className="relative flex shrink-0 items-center justify-center max-[599px]:!h-dvh max-[599px]:!w-full"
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
        {/* Action and volume buttons */}
        <div className="absolute top-[132px] -left-[3px] h-[30px] w-[3px] rounded-l-sm hardware-button" />
        <div className="absolute top-[186px] -left-[3px] h-[54px] w-[3px] rounded-l-sm hardware-button" />
        <div className="absolute top-[252px] -left-[3px] h-[54px] w-[3px] rounded-l-sm hardware-button" />

        {/* Power / lock button */}
        <Button variant="ios" size="unstyled"
          type="button"
          onClick={onToggleLock}
          title="زر القفل / التشغيل"
          aria-label="زر القفل والتشغيل"
          className="absolute top-[210px] -right-[3.5px] h-[82px] w-[3.5px] rounded-r-sm hardware-button transition hover:brightness-125 active:translate-x-[-1px]"
        />

        {/* Symmetrical titanium chassis */}
        <div className="titanium-frame relative h-full w-full rounded-[60px] p-[10px]">
          <div className="pointer-events-none absolute top-[72px] left-0 h-[3px] w-[10px] bg-foreground/12" />
          <div className="pointer-events-none absolute top-[72px] right-0 h-[3px] w-[10px] bg-foreground/12" />
          <div className="pointer-events-none absolute bottom-[72px] left-0 h-[3px] w-[10px] bg-foreground/12" />
          <div className="pointer-events-none absolute bottom-[72px] right-0 h-[3px] w-[10px] bg-foreground/12" />

          {/* 393×852 OLED screen */}
          <div className="relative h-full w-full overflow-hidden rounded-[50px] bg-background ring-[3px] ring-hardware">
            <div className="pointer-events-none absolute top-[5px] left-1/2 z-50 h-[3px] w-[44px] -translate-x-1/2 rounded-full bg-ios-surface-elevated" />

            {/* Status bar */}
            <div
              className="pointer-events-none absolute inset-x-0 top-0 z-40 flex h-[52px] items-center justify-between px-7 pt-2.5 text-[14px] font-semibold text-foreground"
              style={{
                paddingTop: "max(10px, env(safe-area-inset-top, 0px))",
                paddingLeft: "max(28px, env(safe-area-inset-left, 0px))",
                paddingRight: "max(28px, env(safe-area-inset-right, 0px))",
              }}
            >
              <div className="flex items-center gap-1.5">
                <BatteryFull className="h-4.5 w-4.5" />
                <Wifi className="h-3.5 w-3.5" />
                <Signal className="h-3.5 w-3.5" />
              </div>
              <span dir="auto" className="font-display tabular-nums">{isLocked ? "" : timeStr}</span>
            </div>

            {/* Dynamic Island */}
            <Button variant="ios" size="unstyled"
              type="button"
              onClick={onTapIsland}
              aria-label="Dynamic Island"
              className="absolute top-[11px] left-1/2 z-50 flex h-[36px] w-[126px] -translate-x-1/2 items-center justify-between rounded-full bg-hardware px-3 shadow-lg ring-1 ring-foreground/10 transition-all duration-300"
            >
              <span className="h-2.5 w-2.5 rounded-full bg-ios-surface ring-1 ring-foreground/10" />
              <span className="relative h-3 w-3 rounded-full bg-ios-surface ring-1 ring-foreground/10">
                <span className="absolute top-0.5 right-0.5 h-1 w-1 rounded-full bg-serb-cyan/50" />
              </span>
            </Button>

            {/* Active application */}
            <div
              className="relative h-full w-full overflow-hidden transition-[transform,border-radius] duration-150"
              style={appTransform}
            >
              {children}
            </div>

            {/* Home indicator gesture area */}
            {homeIndicator}
          </div>
        </div>
      </div>
    </div>
  );
}
