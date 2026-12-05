import { X } from "lucide-react";
import type { BannerNotification } from "@/types/iphone";
import { IosAppIcon } from "./IosAppIcon";

interface NotificationBannerProps {
  notification: BannerNotification | null;
  onTap: (notification: BannerNotification) => void;
  onDismiss: () => void;
}

export function NotificationBanner({
  notification,
  onTap,
  onDismiss,
}: NotificationBannerProps) {
  if (!notification) return null;

  return (
    <div
      className="animate-ios-notif pointer-events-auto absolute inset-x-3 z-40"
      style={{ top: "calc(var(--phone-top-inset) + 4px)" }}
    >
      <div className="flex items-center gap-2.5 rounded-[22px] border border-white/18 bg-[oklch(0.16_0.022_276_/_92%)] p-2.5 shadow-[0_18px_40px_rgba(0,0,0,0.72)] backdrop-blur-2xl">
        <button
          type="button"
          onClick={() => onTap(notification)}
          className="flex min-w-0 flex-1 items-center gap-2.5 text-right"
        >
          <IosAppIcon appId={notification.appId} size="sm" />
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <span dir="auto" className="truncate text-[12.5px] font-bold text-white">
                {notification.appLabel} — {notification.title}
              </span>
              {notification.timeLabel && (
                <span dir="auto" className="shrink-0 text-[10.5px] text-white/60">
                  {notification.timeLabel}
                </span>
              )}
            </div>
            <p dir="auto" className="mt-0.5 line-clamp-2 text-[11.5px] leading-snug text-white/90">
              {notification.body}
            </p>
          </div>
        </button>
        <button
          type="button"
          aria-label="إغلاق الإشعار"
          onClick={onDismiss}
          className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/10 text-white/70 transition hover:bg-white/20 hover:text-white"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}