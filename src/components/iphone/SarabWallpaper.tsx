import sarabLogoLight from "@/assets/sarab-logo-light.png.asset.json";

interface SarabWallpaperProps {
  dimmed?: boolean;
  variant?: "lock" | "home";
}

export function SarabWallpaper({ dimmed = false, variant = "home" }: SarabWallpaperProps) {
  return (
    <div className="sarab-wallpaper-bg pointer-events-none absolute inset-0 overflow-hidden select-none">
      {/* Subtle AI neural-lattice grid */}
      <svg
        className="absolute inset-0 h-full w-full opacity-[0.14]"
        viewBox="0 0 393 852"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <defs>
          <pattern id="sarab-grid" width="36" height="36" patternUnits="userSpaceOnUse">
            <path d="M 36 0 L 0 0 0 36" fill="none" stroke="white" strokeOpacity="0.16" strokeWidth="0.6" />
            <circle cx="0" cy="0" r="1" fill="#38BDF8" fillOpacity="0.45" />
          </pattern>
          <radialGradient id="sarab-mask-grad" cx="50%" cy="44%" r="54%">
            <stop offset="0%" stopColor="white" stopOpacity="1" />
            <stop offset="100%" stopColor="white" stopOpacity="0" />
          </radialGradient>
          <mask id="sarab-grid-mask">
            <rect width="393" height="852" fill="url(#sarab-mask-grad)" />
          </mask>
        </defs>
        <rect width="393" height="852" fill="url(#sarab-grid)" mask="url(#sarab-grid-mask)" />
        {/* Delicate orbit arcs */}
        <circle cx="196" cy="365" r="124" fill="none" stroke="#8B5CF6" strokeOpacity="0.24" strokeWidth="0.9" strokeDasharray="3 7" />
        <circle cx="196" cy="365" r="168" fill="none" stroke="#38BDF8" strokeOpacity="0.16" strokeWidth="0.7" />
      </svg>

      {/* Ambient color halos echoing the SARAB pixel cube */}
      <div className="animate-sarab-float absolute top-[24%] left-1/2 h-52 w-52 -translate-x-1/2 rounded-full bg-sarab-violet/25 blur-3xl" />
      <div className="absolute top-[36%] left-[12%] h-36 w-36 rounded-full bg-sarab-cyan/20 blur-3xl" />
      <div className="absolute top-[38%] right-[10%] h-36 w-36 rounded-full bg-sarab-coral/15 blur-3xl" />

      {/* Original SARAB Logo — exact proportions preserved */}
      <div
        className={`absolute inset-x-0 flex flex-col items-center justify-center transition-all duration-500 ${
          variant === "lock" ? "top-[31%] opacity-95" : "top-[44%] opacity-30"
        }`}
      >
        <img
          src={sarabLogoLight.url}
          alt="شعار مجتمع سرب"
          className={`${
            variant === "lock" ? "w-[228px]" : "w-[205px]"
          } h-auto object-contain drop-shadow-[0_14px_34px_oklch(0.55_0.18_292_/_45%)]`}
        />
        {variant === "lock" && (
          <span className="mt-2.5 text-[10px] font-medium tracking-[0.28em] text-white/55 uppercase font-display">
            AI COMMUNITY · RIYADH
          </span>
        )}
      </div>

      {dimmed && <div className="absolute inset-0 bg-black/35 backdrop-blur-[2px]" />}
    </div>
  );
}