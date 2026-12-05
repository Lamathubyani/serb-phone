import { useEffect, useRef, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  FolderHeart,
  Images,
  Info,
  MapPin,
  Settings2,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import type { SarabPhotoItem } from "@/lib/sarab-gallery.functions";
import { PhotoManagerSheet } from "./PhotoManagerSheet";

interface PhotosAppProps {
  photos: SarabPhotoItem[];
  initialOpenManager?: boolean;
}

export function PhotosApp({ photos, initialOpenManager = false }: PhotosAppProps) {
  const [tab, setTab] = useState<"album" | "albums">("album");
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [showInfo, setShowInfo] = useState(false);
  const [showManager, setShowManager] = useState(initialOpenManager);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });

  const stageRef = useRef<HTMLDivElement>(null);
  const dragStartRef = useRef<{ x: number; y: number; panX: number; panY: number } | null>(null);
  const zoomRef = useRef(zoom);
  zoomRef.current = zoom;
  const panRef = useRef(pan);
  panRef.current = pan;

  useEffect(() => {
    if (initialOpenManager) setShowManager(true);
  }, [initialOpenManager]);

  // Native non-passive wheel zoom anchored to cursor
  useEffect(() => {
    const el = stageRef.current;
    if (!el || selectedIndex === null) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const dy = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 100 : 1);
      const cur = zoomRef.current;
      const next = Math.min(4, Math.max(1, cur * Math.exp(-dy * 0.0018)));
      if (next <= 1.02) {
        setZoom(1);
        setPan({ x: 0, y: 0 });
        return;
      }
      const rect = el.getBoundingClientRect();
      const px = e.clientX - rect.left - rect.width / 2;
      const py = e.clientY - rect.top - rect.height / 2;
      const k = next / cur;
      setZoom(next);
      setPan({
        x: px - (px - panRef.current.x) * k,
        y: py - (py - panRef.current.y) * k,
      });
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [selectedIndex]);

  const coverPhoto = photos.find((p) => p.is_cover) ?? photos[0];
  const activePhoto = selectedIndex !== null ? photos[selectedIndex] ?? null : null;

  const resetZoom = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const stepPhoto = (dir: -1 | 1) => {
    if (selectedIndex === null || photos.length === 0) return;
    const next = (selectedIndex + dir + photos.length) % photos.length;
    setSelectedIndex(next);
    resetZoom();
  };

  const handleViewerPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    dragStartRef.current = { x: e.clientX, y: e.clientY, panX: pan.x, panY: pan.y };
  };

  const handleViewerPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStartRef.current || zoom <= 1) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    setPan({ x: dragStartRef.current.panX + dx, y: dragStartRef.current.panY + dy });
  };

  const handleViewerPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    dragStartRef.current = null;
    if (zoom === 1 && Math.abs(dx) > 45) {
      stepPhoto(dx > 0 ? -1 : 1);
    }
  };

  return (
    <div className="relative flex h-full w-full flex-col bg-black pt-12 pb-6 text-white">
      {/* Header */}
      <div className="flex items-center justify-between px-4 pt-1 pb-2.5">
        <div>
          <h1 className="text-[22px] font-bold leading-tight">
            {tab === "album" ? "ذكريات سرب 🐝" : "الألبومات"}
          </h1>
          <p className="text-[11.5px] text-white/55">
            {photos.length} صور حقيقية · محفوظة سحابياً
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowManager(true)}
          className="inline-flex items-center gap-1.5 rounded-full bg-white/12 px-3 py-1.5 text-[11.5px] font-semibold text-white transition hover:bg-white/20"
        >
          <Settings2 className="h-3.5 w-3.5" />
          <span>إدارة</span>
        </button>
      </div>

      {/* Main Content */}
      <div className="no-scrollbar flex-1 overflow-y-auto px-3 pb-3">
        {tab === "album" ? (
          <div className="space-y-3">
            {/* Featured Cover Hero inside Photos */}
            {coverPhoto && (
              <button
                type="button"
                onClick={() => {
                  const idx = photos.findIndex((p) => p.id === coverPhoto.id);
                  setSelectedIndex(idx >= 0 ? idx : 0);
                  resetZoom();
                }}
                className="group relative block aspect-[16/10] w-full overflow-hidden rounded-2xl bg-white/5 text-right"
              >
                <img
                  src={coverPhoto.url}
                  alt={coverPhoto.title}
                  className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
                <div className="absolute right-3.5 bottom-3 left-3.5">
                  <span className="inline-block rounded-full bg-white/20 px-2 py-0.5 text-[10px] font-semibold backdrop-blur-md">
                    غلاف الألبوم · ذكريات سرب 🐝
                  </span>
                  <p className="mt-1 text-[14.5px] font-bold text-white">{coverPhoto.title}</p>
                  <p className="truncate text-[11px] text-white/75">{coverPhoto.caption}</p>
                </div>
              </button>
            )}

            {/* Authentic 3-column iOS Photos Grid */}
            <div className="grid grid-cols-3 gap-1">
              {photos.map((photo, idx) => (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => {
                    setSelectedIndex(idx);
                    resetZoom();
                  }}
                  className="group relative aspect-square overflow-hidden rounded-[6px] bg-white/8"
                >
                  <img
                    src={photo.url}
                    alt={photo.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-200 group-hover:scale-105"
                  />
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 pt-1">
            <button
              type="button"
              onClick={() => setTab("album")}
              className="flex flex-col text-right"
            >
              <div className="aspect-square w-full overflow-hidden rounded-2xl bg-white/10">
                {coverPhoto ? (
                  <img
                    src={coverPhoto.url}
                    alt="ذكريات سرب"
                    className="h-full w-full object-cover"
                  />
                ) : null}
              </div>
              <p className="mt-1.5 text-[13.5px] font-semibold text-white">ذكريات سرب 🐝</p>
              <p className="text-[11.5px] text-white/55">{photos.length} عناصر</p>
            </button>
          </div>
        )}
      </div>

      {/* Bottom iOS Photos Tab Bar */}
      <div className="grid grid-cols-2 border-t border-white/10 bg-[#121214]/90 px-4 pt-2 pb-1 backdrop-blur-md">
        <button
          type="button"
          onClick={() => setTab("album")}
          className={`flex flex-col items-center gap-0.5 text-[10.5px] font-medium ${
            tab === "album" ? "text-ios-blue" : "text-white/50"
          }`}
        >
          <Images className="h-5 w-5" />
          <span>المكتبة</span>
        </button>
        <button
          type="button"
          onClick={() => setTab("albums")}
          className={`flex flex-col items-center gap-0.5 text-[10.5px] font-medium ${
            tab === "albums" ? "text-ios-blue" : "text-white/50"
          }`}
        >
          <FolderHeart className="h-5 w-5" />
          <span>الألبومات</span>
        </button>
      </div>

      {/* Full-Screen Photo Viewer with Swipe & Zoom */}
      {activePhoto && selectedIndex !== null && (
        <div className="absolute inset-0 z-30 flex flex-col bg-black pt-12 pb-6 text-white">
          {/* Top Bar */}
          <div className="flex items-center justify-between px-3 py-2">
            <button
              type="button"
              onClick={() => {
                setSelectedIndex(null);
                setShowInfo(false);
                resetZoom();
              }}
              className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-1 text-[12px] font-medium text-ios-blue"
            >
              <ChevronRight className="h-4 w-4" />
              <span>الألبوم</span>
            </button>
            <span className="font-display text-[12px] text-white/75 tabular-nums">
              {selectedIndex + 1} / {photos.length}
            </span>
            <button
              type="button"
              onClick={() => setShowInfo((s) => !s)}
              aria-label="تفاصيل الصورة"
              className={`flex h-8 w-8 items-center justify-center rounded-full ${
                showInfo ? "bg-ios-blue text-white" : "bg-white/10 text-white/85"
              }`}
            >
              <Info className="h-4 w-4" />
            </button>
          </div>

          {/* Zoomable & Swipeable Canvas — Preserves Exact Original Aspect Ratio */}
          <div
            ref={stageRef}
            onPointerDown={handleViewerPointerDown}
            onPointerMove={handleViewerPointerMove}
            onPointerUp={handleViewerPointerUp}
            onDoubleClick={() => {
              if (zoom > 1) resetZoom();
              else setZoom(2.2);
            }}
            className="relative flex flex-1 touch-none items-center justify-center overflow-hidden px-2 select-none"
          >
            <img
              src={activePhoto.url}
              alt={activePhoto.title}
              draggable={false}
              className="max-h-full max-w-full object-contain transition-transform duration-150"
              style={{
                transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
              }}
            />

            {photos.length > 1 && zoom === 1 && (
              <>
                <button
                  type="button"
                  onClick={() => stepPhoto(-1)}
                  aria-label="الصورة السابقة"
                  className="absolute right-2.5 flex h-9 w-9 items-center justify-center rounded-full bg-black/50 text-white/90 backdrop-blur-md hover:bg-black/75"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={() => stepPhoto(1)}
                  aria-label="الصورة التالية"
                  className="absolute left-2.5 flex h-9 w-9 items-center justify-center rounded-full bg-black/50 text-white/90 backdrop-blur-md hover:bg-black/75"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
              </>
            )}
          </div>

          {/* Zoom Controls + Caption */}
          <div className="space-y-2 px-4 pt-2">
            <div className="flex items-center justify-between">
              <div className="min-w-0">
                <p className="truncate text-[13.5px] font-bold">{activePhoto.title}</p>
                <p className="truncate text-[11.5px] text-white/65">{activePhoto.caption}</p>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  aria-label="تصغير"
                  onClick={() => {
                    const next = Math.max(1, Number((zoom - 0.5).toFixed(2)));
                    setZoom(next);
                    if (next === 1) setPan({ x: 0, y: 0 });
                  }}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-white/12 text-white hover:bg-white/20"
                >
                  <ZoomOut className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  aria-label="تكبير"
                  onClick={() => setZoom((z) => Math.min(4, Number((z + 0.5).toFixed(2))))}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-white/12 text-white hover:bg-white/20"
                >
                  <ZoomIn className="h-4 w-4" />
                </button>
              </div>
            </div>

            {showInfo && (
              <div className="rounded-2xl border border-white/12 bg-white/8 p-3 text-[11.5px] text-white/85">
                <div className="flex items-center gap-1.5 font-semibold text-sarab-cyan">
                  <MapPin className="h-3.5 w-3.5" />
                  <span>{activePhoto.location}</span>
                </div>
                <div className="mt-1.5 flex items-center justify-between text-white/60">
                  <span>
                    {new Date(activePhoto.taken_at).toLocaleDateString("ar-SA", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                  </span>
                  {activePhoto.width && activePhoto.height && (
                    <span className="font-display tabular-nums">
                      {activePhoto.width} × {activePhoto.height} px
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Owner Gallery Manager Sheet */}
      {showManager && (
        <PhotoManagerSheet photos={photos} onClose={() => setShowManager(false)} />
      )}
    </div>
  );
}