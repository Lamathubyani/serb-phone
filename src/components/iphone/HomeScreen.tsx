import { useRef } from "react";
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
  return (
    <div
      dir="rtl"
      className="phone-home phone-safe-screen relative flex h-full w-full flex-col overflow-hidden text-foreground select-none"
    >
      <SerbWallpaper variant="home" />
      <div
        className="home-page relative z-10 min-h-0 flex-1 px-6 pt-4"
        onPointerDown={(event) => {
          if ((event.target as Element).closest("button")) {
            pull.current = null;
            return;
          }
          pull.current = event.clientY;
          event.currentTarget.setPointerCapture?.(event.pointerId);
        }}
        onPointerUp={(event) => {
          const start = pull.current;
          pull.current = null;
          if (start !== null && event.clientY - start > 60) onOpenApp({ appId: "search" });
        }}
        onPointerCancel={() => {
          pull.current = null;
        }}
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
          {homeData.activeApps.map((appId) => (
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
          ))}
          {DECORATIVE_APPS.map((app) => (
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
          ))}
        </div>
      </div>
      <div className="relative z-10 flex shrink-0 flex-col items-center gap-2 pb-3 pt-2">
        <div className="flex h-2 items-center gap-2" aria-hidden="true">
          <span className="h-1.5 w-1.5 rounded-full bg-foreground" />
          <span className="h-1.5 w-1.5 rounded-full bg-foreground/35" />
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
