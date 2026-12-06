import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { BannerNotification } from "@/types/iphone";
import { IosAppIcon } from "./IosAppIcon";
import { useExitingBanner } from "@/lib/phoneMotion";

interface NotificationBannerProps {
  notification: BannerNotification | null;
  onTap: (notification: BannerNotification) => void;
  onDismiss: () => void;
}

export function NotificationBanner({ notification: current, onTap, onDismiss }: NotificationBannerProps) {
  const { displayed: notification, exiting } = useExitingBanner(current);
  if (!notification) return null;

  return (
    <div
      className={`file-notification-position ${exiting ? "banner-exit pointer-events-none" : "animate-ios-notif pointer-events-auto"} absolute inset-x-3 z-40`}
      data-testid="file-notification"
    >
      <div className="lock-notification flex items-center gap-2.5 rounded-[22px] p-2.5 backdrop-blur-2xl">
        <Button
          variant="ios"
          size="unstyled"
          type="button"
          onClick={() => onTap(notification)}
          className="flex min-w-0 flex-1 items-center gap-2.5 text-right"
        >
          <IosAppIcon appId={notification.appId} size="sm" />
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              {notification.appLabel && (
                <span dir="auto" className="text-[12.5px] font-bold text-foreground">
                  {notification.appLabel}
                </span>
              )}
              {notification.title && (
                <span
                  dir="auto"
                  className="whitespace-pre-wrap text-[12.5px] font-bold text-foreground"
                >
                  {notification.title}
                </span>
              )}
              {notification.timeLabel && (
                <span dir="auto" className="shrink-0 text-[10.5px] text-muted-foreground">
                  {notification.timeLabel}
                </span>
              )}
            </div>
            <p
              dir="auto"
              className="mt-0.5 whitespace-pre-wrap break-words text-[11.5px] leading-snug text-foreground"
            >
              {notification.body}
            </p>
          </div>
        </Button>
        <Button
          variant="ios"
          size="unstyled"
          type="button"
          aria-label="إغلاق الإشعار"
          onClick={onDismiss}
          className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-foreground/10 text-muted-foreground transition hover:bg-foreground/20 hover:text-foreground"
        >
          <X className="h-3.5 w-3.5" />
        </Button>
      </div>
    </div>
  );
}
