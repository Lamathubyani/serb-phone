import type { AppId } from "@/types/iphone";
import { IconArtwork } from "./IconArtwork";
import { arabicDigits } from "@/lib/messageTime";

interface IosAppIconProps {
  appId: AppId;
  size?: "sm" | "md" | "lg";
  badge?: number | undefined;
  dotBadge?: boolean | undefined;
}

const SIZE_CLASS: Record<NonNullable<IosAppIconProps["size"]>, string> = {
  sm: "h-9 w-9 rounded-[9px]",
  md: "h-[58px] w-[58px] rounded-[14px]",
  lg: "h-16 w-16 rounded-[16px]",
};

export function IosAppIcon({ appId, size = "md", badge, dotBadge }: IosAppIconProps) {
  const box = SIZE_CLASS[size];

  return (
    <div className="relative inline-flex select-none">
      <div
        className={`${box} ios-icon-artwork relative flex items-center justify-center overflow-hidden`}
      >
        <IconArtwork id={appId} />
      </div>
      {badge !== undefined && badge > 0 ? (
        <span
          data-testid={`badge-count-${appId}`}
          className="font-display absolute -top-1.5 -left-1.5 flex h-[19px] min-w-[19px] items-center justify-center rounded-full bg-ios-red px-1 text-[11px] font-bold text-foreground shadow-md ring-1 ring-hardware/20 tabular-nums"
        >
          {arabicDigits(badge)}
        </span>
      ) : dotBadge ? (
        <span
          data-testid={`badge-dot-${appId}`}
          className="font-display absolute -top-1.5 -left-1.5 flex h-[19px] min-w-[19px] items-center justify-center rounded-full bg-ios-red px-1 text-[11px] font-bold text-foreground shadow-md ring-1 ring-hardware/20 tabular-nums"
        >
          {arabicDigits(1)}
        </span>
      ) : null}
    </div>
  );
}
