import {
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
  type Ref,
} from "react";
import { Camera, ChevronLeft, ChevronRight, Heart, Play, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PHOTOS_DATA } from "@/data/serbData";
import { photoCountLabel, photosWithImages } from "@/lib/photoPresentation";
import type { ParsedPhotoItem, PhoneLaunchTarget } from "@/types/iphone";
import { removeCapture, useCameraRoll } from "@/lib/cameraRoll";
import { createPhoneStore } from "@/lib/phoneStore";

const favorites = createPhoneStore<{ ids: string[] }>({ ids: [] }, "serb.favPhotos");
export interface PhotosAppHandle {
  openPhoto: (index: number) => void;
  closePhoto: () => void;
}
interface PhotosAppProps {
  photos?: ParsedPhotoItem[];
  initialPhotoIndex?: number | undefined;
  ref?: Ref<PhotosAppHandle>;
  /** "latest-capture" opens the newest Camera shot. */
  focus?: string | undefined;
  onOpenApp?: ((target: PhoneLaunchTarget) => void) | undefined;
}
function resolvePhotoIndex(photos: ParsedPhotoItem[], targetIndex: number) {
  return targetIndex >= 0 && targetIndex < photos.length ? targetIndex : null;
}
export function PhotosApp({ photos = PHOTOS_DATA, initialPhotoIndex, ref, focus, onOpenApp }: PhotosAppProps) {
  const shots = useCameraRoll();
  const fav = favorites.use().ids;
  const images = useMemo(
    () => [
      ...photosWithImages(photos),
      ...shots.map((shot) => ({ id: shot.id, file: shot.kind === "video" ? "CAPTURE_VIDEO" : "CAPTURE", url: shot.url, sourceIndex: -1 })),
    ],
    [photos, shots],
  );
  const [selectedIndex, setSelectedIndex] = useState<number | null>(() =>
    focus === "latest-capture" && shots.length
      ? images.length - 1
      : initialPhotoIndex !== undefined
        ? resolvePhotoIndex(images, initialPhotoIndex)
        : null,
  );
  const gridScroll = useRef<HTMLDivElement>(null);
  const viewer = useRef<HTMLDivElement>(null);
  const tiles = useRef(new Map<number, HTMLButtonElement>());
  const swipeStart = useRef<{ x: number; y: number } | null>(null);
  const closing = useRef(false);
  const animation = useRef<Animation | null>(null);
  useEffect(() => {
    if (gridScroll.current) gridScroll.current.scrollTop = gridScroll.current.scrollHeight;
  }, [images]);
  useEffect(() => () => animation.current?.cancel(), []);
  const openPhoto = useCallback(
    (index: number) => {
      animation.current?.cancel();
      closing.current = false;
      setSelectedIndex(resolvePhotoIndex(images, index));
    },
    [images],
  );
  const closePhoto = useCallback(() => {
    if (closing.current) return;
    const layer = viewer.current;
    const tile = selectedIndex === null ? null : tiles.current.get(selectedIndex);
    if (
      !layer ||
      !tile ||
      !layer.animate ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setSelectedIndex(null);
      return;
    }
    closing.current = true;
    tile.scrollIntoView({ block: "nearest" });
    const target = tile.getBoundingClientRect();
    const bounds = layer.getBoundingClientRect();
    const scale = bounds.width / layer.clientWidth;
    const dx = (target.x + target.width / 2 - bounds.x - bounds.width / 2) / scale;
    const dy = (target.y + target.height / 2 - bounds.y - bounds.height / 2) / scale;
    animation.current = layer.animate(
      [
        { transform: "none", opacity: 1 },
        {
          transform: `translate(${dx}px, ${dy}px) scale(${target.width / bounds.width}, ${target.height / bounds.height})`,
          opacity: 0,
        },
      ],
      { duration: 260, easing: "cubic-bezier(0.32,0.72,0,1)", fill: "forwards" },
    );
    const finish = () => {
      animation.current = null;
      closing.current = false;
      setSelectedIndex(null);
    };
    void animation.current.finished.then(finish, finish);
  }, [selectedIndex]);
  useImperativeHandle(ref, () => ({ openPhoto, closePhoto }), [openPhoto, closePhoto]);
  useEffect(() => {
    if (initialPhotoIndex !== undefined) openPhoto(initialPhotoIndex);
  }, [initialPhotoIndex, openPhoto]);
  const stepPhoto = useCallback(
    (direction: -1 | 1) =>
      setSelectedIndex((current) =>
        current === null || images.length <= 1
          ? current
          : (current + direction + images.length) % images.length,
      ),
    [images.length],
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
  const beginSwipe = (x: number | undefined, y: number | undefined) => {
    swipeStart.current = x === undefined ? null : { x, y: y ?? 0 };
  };
  const finishSwipe = (x: number | undefined, y: number | undefined) => {
    const start = swipeStart.current;
    swipeStart.current = null;
    if (!start || x === undefined) return;
    const dx = x - start.x;
    const dy = (y ?? 0) - start.y;
    if (dy > 70 && dy > Math.abs(dx)) closePhoto();
    else if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) stepPhoto(dx > 0 ? -1 : 1);
  };
  const activePhoto = selectedIndex === null ? null : (images[selectedIndex] ?? null);
  return (
    <div
      dir="rtl"
      className="phone-safe-screen relative flex h-full w-full flex-col bg-hardware text-foreground"
    >
      <header className="shrink-0 px-4 pt-2 pb-3">
        <div className="flex items-center justify-between">
          <h1 className="text-[30px] font-bold">الصور</h1>
          {onOpenApp && (
            <Button
              variant="ios"
              size="unstyled"
              aria-label="الكاميرا"
              onClick={() => onOpenApp({ appId: "camera" })}
              className="h-8 w-8 rounded-full bg-foreground/10 text-ios-blue"
            >
              <Camera className="h-4 w-4" />
            </Button>
          )}
        </div>
        <p data-testid="photos-count" className="mt-1 text-[13px] text-muted-foreground">
          {photoCountLabel(images.length)}
        </p>
      </header>
      <div
        ref={gridScroll}
        data-testid="photos-grid-scroll"
        className="no-scrollbar min-h-0 flex-1 overflow-y-auto pb-3"
      >
        {images.length > 0 && (
          <div data-testid="photos-grid" className="grid grid-cols-3 gap-[2px]">
            {images.map((photo, index) => (
              <Button
                key={photo.id}
                ref={(element) => {
                  if (element) tiles.current.set(index, element);
                  else tiles.current.delete(index);
                }}
                variant="ios"
                size="unstyled"
                data-testid={`photo-tile-${index}`}
                data-photo-file={photo.file}
                aria-label={`صورة ${index + 1}`}
                onClick={() => openPhoto(index)}
                className="group relative aspect-square w-full overflow-hidden rounded-none bg-hardware"
              >
                <img
                  src={photo.url}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                  className="h-full w-full object-cover"
                />
                {photo.file === "CAPTURE_VIDEO" && (
                  <Play className="absolute bottom-1 left-1 h-4 w-4 fill-current text-icon-paper" />
                )}
                {fav.includes(photo.id) && (
                  <Heart className="absolute bottom-1 right-1 h-3.5 w-3.5 fill-current text-icon-paper" />
                )}
              </Button>
            ))}
          </div>
        )}
      </div>
      {activePhoto && selectedIndex !== null && (
        <div
          ref={viewer}
          data-testid="photo-viewer"
          className="phone-safe-screen absolute inset-0 z-30 flex flex-col bg-hardware text-foreground"
        >
          <header className="flex shrink-0 items-center justify-between px-3 py-2">
            <Button
              variant="ios"
              size="unstyled"
              onClick={closePhoto}
              aria-label="العودة للصور"
              className="gap-1 text-[13px] text-ios-blue"
            >
              <ChevronRight className="h-5 w-5" />
              الصور
            </Button>
            <span className="text-[12px] text-muted-foreground">
              {selectedIndex + 1} / {images.length}
            </span>
            <span className="w-16" />
          </header>
          <div
            data-testid="photo-viewer-stage"
            onTouchStart={(event) =>
              beginSwipe(event.touches[0]?.clientX, event.touches[0]?.clientY)
            }
            onTouchEnd={(event) =>
              finishSwipe(event.changedTouches[0]?.clientX, event.changedTouches[0]?.clientY)
            }
            onPointerDown={(event) => {
              if (event.target instanceof Element && event.target.closest("button")) return;
              if (event.pointerType !== "touch") {
                beginSwipe(event.clientX, event.clientY);
                event.currentTarget.setPointerCapture(event.pointerId);
              }
            }}
            onPointerUp={(event) => {
              if (event.pointerType !== "touch") finishSwipe(event.clientX, event.clientY);
            }}
            onPointerCancel={() => {
              swipeStart.current = null;
            }}
            className="relative flex min-h-0 flex-1 touch-none items-center justify-center overflow-hidden px-2 select-none"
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
            {images.length > 1 && (
              <>
                <Button
                  variant="ios"
                  size="unstyled"
                  onClick={() => stepPhoto(-1)}
                  aria-label="الصورة السابقة"
                  className="absolute right-2.5 flex h-9 w-9 items-center justify-center rounded-full bg-hardware/65 backdrop-blur-md"
                >
                  <ChevronRight className="h-5 w-5" />
                </Button>
                <Button
                  variant="ios"
                  size="unstyled"
                  onClick={() => stepPhoto(1)}
                  aria-label="الصورة التالية"
                  className="absolute left-2.5 flex h-9 w-9 items-center justify-center rounded-full bg-hardware/65 backdrop-blur-md"
                >
                  <ChevronLeft className="h-5 w-5" />
                </Button>
              </>
            )}
          </div>
          <footer className="flex shrink-0 items-center justify-around py-2 text-ios-blue">
            <Button
              variant="ios"
              size="unstyled"
              aria-label={fav.includes(activePhoto.id) ? "إزالة من المفضلة" : "إضافة للمفضلة"}
              aria-pressed={fav.includes(activePhoto.id)}
              data-testid="photo-favorite"
              onClick={() =>
                favorites.set((st) => ({
                  ids: st.ids.includes(activePhoto.id)
                    ? st.ids.filter((id) => id !== activePhoto.id)
                    : [...st.ids, activePhoto.id],
                }))
              }
            >
              <Heart className={`h-6 w-6 ${fav.includes(activePhoto.id) ? "fill-current" : ""}`} />
            </Button>
            {activePhoto.sourceIndex === -1 && (
              <Button
                variant="ios"
                size="unstyled"
                aria-label="حذف الصورة"
                data-testid="photo-delete"
                onClick={() => {
                  removeCapture(activePhoto.id);
                  setSelectedIndex(null);
                }}
              >
                <Trash2 className="h-6 w-6" />
              </Button>
            )}
          </footer>
        </div>
      )}
    </div>
  );
}
