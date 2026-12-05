interface SarabWallpaperProps {
  dimmed?: boolean;
  variant?: "lock" | "home";
}

export function SarabWallpaper({ dimmed = false, variant = "home" }: SarabWallpaperProps) {
  return (
    <div aria-hidden="true" data-wallpaper={variant} className="sarab-wallpaper-bg pointer-events-none absolute inset-0 overflow-hidden select-none">
      {dimmed && <div className="absolute inset-0 bg-background/35 backdrop-blur-[2px]" />}
    </div>
  );
}
