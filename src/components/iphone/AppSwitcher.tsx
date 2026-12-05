import { X } from "lucide-react";
import { APP_META } from "@/data/sarabData";
import type { AppId } from "@/types/iphone";
import { IosAppIcon } from "./IosAppIcon";
import { SarabWallpaper } from "./SarabWallpaper";

interface AppSwitcherProps {
  recentApps: AppId[];
  onSelectApp: (appId: AppId) => void;
  onDismissApp: (appId: AppId) => void;
  onClose: () => void;
}

export function AppSwitcher({
  recentApps,
  onSelectApp,
  onDismissApp,
  onClose,
}: AppSwitcherProps) {
  return (
    <div
      className="relative flex h-full w-full flex-col justify-between overflow-hidden pt-16 pb-8 text-white"
      onClick={onClose}
    >
      <SarabWallpaper dimmed variant="home" />

      <div className="relative z-10 flex items-center justify-between px-6">
        <h2 className="text-[15px] font-semibold text-white/90">التطبيقات المفتوحة</h2>
        <button
          type="button"
          onClick={onClose}
          className="rounded-full bg-white/15 px-3 py-1 text-[12px] font-medium text-white hover:bg-white/25"
        >
          الشاشة الرئيسية
        </button>
      </div>

      {recentApps.length === 0 ? (
        <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-6 text-center">
          <p className="text-[14px] text-white/75">لا توجد تطبيقات مفتوحة حالياً</p>
          <p className="mt-1 text-[12px] text-white/50">افتح أي تطبيق ثم اسحب للأعلى للتبديل بينها</p>
        </div>
      ) : (
        <div
          className="no-scrollbar relative z-10 flex flex-1 items-center gap-4 overflow-x-auto px-6 py-4"
          onClick={(e) => e.stopPropagation()}
        >
          {recentApps.map((appId) => {
            const meta = APP_META[appId];
            return (
              <div
                key={appId}
                className="flex h-[430px] w-[220px] shrink-0 flex-col gap-2"
              >
                <div className="flex items-center justify-between px-1">
                  <div className="flex items-center gap-2">
                    <IosAppIcon appId={appId} size="sm" />
                    <span className="text-[13px] font-semibold">{meta.label}</span>
                  </div>
                  <button
                    type="button"
                    aria-label={`إغلاق ${meta.label}`}
                    onClick={() => onDismissApp(appId)}
                    className="flex h-6 w-6 items-center justify-center rounded-full bg-white/15 text-white/80 hover:bg-ios-red hover:text-white"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectApp(appId)}
                  className="ios-glass flex flex-1 flex-col justify-between rounded-[28px] p-5 text-right transition hover:scale-[1.02] active:scale-[0.98]"
                >
                  <div className="flex items-center justify-between">
                    <span className="rounded-full bg-white/12 px-2.5 py-0.5 text-[10px] font-medium text-white/80">
                      نشط
                    </span>
                    <IosAppIcon appId={appId} size="md" />
                  </div>
                  <div>
                    <p className="text-[16px] font-bold text-white">{meta.previewTitle}</p>
                    <p className="mt-1.5 text-[12px] leading-relaxed text-white/75">
                      {meta.previewSub}
                    </p>
                  </div>
                  <div className="h-1.5 w-16 self-center rounded-full bg-white/30" />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}