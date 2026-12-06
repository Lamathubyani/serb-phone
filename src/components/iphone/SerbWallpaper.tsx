import wallpaperUrl from "@/assets/serb-wallpaper.webp";
import lockWallpaperUrl from "@/assets/serb-wallpaper-lock.webp";

interface SerbWallpaperProps {
  dimmed?: boolean;
  variant?: "lock" | "home";
}

export function SerbWallpaper({ dimmed = false, variant = "home" }: SerbWallpaperProps) {
  return (
    <div
      aria-hidden="true"
      data-wallpaper={variant}
      className="serb-wallpaper-bg pointer-events-none absolute inset-0 overflow-hidden select-none"
      style={{ backgroundImage: `url("${variant === "lock" ? lockWallpaperUrl : wallpaperUrl}")` }}
    >
      {dimmed && <div className="absolute inset-0 bg-background/35 backdrop-blur-[2px]" />}
    </div>
  );
}
