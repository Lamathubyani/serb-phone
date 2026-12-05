import { useEffect, useRef, useState, type ReactNode } from "react";
import { BatteryFull, Music2, Signal, Wifi } from "lucide-react";

const SCREEN_WIDTH = 393;
const SCREEN_HEIGHT = 852;
const FRAME_PADDING = 10;
const PHONE_WIDTH = SCREEN_WIDTH + FRAME_PADDING * 2;
const PHONE_HEIGHT = SCREEN_HEIGHT + FRAME_PADDING * 2;

interface IphoneFrameProps {
  timeStr: string;
  isLocked: boolean;
  hasOpenApp: boolean;
  nowPlayingTitle: string | null;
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
  nowPlayingTitle,
  onSwipeHome,
  onOpenSwitcher,
  onToggleLock,
  onTapIsland,
  children,
}: IphoneFrameProps) {
  const [dragOffsetY, setDragOffsetY] = useState(0);
  const [scale, setScale] = useState(1);
  const startYRef = useRef<number | null>(null);
  const lastTapRef = useRef<number>(0);

  // Preserve the 393×852 (19.5:9) OLED screen and scale the complete chassis as one unit.
  // Reserve room for the stage padding and controls so short viewports never crop the phone.
  useEffect(() => {
    const updateScale = () => {
      const availableHeight = Math.max(280, window.innerHeight - 120);
      const availableWidth = Math.max(280, window.innerWidth - 32);
      const nextScale = Math.min(
        1,
        availableHeight / PHONE_HEIGHT,
        availableWidth / PHONE_WIDTH
      );
      setScale(Number(nextScale.toFixed(3)));
    };

    updateScale();
    window.addEventListener("resize", updateScale);
    return () => window.removeEventListener("resize", updateScale);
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

  return (
    <div
      className="relative flex shrink-0 items-center justify-center"
      style={{ width: `${PHONE_WIDTH * scale}px`, height: `${PHONE_HEIGHT * scale}px` }}
      data-testid="iphone-frame"
      data-screen-width={SCREEN_WIDTH}
      data-screen-height={SCREEN_HEIGHT}
    >
      <div
        className="relative origin-center"
        style={{
          width: `${PHONE_WIDTH}px`,
          height: `${PHONE_HEIGHT}px`,
          transform: `scale(${scale})`,
        }}
      >
        {/* Action and volume buttons */}
        <div className="absolute top-[132px] -left-[3px] h-[30px] w-[3px] rounded-l-sm bg-gradient-to-b from-white/35 via-white/15 to-black/40" />
        <div className="absolute top-[186px] -left-[3px] h-[54px] w-[3px] rounded-l-sm bg-gradient-to-b from-white/35 via-white/15 to-black/40" />
        <div className="absolute top-[252px] -left-[3px] h-[54px] w-[3px] rounded-l-sm bg-gradient-to-b from-white/35 via-white/15 to-black/40" />

        {/* Power / lock button */}
        <button
          type="button"
          onClick={onToggleLock}
          title="زر القفل / التشغيل"
          aria-label="زر القفل والتشغيل"
          className="absolute top-[210px] -right-[3.5px] h-[82px] w-[3.5px] rounded-r-sm bg-gradient-to-b from-white/40 via-white/20 to-black/45 transition hover:brightness-125 active:translate-x-[-1px]"
        />

        {/* Symmetrical titanium chassis */}
        <div className="titanium-frame relative h-full w-full rounded-[60px] p-[10px]">
          <div className="pointer-events-none absolute top-[72px] left-0 h-[3px] w-[10px] bg-white/12" />
          <div className="pointer-events-none absolute top-[72px] right-0 h-[3px] w-[10px] bg-white/12" />
          <div className="pointer-events-none absolute bottom-[72px] left-0 h-[3px] w-[10px] bg-white/12" />
          <div className="pointer-events-none absolute bottom-[72px] right-0 h-[3px] w-[10px] bg-white/12" />

          {/* 393×852 OLED screen */}
          <div className="relative h-full w-full overflow-hidden rounded-[50px] bg-background ring-[3px] ring-black">
            <div className="pointer-events-none absolute top-[5px] left-1/2 z-50 h-[3px] w-[44px] -translate-x-1/2 rounded-full bg-ios-surface-elevated" />

            {/* Status bar */}
            <div
              dir="ltr"
              className="pointer-events-none absolute inset-x-0 top-0 z-40 flex h-[52px] items-center justify-between px-7 pt-2.5 text-[14px] font-semibold text-white"
            >
              <span className="font-display tracking-[-0.01em] tabular-nums">{timeStr}</span>
              <div className="flex items-center gap-1.5">
                <Signal className="h-3.5 w-3.5" />
                <Wifi className="h-3.5 w-3.5" />
                <div className="flex items-center gap-1">
                  <span className="font-display text-[10.5px] font-semibold tabular-nums">84%</span>
                  <BatteryFull className="h-4.5 w-4.5" />
                </div>
              </div>
            </div>

            {/* Dynamic Island */}
            <button
              type="button"
              onClick={onTapIsland}
              aria-label="Dynamic Island"
              className={`absolute top-[11px] left-1/2 z-50 flex -translate-x-1/2 items-center justify-between rounded-full bg-black px-3 shadow-[0_2px_10px_rgba(0,0,0,0.65)] ring-1 ring-white/10 transition-all duration-300 ${
                nowPlayingTitle ? "h-[36px] w-[188px]" : "h-[36px] w-[126px]"
              }`}
            >
              {nowPlayingTitle ? (
                <>
                  <span className="flex items-center gap-1.5 truncate text-[10px] font-medium text-sarab-coral">
                    <Music2 className="h-3 w-3 shrink-0 animate-pulse" />
                    <span className="max-w-[104px] truncate">{nowPlayingTitle}</span>
                  </span>
                  <span className="flex h-3 items-end gap-[2px]">
                    <span className="h-2 w-[2px] animate-bounce rounded-full bg-sarab-cyan" />
                    <span className="h-3 w-[2px] animate-pulse rounded-full bg-sarab-violet" />
                    <span className="h-1.5 w-[2px] animate-bounce rounded-full bg-sarab-coral" />
                  </span>
                </>
              ) : (
                <>
                  <span className="h-2.5 w-2.5 rounded-full bg-ios-surface ring-1 ring-white/10" />
                  <span className="relative h-3 w-3 rounded-full bg-ios-surface ring-1 ring-white/10">
                    <span className="absolute top-0.5 right-0.5 h-1 w-1 rounded-full bg-sarab-cyan/50" />
                  </span>
                </>
              )}
            </button>

            {/* Active application */}
            <div
              className="relative h-full w-full overflow-hidden transition-[transform,border-radius] duration-150"
              style={appTransform}
            >
              {children}
            </div>

            {/* Home indicator gesture area */}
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
              className="absolute inset-x-0 bottom-0 z-50 flex h-8 cursor-grab touch-none items-end justify-center pb-2 active:cursor-grabbing"
            >
              <div className="h-[5px] w-[134px] rounded-full bg-white/85 shadow-[0_1px_6px_rgba(0,0,0,0.6)] transition-all hover:bg-white" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
