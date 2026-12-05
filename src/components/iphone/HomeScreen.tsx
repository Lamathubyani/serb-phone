import { useRef, useState } from "react";
import { Lock, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { APP_META, FINAL_NOTE, INITIAL_NOTES } from "@/data/sarabData";
import type { AppId, PhoneLaunchTarget } from "@/types/iphone";
import { IosAppIcon } from "./IosAppIcon";
import { SarabWallpaper } from "./SarabWallpaper";

interface HomeScreenProps {
  onOpenApp: (target: PhoneLaunchTarget) => void;
  visitedApps: AppId[];
  onOpenReveal: () => void;
}
const PAGE_ONE_APPS: AppId[] = ["camera", "files", "weather", "settings", "discord", "maps", "reminders", "whatsapp", "mail", "music"];
const PAGE_TWO_APPS: AppId[] = ["calendar", "clock"];
const DOCK_APPS: AppId[] = ["discord", "whatsapp", "photos", "notes"];

export function HomeScreen({ onOpenApp, visitedApps, onOpenReveal }: HomeScreenProps) {
  const [page, setPage] = useState<0 | 1>(0);
  const dragStartX = useRef<number | null>(null);
  const widgetNote = INITIAL_NOTES.find((note) => note.id === "cohort-8-prep");
  const appGrid = (apps: AppId[]) => (
    <div className="grid grid-cols-4 gap-x-3 gap-y-6">
      {apps.map((appId) => (
        <Button variant="ios" size="unstyled" key={appId} onClick={() => onOpenApp({ appId })} aria-label={APP_META[appId].label}
          className="group flex flex-col items-center gap-1.5 rounded-none">
          <div className="transition-transform duration-200 group-hover:scale-105 group-active:scale-90"><IosAppIcon appId={appId} badge={APP_META[appId].badge} /></div>
          <span className="app-label max-w-[78px] truncate text-[12px] font-medium">{APP_META[appId].label}</span>
        </Button>
      ))}
    </div>
  );
  return (
    <div dir="rtl" className="phone-home relative flex h-full w-full flex-col overflow-hidden pt-[72px] pb-9 text-foreground select-none"
      onPointerDown={(event) => { dragStartX.current = event.clientX; }}
      onPointerUp={(event) => {
        if (dragStartX.current === null) return;
        const dx = event.clientX - dragStartX.current;
        dragStartX.current = null;
        if (dx > 45 && page === 0) setPage(1);
        else if (dx < -45 && page === 1) setPage(0);
      }}>
      <SarabWallpaper variant="home" />
      <div key={page} className="home-page relative z-10 min-h-0 flex-1 px-6">
        {page === 0 ? (
          <>
            <div className="mb-7 grid grid-cols-4 gap-3">
              <Button variant="ios" size="unstyled" onClick={() => onOpenApp({ appId: "notes" })} aria-label="ملاحظات سعود"
                className="notes-widget col-span-2 flex h-[164px] flex-col items-stretch justify-start overflow-hidden rounded-[24px] text-right">
                <span className="flex h-9 shrink-0 items-center px-3 text-[12px] font-semibold">الملاحظات</span>
                <div className="min-h-0 px-3 pt-3">
                  <p className="text-[15px] font-semibold leading-6">{widgetNote?.title}</p>
                  <p className="mt-1 line-clamp-3 text-[12px] leading-5 text-widget-muted">{widgetNote?.preview}</p>
                </div>
              </Button>
              <div className="col-span-2 grid grid-cols-2 content-between gap-y-4 pb-1">
                {(["calendar", "clock", "notes", "photos"] as AppId[]).map((appId) => (
                  <Button variant="ios" size="unstyled" key={appId} aria-label={APP_META[appId].label} onClick={() => onOpenApp({ appId })} className="flex flex-col gap-1.5 rounded-none">
                    <IosAppIcon appId={appId} /><span className="app-label text-[12px]">{APP_META[appId].label}</span>
                  </Button>
                ))}
              </div>
            </div>
            {appGrid(PAGE_ONE_APPS)}
          </>
        ) : (
          <>
            <Button variant="ios" size="unstyled" onClick={onOpenReveal} className="notes-widget mb-7 flex min-h-[164px] w-full flex-col items-stretch justify-start overflow-hidden rounded-[24px] text-right">
              <span className="flex h-9 items-center gap-2 px-4 text-[12px] font-semibold"><Lock className="h-3.5 w-3.5" />الملاحظات</span>
              <span className="px-4 pt-4 text-[18px] font-semibold">{FINAL_NOTE.title}</span>
              <span className="px-4 pt-2 text-[13px] text-widget-muted">{FINAL_NOTE.preview}</span>
            </Button>
            {appGrid(PAGE_TWO_APPS)}
            <span className="sr-only">{visitedApps.length} / 14</span>
          </>
        )}
      </div>
      <div className="relative z-10 flex h-12 shrink-0 items-center justify-center gap-2">
        <Search className="h-3 w-3 text-foreground/60" />
        {([0, 1] as const).map((idx) => (
          <Button variant="ios" size="unstyled" key={idx} aria-label={idx === 0 ? "الصفحة الأولى" : "الصفحة الثانية"} aria-current={page === idx ? "page" : undefined} onClick={() => setPage(idx)} className="h-7 w-5 rounded-full">
            <span className={`h-[6px] w-[6px] rounded-full ${page === idx ? "bg-foreground" : "bg-foreground/35"}`} />
          </Button>
        ))}
      </div>
      <div className="relative z-10 mx-3 shrink-0">
        <div className="ios-dock grid grid-cols-4 place-items-center rounded-[32px] px-3 py-4">
          {DOCK_APPS.map((appId) => (
            <Button variant="ios" size="unstyled" key={appId} aria-label={APP_META[appId].label} onClick={() => onOpenApp({ appId })} className="rounded-[14px] transition-transform duration-200 active:scale-90">
              <IosAppIcon appId={appId} badge={APP_META[appId].badge} />
            </Button>
          ))}
        </div>
      </div>
    </div>
  );
}
