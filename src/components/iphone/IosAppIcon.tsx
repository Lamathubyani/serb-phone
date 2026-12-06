import type { AppId } from "@/types/iphone";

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
        className={`${box} relative flex items-center justify-center overflow-hidden shadow-md ring-1 ring-foreground/15`}
      >
        {renderGlyph(appId)}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-foreground/16 via-transparent to-hardware/15" />
      </div>
      {badge !== undefined && badge > 0 ? (
        <span
          data-testid={`badge-count-${appId}`}
          className="font-display absolute -top-1.5 -left-1.5 flex h-[19px] min-w-[19px] items-center justify-center rounded-full bg-ios-red px-1 text-[11px] font-bold text-foreground shadow-md ring-1 ring-hardware/20 tabular-nums"
        >
          {badge}
        </span>
      ) : dotBadge ? (
        <span
          data-testid={`badge-dot-${appId}`}
          aria-hidden="true"
          className="absolute -top-1 -left-1 h-3.5 w-3.5 rounded-full bg-ios-red shadow-md ring-2 ring-hardware/45"
        />
      ) : null}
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

    case "files":
      return (
        <div className="flex h-full w-full items-center justify-center bg-icon-paper">
          <svg viewBox="0 0 64 64" className="h-[74%] w-[74%]" aria-hidden="true">
            <path
              d="M10 18a5 5 0 0 1 5-5h11l5 5h18a5 5 0 0 1 5 5v24a5 5 0 0 1-5 5H15a5 5 0 0 1-5-5V18z"
              fill="var(--icon-folder)"
            />
            <rect x="10" y="23" width="44" height="29" rx="5" fill="var(--icon-sky)" />
          </svg>
        </div>
      );
  }
}
