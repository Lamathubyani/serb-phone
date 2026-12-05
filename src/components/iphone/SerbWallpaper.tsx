interface SerbWallpaperProps {
  dimmed?: boolean;
  variant?: "lock" | "home";
  wallpaperText?: string;
}

export function SerbWallpaper({
  dimmed = false,
  variant = "home",
  wallpaperText = "",
}: SerbWallpaperProps) {
  return (
    <div
      aria-hidden="true"
      data-wallpaper={variant}
      className="serb-wallpaper-bg pointer-events-none absolute inset-0 overflow-hidden select-none"
    >
      {wallpaperText.length > 0 && (
        <div className="absolute inset-0 flex items-center justify-center px-6">
          <p
            dir="auto"
            data-testid="lock-wallpaper-text"
            className="font-display whitespace-pre-wrap text-center text-[76px] font-bold leading-[1.08] tracking-tight text-foreground/[0.08]"
          >
            {wallpaperText}
          </p>
        </div>
      )}
      {dimmed && <div className="absolute inset-0 bg-background/35 backdrop-blur-[2px]" />}
    </div>
  );
}