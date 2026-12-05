import type { AppId } from "@/types/iphone";

interface IosAppIconProps {
  appId: AppId;
  size?: "sm" | "md" | "lg";
  badge?: number | undefined;
}

const SIZE_CLASS: Record<NonNullable<IosAppIconProps["size"]>, string> = {
  sm: "h-9 w-9 rounded-[9px]",
  md: "h-[58px] w-[58px] rounded-[14px]",
  lg: "h-16 w-16 rounded-[16px]",
};

export function IosAppIcon({ appId, size = "md", badge }: IosAppIconProps) {
  const box = SIZE_CLASS[size];

  return (
    <div className="relative inline-flex select-none">
      <div
        className={`${box} relative flex items-center justify-center overflow-hidden shadow-md ring-1 ring-foreground/15`}
      >
        {renderGlyph(appId)}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-foreground/16 via-transparent to-hardware/15" />
      </div>
      {badge !== undefined && badge > 0 && (
        <span className="font-display absolute -top-1.5 -left-1.5 flex h-[19px] min-w-[19px] items-center justify-center rounded-full bg-ios-red px-1 text-[11px] font-bold text-foreground shadow-md ring-1 ring-hardware/20 tabular-nums">
          {badge}
        </span>
      )}
    </div>
  );
}

function renderGlyph(appId: AppId) {
  switch (appId) {
    case "discord":
      return (
        <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-discord-icon-top to-discord-icon-base">
          <svg viewBox="0 0 24 24" className="h-[62%] w-[62%] fill-icon-paper" aria-hidden="true">
            <path d="M20.317 4.37a19.79 19.79 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
          </svg>
        </div>
      );

    case "whatsapp":
      return (
        <div className="flex h-full w-full items-center justify-center bg-gradient-to-b from-chat-icon-top to-chat-icon-base">
          <svg viewBox="0 0 32 32" className="h-[66%] w-[66%] fill-icon-paper" aria-hidden="true">
            <path d="M16 4C9.4 4 4 9.2 4 15.6c0 2.4.8 4.7 2.1 6.6L4.6 28l6-1.6c1.7.9 3.5 1.4 5.4 1.4 6.6 0 12-5.2 12-11.6S22.6 4 16 4zm6.4 16.4c-.3.8-1.6 1.5-2.3 1.6-.6.1-1.4.2-4.6-1.1-3.9-1.6-6.3-5.6-6.5-5.9-.2-.3-1.5-2-1.5-3.8 0-1.8.9-2.7 1.3-3.1.3-.4.8-.5 1.1-.5h.8c.3 0 .6.1.9.8.3.8 1.1 2.7 1.2 2.9.1.2.2.5 0 .8-.1.3-.2.5-.4.7-.2.2-.4.5-.6.7-.2.2-.4.4-.2.8.2.4 1 1.7 2.2 2.7 1.5 1.3 2.8 1.7 3.2 1.9.4.2.6.1.9-.1.3-.3 1-1.2 1.3-1.6.3-.4.6-.3 1-.2.4.1 2.5 1.2 2.9 1.4.4.2.7.3.8.5.1.2.1 1-.2 1.8z" />
          </svg>
        </div>
      );

    case "photos":
      return (
        <div className="flex h-full w-full items-center justify-center bg-gradient-to-b from-icon-paper to-icon-paper-shade">
          <svg viewBox="0 0 64 64" className="h-[80%] w-[80%]" aria-hidden="true">
            {[
              { rot: 0, fill: "var(--petal-orange)" },
              { rot: 45, fill: "var(--petal-yellow)" },
              { rot: 90, fill: "var(--petal-green)" },
              { rot: 135, fill: "var(--petal-aqua)" },
              { rot: 180, fill: "var(--petal-blue)" },
              { rot: 225, fill: "var(--petal-indigo)" },
              { rot: 270, fill: "var(--petal-purple)" },
              { rot: 315, fill: "var(--petal-pink)" },
            ].map((p) => (
              <rect
                key={p.rot}
                x="26"
                y="8"
                width="12"
                height="22"
                rx="6"
                fill={p.fill}
                opacity="0.86"
                transform={`rotate(${p.rot} 32 32)`}
              />
            ))}
          </svg>
        </div>
      );

    case "camera":
      return (
        <div className="flex h-full w-full items-center justify-center bg-gradient-to-b from-icon-silver to-icon-metal">
          <svg viewBox="0 0 64 64" className="h-[74%] w-[74%]" aria-hidden="true">
            <path
              d="M12 21h9l3.5-5h15L43 21h9a4 4 0 0 1 4 4v23a4 4 0 0 1-4 4H12a4 4 0 0 1-4-4V25a4 4 0 0 1 4-4z"
              fill="var(--icon-charcoal)"
            />
            <circle cx="32" cy="36" r="10.5" fill="var(--icon-graphite)" stroke="var(--icon-silver)" strokeWidth="2.5" />
            <circle cx="32" cy="36" r="6" fill="var(--icon-lens)" />
            <circle cx="29.5" cy="33.5" r="2" fill="var(--icon-sky)" opacity="0.7" />
            <circle cx="46" cy="27" r="2.2" fill="var(--petal-yellow)" />
          </svg>
        </div>
      );

    case "notes":
      return (
        <div className="flex h-full w-full flex-col bg-icon-notes-paper">
          <div className="h-[29%] w-full bg-gradient-to-b from-icon-notes-top to-icon-notes-base" />
          <div className="flex flex-1 flex-col justify-evenly px-2 py-1.5">
            <div className="h-[1.5px] w-full bg-icon-rule" />
            <div className="h-[1.5px] w-full bg-icon-rule" />
            <div className="h-[1.5px] w-[75%] bg-icon-rule" />
          </div>
        </div>
      );

    case "calendar":
      return (
        <div className="flex h-full w-full flex-col items-center justify-center bg-icon-paper text-icon-ink">
          <span className="text-[8.5px] font-bold text-icon-alert leading-none">
            السبت
          </span>
          <span className="font-display text-[26px] font-light leading-none text-icon-ink mt-0.5 tabular-nums">
            ٥
          </span>
        </div>
      );

    case "reminders":
      return (
        <div className="flex h-full w-full flex-col justify-center gap-[5px] bg-icon-paper px-2.5">
          {[
            { dot: "bg-icon-link" },
            { dot: "bg-icon-alert" },
            { dot: "bg-icon-orange" },
          ].map((row, idx) => (
            <div key={idx} className="flex items-center gap-1.5">
              <span className={`h-[7px] w-[7px] shrink-0 rounded-full ${row.dot}`} />
              <span className="h-[2.5px] flex-1 rounded-full bg-icon-rule" />
            </div>
          ))}
        </div>
      );

    case "clock":
      return (
        <div className="flex h-full w-full items-center justify-center bg-icon-charcoal">
          <svg viewBox="0 0 64 64" className="h-[84%] w-[84%]" aria-hidden="true">
            <circle cx="32" cy="32" r="27" fill="var(--icon-paper)" />
            <line x1="32" y1="32" x2="32" y2="15" stroke="var(--icon-ink)" strokeWidth="3" strokeLinecap="round" />
            <line x1="32" y1="32" x2="44" y2="38" stroke="var(--icon-ink)" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="32" y1="32" x2="21" y2="41" stroke="var(--icon-orange)" strokeWidth="1.5" strokeLinecap="round" />
            <circle cx="32" cy="32" r="2.6" fill="var(--icon-orange)" />
          </svg>
        </div>
      );

    case "music":
      return (
        <div className="flex h-full w-full items-center justify-center bg-gradient-to-b from-icon-music-top to-icon-music-base">
          <svg viewBox="0 0 24 24" className="h-[58%] w-[58%] fill-icon-paper" aria-hidden="true">
            <path d="M19 3v12.55A3.5 3.5 0 1 1 17 12.4V7.3l-8 1.6v7.65A3.5 3.5 0 1 1 7 13.4V6.2c0-.48.34-.9.82-.98l10-2A1 1 0 0 1 19 4.2V3z" />
          </svg>
        </div>
      );

    case "files":
      return (
        <div className="flex h-full w-full items-center justify-center bg-icon-paper">
          <svg viewBox="0 0 64 64" className="h-[74%] w-[74%]" aria-hidden="true">
            <path d="M10 18a5 5 0 0 1 5-5h11l5 5h18a5 5 0 0 1 5 5v24a5 5 0 0 1-5 5H15a5 5 0 0 1-5-5V18z" fill="var(--icon-folder)" />
            <rect x="10" y="23" width="44" height="29" rx="5" fill="var(--icon-sky)" />
          </svg>
        </div>
      );

    case "settings":
      return (
        <div className="flex h-full w-full items-center justify-center bg-gradient-to-b from-icon-rule to-icon-steel">
          <svg viewBox="0 0 64 64" className="h-[76%] w-[76%]" aria-hidden="true">
            <circle cx="32" cy="32" r="21" fill="none" stroke="var(--icon-gear)" strokeWidth="6" strokeDasharray="6 4" />
            <circle cx="32" cy="32" r="14" fill="var(--icon-gear-inner)" stroke="var(--icon-silver)" strokeWidth="2.5" />
            <circle cx="32" cy="32" r="6" fill="var(--icon-metal)" />
          </svg>
        </div>
      );

    case "weather":
      return (
        <div className="flex h-full w-full items-center justify-center bg-gradient-to-b from-icon-weather-top via-icon-weather-mid to-icon-weather-base">
          <svg viewBox="0 0 64 64" className="h-[76%] w-[76%]" aria-hidden="true">
            <circle cx="40" cy="23" r="10.5" fill="var(--petal-yellow)" />
            <path
              d="M19 46h25a9 9 0 0 0 1.4-17.9A12 12 0 0 0 22 25.5a9.5 9.5 0 0 0-3 20.5z"
              fill="var(--icon-paper)"
              opacity="0.95"
            />
          </svg>
        </div>
      );

    case "maps":
      return (
        <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-icon-map-paper">
          <div className="absolute inset-0 icon-map-background" />
          <div className="absolute inset-y-0 left-[44%] w-2.5 bg-icon-paper" />
          <div className="absolute inset-x-0 top-[46%] h-2.5 bg-icon-paper" />
          <div className="relative z-10 flex h-7 w-7 items-center justify-center rounded-full bg-petal-blue shadow-md ring-2 ring-foreground">
            <svg viewBox="0 0 24 24" className="h-4 w-4 fill-icon-paper" aria-hidden="true">
              <path d="M12 3l7 16-7-3.5L5 19 12 3z" />
            </svg>
          </div>
        </div>
      );

    case "mail":
      return (
        <div className="flex h-full w-full items-center justify-center bg-gradient-to-b from-icon-mail-top to-icon-mail-base">
          <svg viewBox="0 0 64 64" className="h-[68%] w-[68%]" aria-hidden="true">
            <rect x="8" y="16" width="48" height="32" rx="4" fill="var(--icon-paper)" />
            <path d="M10 18l22 17 22-17" fill="none" stroke="var(--icon-mail-base)" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      );
  }
}