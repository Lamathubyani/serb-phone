import { useCallback, useEffect, useImperativeHandle, useRef, useState, type Ref } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { PHOTOS_DATA } from "@/data/serbData";
import type { ParsedPhotoItem } from "@/types/iphone";

export interface PhotosAppHandle {
  openPhoto: (index: number) => void;
  closePhoto: () => void;
}

interface PhotosAppProps {
  photos?: ParsedPhotoItem[];
  initialPhotoIndex?: number | undefined;
  ref?: Ref<PhotosAppHandle>;
}

function resolvePhotoIndex(photos: ParsedPhotoItem[], targetIndex: number): number | null {
  if (targetIndex < 0 || targetIndex >= photos.length) return null;
  return targetIndex;
}

export function PhotosApp({ photos = PHOTOS_DATA, initialPhotoIndex, ref }: PhotosAppProps) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(() =>
    initialPhotoIndex !== undefined ? resolvePhotoIndex(photos, initialPhotoIndex) : null
  );
  const swipeStartX = useRef<number | null>(null);

  const openPhoto = useCallback(
    (index: number) => {
      setSelectedIndex(resolvePhotoIndex(photos, index));
    },
    [photos]
  );

  const closePhoto = useCallback(() => {
    setSelectedIndex(null);
  }, []);

  useImperativeHandle(ref, () => ({ openPhoto, closePhoto }), [openPhoto, closePhoto]);

  useEffect(() => {
    if (initialPhotoIndex !== undefined) {
      setSelectedIndex(resolvePhotoIndex(photos, initialPhotoIndex));
    }
  }, [initialPhotoIndex, photos]);

  const activePhoto = selectedIndex !== null ? (photos[selectedIndex] ?? null) : null;

  const stepPhoto = useCallback(
    (dir: -1 | 1) => {
      setSelectedIndex((cur) => {
        if (cur === null || photos.length <= 1) return cur;
        return (cur + dir + photos.length) % photos.length;
      });
    },
    [photos.length]
  );

  useEffect(() => {
    if (selectedIndex === null) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closePhoto();
      else if (event.key === "ArrowLeft") stepPhoto(1);
      else if (event.key === "ArrowRight") stepPhoto(-1);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedIndex, closePhoto, stepPhoto]);

  const beginSwipe = (x: number | undefined) => {
    swipeStartX.current = x ?? null;
  };

  const finishSwipe = (x: number | undefined) => {
    if (swipeStartX.current === null || x === undefined) {
      swipeStartX.current = null;
      return;
    }
    const dx = x - swipeStartX.current;
    swipeStartX.current = null;
    if (Math.abs(dx) > 45) {
      stepPhoto(dx > 0 ? -1 : 1);
    }
  };

  return (
    <div dir="rtl" className="phone-safe-screen relative flex h-full w-full flex-col bg-hardware text-foreground">
      <header className="px-4 pt-2 pb-3">
        <h1 className="font-display text-[24px] font-bold leading-tight">الصور</h1>
      </header>

      <div className="no-scrollbar flex-1 overflow-y-auto px-1 pb-3">
        {photos.length > 0 && (
          <div data-testid="photos-grid" className="grid grid-cols-3 gap-1">
            {photos.map((photo, idx) => (
              <button
                key={photo.id}
                type="button"
                data-testid={`photo-tile-${idx}`}
                data-photo-file={photo.file}
                aria-label={`صورة ${idx + 1}`}
                onClick={() => setSelectedIndex(idx)}
                className="group relative aspect-square overflow-hidden bg-ios-surface"
              >
                <img
                  src={photo.url}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover transition duration-200 group-hover:scale-105"
                />
              </button>
            ))}
          </div>
        )}
      </div>

      {activePhoto && selectedIndex !== null && (
        <div
          data-testid="photo-viewer"
          className="phone-safe-screen absolute inset-0 z-30 flex flex-col bg-hardware text-foreground"
        >
          <div className="flex items-center justify-between px-3 py-2">
            <button
              type="button"
              onClick={closePhoto}
              aria-label="العودة للصور"
              className="inline-flex items-center gap-1 rounded-full bg-ios-surface-elevated px-3 py-1 text-[13px] font-medium text-ios-blue"
            >
              <ChevronRight className="h-4 w-4" />
              <span>الصور</span>
            </button>
            <span className="font-display text-[12px] text-muted-foreground tabular-nums">
              {selectedIndex + 1} / {photos.length}
            </span>
            <span className="w-16" aria-hidden="true" />
          </div>

          <div
            data-testid="photo-viewer-stage"
            onTouchStart={(e) => beginSwipe(e.touches[0]?.clientX)}
            onTouchEnd={(e) => finishSwipe(e.changedTouches[0]?.clientX)}
            onPointerDown={(e) => {
              if (e.pointerType !== "touch") beginSwipe(e.clientX);
            }}
            onPointerUp={(e) => {
              if (e.pointerType !== "touch") finishSwipe(e.clientX);
            }}
            className="relative flex flex-1 touch-pan-y items-center justify-center overflow-hidden px-2 select-none"
          >
            <img
              data-testid="photo-viewer-img"
              data-photo-file={activePhoto.file}
              src={activePhoto.url}
              alt=""
              loading="lazy"
              decoding="async"
              draggable={false}
              className="max-h-full max-w-full object-contain"
            />

            {photos.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => stepPhoto(-1)}
                  aria-label="الصورة السابقة"
                  className="absolute right-2.5 flex h-9 w-9 items-center justify-center rounded-full bg-hardware/65 text-foreground backdrop-blur-md hover:bg-hardware/85"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={() => stepPhoto(1)}
                  aria-label="الصورة التالية"
                  className="absolute left-2.5 flex h-9 w-9 items-center justify-center rounded-full bg-hardware/65 text-foreground backdrop-blur-md hover:bg-hardware/85"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}