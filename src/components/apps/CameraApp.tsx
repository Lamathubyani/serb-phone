import { useState } from "react";
import { RefreshCw, Zap } from "lucide-react";
import type { SarabPhotoItem } from "@/lib/sarab-gallery.functions";

interface CameraAppProps {
  latestPhoto?: SarabPhotoItem | undefined;
  onOpenPhotos: () => void;
}

const MODES = ["بانوراما", "بورتريه", "صورة", "فيديو"] as const;

export function CameraApp({ latestPhoto, onOpenPhotos }: CameraAppProps) {
  const [mode, setMode] = useState<(typeof MODES)[number]>("صورة");
  const [lens, setLens] = useState<"0.5x" | "1x" | "2x">("1x");
  const [flashOn, setFlashOn] = useState(false);
  const [shutterFlash, setShutterFlash] = useState(false);
  const [shots, setShots] = useState(0);

  const handleCapture = () => {
    setShutterFlash(true);
    setShots((s) => s + 1);
    setTimeout(() => setShutterFlash(false), 180);
  };

  const scaleClass = lens === "0.5x" ? "scale-100" : lens === "1x" ? "scale-110" : "scale-125";

  return (
    <div className="relative flex h-full w-full flex-col justify-between bg-black pt-12 pb-6 text-white select-none">
      {/* Top Camera Controls */}
      <div className="flex items-center justify-between px-5 py-2">
        <button
          type="button"
          onClick={() => setFlashOn((f) => !f)}
          aria-label="الفلاش"
          className={`flex h-8 w-8 items-center justify-center rounded-full border ${
            flashOn ? "border-ios-amber bg-ios-amber/20 text-ios-amber" : "border-white/20 text-white/75"
          }`}
        >
          <Zap className="h-4 w-4" />
        </button>
        <span className="font-display rounded-full bg-white/10 px-2.5 py-0.5 text-[10.5px] font-semibold tracking-wider text-ios-amber">
          RAW · 48MP
        </span>
        <span className="text-[11px] text-white/60">{shots > 0 ? `تم التقاط ${shots}` : "جاهز"}</span>
      </div>

      {/* Viewfinder */}
      <div className="relative mx-2 flex-1 overflow-hidden rounded-3xl bg-[#0B0C10]">
        {latestPhoto ? (
          <img
            src={latestPhoto.url}
            alt="معاينة عدسة الكاميرا"
            className={`h-full w-full object-cover opacity-85 transition-transform duration-300 ${scaleClass}`}
          />
        ) : null}
        {/* Rule-of-thirds grid */}
        <div className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3">
          {Array.from({ length: 9 }).map((_, idx) => (
            <div key={idx} className="border border-white/12" />
          ))}
        </div>
        {/* Focus Square */}
        <div className="pointer-events-none absolute top-1/2 left-1/2 h-16 w-16 -translate-x-1/2 -translate-y-1/2 rounded-sm border border-ios-amber/85" />

        {/* Lens Pills */}
        <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-black/55 p-1 backdrop-blur-md">
          {(["0.5x", "1x", "2x"] as const).map((z) => (
            <button
              key={z}
              type="button"
              onClick={() => setLens(z)}
              className={`font-display flex h-7 w-8 items-center justify-center rounded-full text-[11px] font-bold transition ${
                lens === z ? "bg-white/20 text-ios-amber" : "text-white/75"
              }`}
            >
              {z}
            </button>
          ))}
        </div>

        {shutterFlash && <div className="absolute inset-0 bg-white/85" />}
      </div>

      {/* Mode Switcher + Shutter Row */}
      <div className="space-y-4 pt-3">
        <div className="flex items-center justify-center gap-5 text-[12px] font-medium">
          {MODES.map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={mode === m ? "font-bold text-ios-amber" : "text-white/55"}
            >
              {m}
            </button>
          ))}
        </div>

        <div className="flex items-center justify-between px-7">
          <button
            type="button"
            onClick={onOpenPhotos}
            aria-label="فتح ألبوم ذكريات سرب"
            className="h-12 w-12 overflow-hidden rounded-xl border border-white/25 bg-white/10"
          >
            {latestPhoto ? (
              <img src={latestPhoto.url} alt="آخر صورة" className="h-full w-full object-cover" />
            ) : null}
          </button>

          <button
            type="button"
            onClick={handleCapture}
            aria-label="التقاط صورة"
            className="flex h-[68px] w-[68px] items-center justify-center rounded-full border-4 border-white p-1 transition active:scale-90"
          >
            <span className="h-full w-full rounded-full bg-white" />
          </button>

          <button
            type="button"
            onClick={() => setLens((l) => (l === "1x" ? "2x" : "1x"))}
            aria-label="تبديل العدسة"
            className="flex h-11 w-11 items-center justify-center rounded-full bg-white/12 text-white"
          >
            <RefreshCw className="h-5 w-5" />
          </button>
        </div>
      </div>
    </div>
  );
}