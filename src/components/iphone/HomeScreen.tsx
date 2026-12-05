import { Button } from "@/components/ui/button";
import { APP_META, HOME_DATA } from "@/data/serbData";
import type { AppId, ParsedHomeData, PhoneLaunchTarget } from "@/types/iphone";
import { IosAppIcon } from "./IosAppIcon";
import { SerbWallpaper } from "./SerbWallpaper";

const DOCK_CANDIDATES: readonly AppId[] = ["whatsapp", "discord", "notes", "photos"];

interface HomeScreenProps {
  onOpenApp: (target: PhoneLaunchTarget) => void;
  visitedApps: AppId[];
  onOpenReveal: () => void;
  homeData?: ParsedHomeData;
}

export function HomeScreen({ onOpenApp, visitedApps, homeData = HOME_DATA }: HomeScreenProps) {
  const activeApps = homeData.activeApps;
  const dockApps = DOCK_CANDIDATES.filter((appId) => activeApps.includes(appId));

  return (
    <div
      dir="rtl"
      className="phone-home relative flex h-full w-full flex-col overflow-hidden text-foreground select-none"
      style={{
        paddingTop: "calc(var(--phone-top-inset) + 20px)",
        paddingBottom: "calc(var(--phone-bottom-inset) + 12px)",
        paddingLeft: "var(--phone-left-inset)",
        paddingRight: "var(--phone-right-inset)",
      }}
    >
      <SerbWallpaper variant="home" />
      <div className="home-page relative z-10 min-h-0 flex-1 px-6">
        {homeData.filesWidgetText.length > 0 && (
          <Button
            variant="ios"
            size="unstyled"
            data-testid="files-home-widget"
            aria-label={APP_META.files.label}
            onClick={() => onOpenApp({ appId: "files" })}
            className="ios-glass mb-6 flex min-h-[124px] w-full flex-col justify-between rounded-[24px] p-4 text-right shadow-lg transition hover:brightness-110 active:scale-[0.98]"
          >
            <div className="flex w-full items-start justify-between gap-3">
              <p
                dir="auto"
                data-testid="files-widget-text"
                className="min-w-0 flex-1 whitespace-pre-wrap text-[14.5px] font-medium leading-[1.6] text-foreground"
              >
                {homeData.filesWidgetText}
              </p>
              <div className="shrink-0 opacity-90" aria-hidden="true">
                <IosAppIcon appId="files" size="sm" />
              </div>
            </div>
          </Button>
        )}
        <div className="grid grid-cols-4 gap-x-3 gap-y-6">
          {activeApps.map((appId) => (
            <Button
              variant="ios"
              size="unstyled"
              key={appId}
              onClick={() => onOpenApp({ appId })}
              aria-label={APP_META[appId].label}
              className="group flex flex-col items-center gap-1.5 rounded-none"
            >
              <div className="transition-transform duration-200 group-hover:scale-105 group-active:scale-90">
                <IosAppIcon appId={appId} dotBadge={homeData.badgeApps.includes(appId)} />
              </div>
              <span dir="auto" className="app-label max-w-[78px] truncate text-[12px] font-medium">
                {APP_META[appId].label}
              </span>
            </Button>
          ))}
        </div>
        <span className="sr-only">{visitedApps.length} / {activeApps.length}</span>
      </div>
      {dockApps.length > 0 && (
        <div className="relative z-10 mx-3 shrink-0">
          <div className="ios-dock grid grid-cols-4 place-items-center rounded-[32px] px-3 py-4">
            {dockApps.map((appId) => (
              <Button
                variant="ios"
                size="unstyled"
                key={appId}
                aria-label={APP_META[appId].label}
                onClick={() => onOpenApp({ appId })}
                className="rounded-[14px] transition-transform duration-200 active:scale-90"
              >
                <IosAppIcon appId={appId} />
              </Button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
