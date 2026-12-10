import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Search } from "lucide-react";
import { APP_META, HOME_DATA } from "@/data/serbData";
import { totalUnreadMessages } from "@/lib/unread";
import { useWhatsAppSession } from "@/lib/whatsappSession";
import { useRiyadhClock } from "@/lib/riyadhClock";
import { haptic } from "@/lib/phoneSettings";
import type { AppId, ParsedHomeData, PhoneLaunchTarget } from "@/types/iphone";
import { IosAppIcon } from "./IosAppIcon";
import { SerbWallpaper } from "./SerbWallpaper";
import { DECORATIVE_APPS, DECORATIVE_DOCK, SystemAppIcon } from "./SystemAppIcon";

/** Apps that live on the second home page; everything else keeps its place on the first. */
const SECOND_PAGE: readonly string[] = ["whatsapp", "glitch"];
const PAGE_COUNT = 2;

interface HomeScreenProps {
  onOpenApp: (target: PhoneLaunchTarget) => void;
  onLaunchOrigin?: (element: HTMLElement) => void;
  visitedApps?: AppId[];
  onOpenReveal: () => void;
  homeData?: ParsedHomeData;
}

export function HomeScreen({ onOpenApp, onLaunchOrigin, homeData = HOME_DATA }: HomeScreenProps) {
  useWhatsAppSession();
  const clock = useRiyadhClock();
  const launch = (element: HTMLElement, appId: AppId) => {
    onLaunchOrigin?.(element);
    onOpenApp({ appId });
  };
  const unread = totalUnreadMessages();
  // System apps open like the story apps; a light tick (Android only) confirms the press.
  const openSystem = (element: HTMLElement, appId: AppId) => {
    haptic(8);
    launch(element, appId);
  };
  // iOS: pulling down on an empty part of the home page opens Search.
  const pull = useRef<number | null>(null);
  // iOS: swiping sideways moves between home pages (RTL, so the next page sits to the left).
  const [page, setPage] = useState(0);
  const [dragX, setDragX] = useState(0);
  const swipe = useRef<{ x: number; y: number; active: boolean } | null>(null);
  const swallowClick = useRef(false);
  const goTo = (next: number) => setPage(Math.max(0, Math.min(PAGE_COUNT - 1, next)));
  const renderActiveApp = (appId: AppId) => (
    <Button
      variant="ios"
      size="unstyled"
      key={appId}
      aria-label={APP_META[appId].label}
      onClick={(event) => launch(event.currentTarget, appId)}
      className="home-grid-app group flex flex-col items-center gap-1.5 rounded-none"
    >
      <div className="home-icon-press flex">
        <IosAppIcon
          appId={appId}
          badge={appId === "whatsapp" ? unread : undefined}
          dotBadge={appId === "files" && homeData.badgeApps.includes("files")}
        />
      </div>
      <span dir="auto" className="app-label max-w-[78px] truncate text-[12px] font-medium">
        {APP_META[appId].label}
      </span>
    </Button>
  );
  const renderSystemApp = (app: (typeof DECORATIVE_APPS)[number]) => (
    <Button
      key={app.id}
      variant="ios"
      size="unstyled"
      aria-label={app.label}
      data-testid={`home-app-${app.id}`}
      onClick={(event) => openSystem(event.currentTarget, app.id)}
      className="decorative-app flex flex-col items-center gap-1.5 rounded-none"
    >
      <SystemAppIcon id={app.id} clock={clock} />
      <span dir="auto" className="app-label text-[12px] font-medium">
        {app.label}
      </span>
    </Button>
  );
  const firstPageActive = homeData.activeApps.filter((appId) => !SECOND_PAGE.includes(appId));
  const firstPageSystem = DECORATIVE_APPS.filter((app) => !SECOND_PAGE.includes(app.id));
  const secondPageActive = homeData.activeApps.filter((appId) => SECOND_PAGE.includes(appId));
  const secondPageSystem = DECORATIVE_APPS.filter((app) => SECOND_PAGE.includes(app.id));
  return (
    <div
      dir="rtl"
      className="phone-home phone-safe-screen relative flex h-full w-full flex-col overflow-hidden text-foreground select-none"
    >
      <SerbWallpaper variant="home" />
      <div
        className="home-page relative z-10 min-h-0 flex-1 overflow-hidden pt-4"
        style={{ touchAction: "pan-y" }}
        onPointerDown={(event) => {
          swipe.current = { x: event.clientX, y: event.clientY, active: false };
          if ((event.target as Element).closest("button")) {
            pull.current = null;
            return;
          }
          pull.current = event.clientY;
          event.currentTarget.setPointerCapture?.(event.pointerId);
        }}
        onPointerMove={(event) => {
          const start = swipe.current;
          if (!start) return;
          const dx = event.clientX - start.x;
          const dy = event.clientY - start.y;
          if (!start.active && Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy))
            start.active = true;
          if (!start.active) return;
          // Rubber-band at the first and last page, like iOS.
          const atEdge = (page === 0 && dx < 0) || (page === PAGE_COUNT - 1 && dx > 0);
          setDragX(atEdge ? dx / 3 : dx);
        }}
        onPointerUp={(event) => {
          const start = swipe.current;
          swipe.current = null;
          const dragStart = pull.current;
          pull.current = null;
          if (start?.active) {
            const dx = event.clientX - start.x;
            const width = event.currentTarget.clientWidth || 1;
            if (Math.abs(dx) > Math.min(60, width * 0.18)) goTo(page + (dx > 0 ? 1 : -1));
            setDragX(0);
            swallowClick.current = true;
            setTimeout(() => {
              swallowClick.current = false;
            }, 0);
            return;
          }
          if (dragStart !== null && event.clientY - dragStart > 60) onOpenApp({ appId: "search" });
        }}
        onPointerCancel={() => {
          pull.current = null;
          swipe.current = null;
          setDragX(0);
        }}
        onClickCapture={(event) => {
          if (!swallowClick.current) return;
          event.stopPropagation();
          event.preventDefault();
        }}
      >
        <div
          className="home-pages flex h-full"
          data-page={page}
          style={{
            transform: `translateX(calc(${page * 100}% + ${dragX}px))`,
            transition: dragX === 0 ? "transform 380ms cubic-bezier(0.22, 1, 0.36, 1)" : "none",
          }}
        >
          <div
            className="home-screen-page h-full w-full shrink-0 px-6"
            data-testid="home-page-1"
            aria-label="الصفحة ١"
            inert={page !== 0}
          >
            {homeData.filesWidgetText.length > 0 && (
              <Button
                variant="ios"
                size="unstyled"
                data-testid="files-home-widget"
                aria-label={APP_META.files.label}
                onClick={(event) => launch(event.currentTarget, "files")}
                className="files-medium-widget mb-5 flex w-full items-center gap-3 rounded-[22px] p-4 text-right transition active:scale-[0.96]"
              >
                <IosAppIcon appId="files" size="sm" />
                <p
                  dir="auto"
                  data-testid="files-widget-text"
                  className="min-w-0 flex-1 whitespace-pre-line text-[14px] font-medium leading-6"
                >
                  {homeData.filesWidgetText}
                </p>
              </Button>
            )}
            <div className="home-icon-grid grid grid-cols-4 gap-x-3 gap-y-5">
              {firstPageActive.map(renderActiveApp)}
              {firstPageSystem.map(renderSystemApp)}
            </div>
          </div>
          <div
            className="home-screen-page h-full w-full shrink-0 px-6"
            data-testid="home-page-2"
            aria-label="الصفحة ٢"
            inert={page !== 1}
          >
            {/* Same height as the first page's widget, so this page's icons start on the
                same row as the first page's icons instead of up against the status bar. */}
            {homeData.filesWidgetText.length > 0 && (
              <div
                aria-hidden="true"
                data-testid="home-page-2-spacer"
                className="files-medium-widget invisible mb-5 w-full rounded-[22px] p-4"
              />
            )}
            <div className="home-icon-grid grid grid-cols-4 gap-x-3 gap-y-5">
              {secondPageActive.map(renderActiveApp)}
              {secondPageSystem.map(renderSystemApp)}
            </div>
          </div>
        </div>
      </div>
      <div className="relative z-10 flex shrink-0 flex-col items-center gap-2 pb-3 pt-2">
        <div className="flex h-2 items-center gap-2" data-testid="home-page-dots">
          {Array.from({ length: PAGE_COUNT }, (_, index) => (
            <button
              key={index}
              type="button"
              aria-label={`الصفحة ${index === 0 ? "١" : "٢"}`}
              aria-current={page === index ? "page" : undefined}
              onClick={() => goTo(index)}
              className={`h-1.5 w-1.5 rounded-full transition-colors ${page === index ? "bg-foreground" : "bg-foreground/35"}`}
            />
          ))}
        </div>
        <Button
          variant="ios"
          size="unstyled"
          className="home-search-pill ios-dock decorative-app flex items-center gap-1 rounded-full px-3 py-1 text-[12px]"
          aria-label="بحث"
          data-testid="home-search"
          onClick={(event) => openSystem(event.currentTarget, "search")}
        >
          <Search className="h-3 w-3" />
          <span>بحث</span>
        </Button>
      </div>
      <div className="relative z-10 mx-3 shrink-0 pb-1">
        <div className="home-dock ios-dock grid grid-cols-4 place-items-center rounded-[32px] px-3 py-4">
          {DECORATIVE_DOCK.map((app) => (
            <Button
              key={app.id}
              variant="ios"
              size="unstyled"
              aria-label={app.label}
              data-testid={`dock-app-${app.id}`}
              onClick={(event) => openSystem(event.currentTarget, app.id)}
              className="decorative-app rounded-[14px]"
            >
              <SystemAppIcon id={app.id} clock={clock} />
            </Button>
          ))}
        </div>
      </div>
    </div>
  );
}
