import { useEffect, useRef, useState, type ReactNode } from "react";
import { BatteryFull, Music2, Signal, Wifi } from "lucide-react";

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

  // Scale the complete 393×852 iPhone chassis dynamically so all 4 rounded corners
  // stay 100% visible across every desktop & mobile viewport without clipping.
  useEffect(() => {
    const updateScale = () => {
      const availH = window.innerHeight - 84;
      const availW = window.innerWidth - 28;
      const s = Math.min(1, availH / 868, availW / 412);
      setScale(Math.max(0.56, Number(s.toFixed(3))));
    };
    updateScale();
    window.addEventListener("resize", updateScale);
    return () => window.removeEventListener("resize", updateScale);
  }, []);

  const handleHomeBarDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    startYRef.current = e.clientY;
  };

  const handleHomeBarMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (startYRef.current === null) return;
    const dy = startYRef.current - e.clientY;
    if (dy > 0) setDragOffsetY(Math.min(95, dy));
  };

  const handleHomeBarUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (startYRef.current === null) return;
    const dy = startYRef.current - e.clientY;
    startYRef.current = null;
    setDragOffsetY(0);

    if (dy > 80 && hasOpenApp) {
      onOpenSwitcher();
      return;
    }
    if (dy > 32) {
      onSwipeHome();
      return;
    }

    // Click / Double-click support for mouse users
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
      className="relative flex items-center justify-center"
      style={{ width: `${412 * scale}px`, height: `${868 * scale}px` }}
    >
      <div
        className="relative h-[868px] w-[412px] origin-center transition-transform duration-150"
        style={{ transform: `scale(${scale})` }}
      >
        {/* Hardware Side Buttons — Left (Action + Volume) */}
        <div className="absolute top-[132px] -left-[3.5px] h-[30px] w-[4px] rounded-l-sm bg-gradient-to-b from-white/35 via-white/15 to-black/40" />
        <div className="absolute top-[186px] -left-[3.5px] h-[54px] w-[4px] rounded-l-sm bg-gradient-to-b from-white/35 via-white/15 to-black/40" />
        <div className="absolute top-[252px] -left-[3.5px] h-[54px] w-[4px] rounded-l-sm bg-gradient-to-b from-white/35 via-white/15 to-black/40" />

        {/* Hardware Side Button — Right (Power / Lock) */}
        <button
          type="button"
          onClick={onToggleLock}
          title="زر القفل / التشغيل"
          aria-label="زر القفل والتشغيل"
          className="absolute top-[210px] -right-[4px] h-[82px] w-[4.5px] rounded-r-sm bg-gradient-to-b from-white/40 via-white/20 to-black/45 transition hover:brightness-125 active:translate-x-[-1px]"
        />

        {/* Outer Titanium Chassis */}
        <div className="titanium-frame relative h-full w-full rounded-[58px] p-[10px]">
          {/* Subtle Titanium Antenna Bands */}
          <div className="pointer-events-none absolute top-[72px] left-0 h-[3px] w-[10px] bg-white/12" />
          <div className="pointer-events-none absolute top-[72px] right-0 h-[3px] w-[10px] bg-white/12" />
          <div className="pointer-events-none absolute bottom-[72px] left-0 h-[3px] w-[10px] bg-white/12" />
          <div className="pointer-events-none absolute bottom-[72px] right-0 h-[3px] w-[10px] bg-white/12" />

          {/* Inner OLED Bezel */}
          <div className="relative h-full w-full overflow-hidden rounded-[48px] bg-black ring-[3px] ring-black">
            {/* Micro Speaker Slit */}
            <div className="pointer-events-none absolute top-[5px] left-1/2 z-50 h-[3px] w-[44px] -translate-x-1/2 rounded-full bg-[#1C1C1F]" />

            {/* iOS Status Bar */}
            <div
              dir="ltr"
              className="pointer-events-none absolute inset-x-0 top-0 z-40 flex h-[48px] items-center justify-between px-7 pt-2 text-[13px] font-semibold text-white"
            >
              <span className="font-display tracking-tight tabular-nums">{timeStr}</span>
              <div className="flex items-center gap-1.5">
                <Signal className="h-3.5 w-3.5" />
                <Wifi className="h-3.5 w-3.5" />
                <div className="flex items-center gap-1">
                  <span className="font-display text-[10.5px] font-bold tabular-nums">84%</span>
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
                nowPlayingTitle ? "h-[32px] w-[178px]" : "h-[31px] w-[114px]"
              }`}
            >
              {nowPlayingTitle ? (
                <>
                  <span className="flex items-center gap-1.5 truncate text-[10px] font-medium text-sarab-coral">
                    <Music2 className="h-3 w-3 shrink-0 animate-pulse" />
                    <span className="max-w-[96px] truncate">{nowPlayingTitle}</span>
                  </span>
                  <span className="flex items-end gap-[2px] h-3">
                    <span className="h-2 w-[2px] animate-bounce rounded-full bg-sarab-cyan" />
                    <span className="h-3 w-[2px] animate-pulse rounded-full bg-sarab-violet" />
                    <span className="h-1.5 w-[2px] animate-bounce rounded-full bg-sarab-coral" />
                  </span>
                </>
              ) : (
                <>
                  <span className="h-2.5 w-2.5 rounded-full bg-[#0E1324] ring-1 ring-[#2B3B6B]/60" />
                  <span className="h-3 w-3 rounded-full bg-[#0A101F] ring-1 ring-white/10 relative">
                    <span className="absolute top-0.5 right-0.5 h-1 w-1 rounded-full bg-sky-400/50" />
                  </span>
                </>
              )}
            </button>

            {/* Active Screen Content */}
            <div
              className="relative h-full w-full overflow-hidden transition-[transform,border-radius] duration-150"
              style={appTransform}
            >
              {children}
            </div>

            {/* Bottom iOS Home Indicator Gesture Zone */}
            <div
              onPointerDown={handleHomeBarDown}
              onPointerMove={handleHomeBarMove}
              onPointerUp={handleHomeBarUp}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") onSwipeHome();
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