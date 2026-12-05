import { Button } from "@/components/ui/button";
import { APP_META, DOCK_APPS, HOME_APPS } from "@/data/serbData";
import type { AppId, PhoneLaunchTarget } from "@/types/iphone";
import { IosAppIcon } from "./IosAppIcon";
import { SerbWallpaper } from "./SerbWallpaper";

interface HomeScreenProps {
  onOpenApp: (target: PhoneLaunchTarget) => void;
  visitedApps: AppId[];
  onOpenReveal: () => void;
}

export function HomeScreen({ onOpenApp, visitedApps }: HomeScreenProps) {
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
        <div className="grid grid-cols-4 gap-x-3 gap-y-6">
          {HOME_APPS.map((appId) => (
            <Button
              variant="ios"
              size="unstyled"
              key={appId}
              onClick={() => onOpenApp({ appId })}
              aria-label={APP_META[appId].label}
              className="group flex flex-col items-center gap-1.5 rounded-none"
            >
              <div className="transition-transform duration-200 group-hover:scale-105 group-active:scale-90">
                <IosAppIcon appId={appId} />
              </div>
              <span dir="auto" className="app-label max-w-[78px] truncate text-[12px] font-medium">
                {APP_META[appId].label}
              </span>
            </Button>
          ))}
        </div>
        <span className="sr-only">{visitedApps.length} / {HOME_APPS.length}</span>
      </div>
      <div className="relative z-10 mx-3 shrink-0">
        <div className="ios-dock grid grid-cols-4 place-items-center rounded-[32px] px-3 py-4">
          {DOCK_APPS.map((appId) => (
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
    </div>
  );
}
