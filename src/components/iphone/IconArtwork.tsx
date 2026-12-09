import { useId } from "react";
import type { RiyadhClockDisplay } from "@/lib/riyadhClock";

const SQUIRCLE = "M16 0H44C55 0 60 5 60 16V44C60 55 55 60 44 60H16C5 60 0 55 0 44V16C0 5 5 0 16 0Z";
const PAPER = "var(--app-art-paper)";
const INK = "var(--app-art-ink)";
const backgroundTokens: Record<string, readonly [string, string]> = {
  whatsapp: ["green-top", "green-base"],
  phone: ["green-top", "green-base"],
  messages: ["green-top", "green-base"],
  discord: ["discord", "discord"],
  settings: ["gear-top", "gear-base"],
  weather: ["weather-top", "weather-base"],
  calculator: ["ink", "calculator-base"],
  camera: ["camera-top", "camera-base"],
  mail: ["mail-top", "mail-base"],
  store: ["store-top", "store-base"],
  music: ["music-top", "music-base"],
  clock: ["ink", "ink"],
  glitch: ["ink", "glitch-deep"],
  battery: ["ink", "ink"],
};
const PHOTO_ICONS = import.meta.glob("../../assets/ios-icons/*.webp", {
  eager: true,
  import: "default",
}) as Record<string, string>;
const photoIcon = (id: string) => PHOTO_ICONS[`../../assets/ios-icons/${id}.webp`];
/** Four-point spark (✦) used by the Glitch icon. */
const SPARK = "M30 13c1.6 12.4 4.6 15.4 17 17-12.4 1.6-15.4 4.6-17 17-1.6-12.4-4.6-15.4-17-17 12.4-1.6 15.4-4.6 17-17Z";
const PETALS = ["orange", "yellow", "green", "aqua", "blue", "indigo", "purple", "pink"];

/** Artwork only: callers retain icon bounds, badges, labels and interactions. */
export function IconArtwork({ id, clock }: { id: string; clock?: RiyadhClockDisplay }) {
  const unique = useId().replace(/:/g, "");
  const photo = photoIcon(id);
  if (photo)
    return (
      <img
        src={photo}
        alt=""
        data-app-icon=""
        aria-hidden="true"
        draggable={false}
        className="block h-full w-full select-none object-cover"
      />
    );
  const backgroundId = `icon-background-${unique}`;
  const detailId = `icon-detail-${unique}`;
  const tokens: readonly [string, string] = backgroundTokens[id] ?? ["paper", "paper"];
  const color = (token: string) => `var(--app-art-${token})`;
  const handset =
    "M18 12c-1-1-3-1-4 0l-4 4c-2 2-1 7 2 12 4 7 10 13 17 17 5 3 10 4 12 2l4-4c1-1 1-3 0-4l-7-5c-1-1-3-1-4 0l-3 3c-5-2-11-8-13-13l3-3c1-1 1-3 0-4z";
  return (
    <svg viewBox="0 0 60 60" className="h-full w-full" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={backgroundId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={color(tokens[0])} />
          <stop offset="1" stopColor={color(tokens[1])} />
        </linearGradient>
        <linearGradient id={detailId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={color("folder-top")} />
          <stop offset="1" stopColor={color("folder-base")} />
        </linearGradient>
        <clipPath id={`icon-clip-${unique}`}>
          <path d={SQUIRCLE} />
        </clipPath>
      </defs>
      <g clipPath={`url(#icon-clip-${unique})`}>
        <path d={SQUIRCLE} fill={`url(#${backgroundId})`} />
        {id === "whatsapp" && (
          <>
            <path
              d="M14 46l2.4-8A20 20 0 1 1 24 47.2Z"
              fill="none"
              stroke={PAPER}
              strokeWidth="3.1"
              strokeLinejoin="round"
            />
            <path d={handset} fill={PAPER} transform="translate(13 9) scale(.61)" />
          </>
        )}
        {id === "discord" && (
          <path
            fill={PAPER}
            d="M18 17a36 36 0 0 1 9-2l1 3h4l1-3a36 36 0 0 1 9 2c5 7 7 14 6 21-4 3-7 4-10 5l-2-4 4-2c-7 3-13 3-20 0l4 2-2 4c-3-1-6-2-10-5-1-7 1-14 6-21Zm5 17c2 0 3-2 3-4s-1-4-3-4-3 2-3 4 1 4 3 4Zm14 0c2 0 3-2 3-4s-1-4-3-4-3 2-3 4 1 4 3 4Z"
          />
        )}
        {id === "files" && (
          <>
            <path
              d="M9 20a4 4 0 0 1 4-4h12l5 5h17a4 4 0 0 1 4 4v20H9Z"
              fill={color("folder-top")}
            />
            <path
              d="M9 26a4 4 0 0 1 4-4h34a4 4 0 0 1 4 4v18a4 4 0 0 1-4 4H13a4 4 0 0 1-4-4Z"
              fill={`url(#${detailId})`}
            />
            <path d="M13 23h34" stroke={PAPER} strokeOpacity=".25" strokeWidth="1" />
          </>
        )}
        {id === "photos" &&
          PETALS.map((petal, i) => (
            <ellipse
              key={petal}
              cx="30"
              cy="19"
              rx="8"
              ry="14"
              fill={`var(--petal-${petal})`}
              opacity=".8"
              transform={`rotate(${i * 45} 30 30)`}
            />
          ))}
        {id === "notes" && (
          <>
            <path d="M0 0h60v17H0Z" fill={color("notes-band")} />
            <path d="M0 18h60M0 28h60M0 38h60M0 48h60" stroke={color("rule")} strokeWidth=".6" />
            <path
              d="M0 15h60"
              stroke={PAPER}
              strokeOpacity=".5"
              strokeWidth=".8"
              strokeDasharray="1 1"
            />
          </>
        )}
        {id === "settings" && (
          <>
            <circle cx="30" cy="30" r="22" fill={color("gear-dark")} />
            {Array.from({ length: 12 }, (_, i) => (
              <path
                key={i}
                d="M26 9l1-4h6l1 4-1 4h-6Z"
                fill={color("gear-rim")}
                transform={`rotate(${i * 30} 30 30)`}
              />
            ))}
            <circle cx="30" cy="30" r="17" fill="none" stroke={color("gear-rim")} strokeWidth="4" />
            {Array.from({ length: 8 }, (_, i) => (
              <path
                key={i}
                d="M28 16h4l2 7-2 2h-4l-2-2Z"
                fill={color("gear-base")}
                transform={`rotate(${i * 45} 30 30)`}
              />
            ))}
            <circle cx="30" cy="30" r="10" fill="none" stroke={color("gear-rim")} strokeWidth="3" />
            <circle
              cx="30"
              cy="30"
              r="6"
              fill={color("gear-dark")}
              stroke={color("gear-top")}
              strokeWidth="1"
            />
          </>
        )}
        {id === "clock" && (
          <>
            <circle cx="30" cy="30" r="25" fill={PAPER} />
            {Array.from({ length: 60 }, (_, i) => (
              <line
                key={i}
                x1="30"
                y1="7"
                x2="30"
                y2={i % 5 === 0 ? "11" : "8.5"}
                stroke={INK}
                strokeWidth={i % 5 === 0 ? "1.6" : ".6"}
                transform={`rotate(${i * 6} 30 30)`}
              />
            ))}
            <line
              x1="30"
              y1="32"
              x2="30"
              y2="18"
              stroke={INK}
              strokeWidth="3"
              strokeLinecap="round"
              transform={`rotate(${(clock?.hour ?? 0) * 30 + (clock?.minute ?? 0) / 2} 30 30)`}
            />
            <line
              x1="30"
              y1="33"
              x2="30"
              y2="12"
              stroke={INK}
              strokeWidth="2"
              strokeLinecap="round"
              transform={`rotate(${(clock?.minute ?? 0) * 6} 30 30)`}
            />
            <circle cx="30" cy="30" r="2.5" fill={INK} />
            <line
              x1="30"
              y1="35"
              x2="30"
              y2="9"
              stroke={color("orange")}
              strokeWidth="1"
              transform={`rotate(${(clock?.second ?? 0) * 6} 30 30)`}
            />
            <circle cx="30" cy="30" r="1.2" fill={color("orange")} />
          </>
        )}
        {id === "calendar" && (
          <>
            <text
              x="30"
              y="17"
              textAnchor="middle"
              fill={color("red")}
              fontSize="10"
              fontWeight="500"
              direction="rtl"
            >
              {clock?.weekday}
            </text>
            <text x="30" y="49" textAnchor="middle" fill={INK} fontSize="34" fontWeight="300">
              {clock?.day}
            </text>
          </>
        )}
        {id === "weather" && (
          <>
            <circle cx="24" cy="23" r="10" fill={color("sun")} />
            <path d="M15 43a8 8 0 0 1 0-16 11 11 0 0 1 21-3 9 9 0 1 1 7 19Z" fill={PAPER} />
          </>
        )}
        {id === "maps" && (
          <>
            <path d="M0 0h60v60H0Z" fill={color("map-paper")} />
            <path d="M0 0h22v24H0ZM39 34h21v26H39Z" fill={color("map-green")} />
            <path d="M27 0h33v20H27ZM0 39h28v21H0Z" fill={color("map-block")} />
            <path d="M-4 30 64 18M28-5 35 65" stroke={PAPER} strokeWidth="7" />
            <path d="M-5 56 65 5" stroke={PAPER} strokeWidth="12" />
            <path d="M-5 56 65 5" stroke={color("map-road")} strokeWidth="7" />
            <circle cx="31" cy="30" r="9" fill={color("red")} stroke={PAPER} strokeWidth="2" />
            <circle cx="31" cy="30" r="3" fill={PAPER} />
          </>
        )}
        {id === "calculator" && (
          <>
            <rect x="9" y="7" width="42" height="12" rx="3" fill={color("key-dark")} />
            {[0, 1, 2].flatMap((row) =>
              [0, 1, 2].map((col) => (
                <rect
                  key={`${row}-${col}`}
                  x={9 + col * 15}
                  y={24 + row * 10}
                  width="12"
                  height="8"
                  rx="2"
                  fill={col === 2 ? color("orange") : color("key-grey")}
                />
              )),
            )}
            <path d="M42 46h6m-6 3h6" stroke={PAPER} strokeWidth="1.4" strokeLinecap="round" />
          </>
        )}
        {id === "camera" && (
          <>
            <path
              d="M13 18h9l3-5h10l3 5h9a4 4 0 0 1 4 4v22a4 4 0 0 1-4 4H13a4 4 0 0 1-4-4V22a4 4 0 0 1 4-4Z"
              fill={INK}
            />
            <circle cx="30" cy="32" r="12" fill={color("camera-base")} />
            <circle cx="30" cy="32" r="10" fill={INK} />
            <circle cx="30" cy="32" r="6" fill={color("lens")} />
            <circle cx="28" cy="29" r="2" fill={color("lens-glint")} />
            <circle cx="44" cy="23" r="2" fill={color("sun")} />
          </>
        )}
        {id === "mail" && (
          <>
            <rect x="8" y="16" width="44" height="29" rx="4" fill={PAPER} />
            <path
              d="m9 18 21 16 21-16M9 43l16-13m26 13L35 30"
              fill="none"
              stroke={color("mail-base")}
              strokeWidth="1.5"
            />
          </>
        )}
        {id === "store" && (
          <path
            d="m23 14 22 35M35 14 14 48M12 38h35"
            fill="none"
            stroke={PAPER}
            strokeWidth="5"
            strokeLinecap="round"
          />
        )}
        {id === "phone" && <path d={handset} transform="translate(3 0)" fill={PAPER} />}
        {id === "messages" && (
          <path
            d="M51 28c0 11-9 19-21 19-3 0-6-.5-9-1.5L12 49l2-8c-4-3-6-8-6-13 0-11 10-19 22-19s21 8 21 19Z"
            fill={PAPER}
          />
        )}
        {id === "safari" && (
          <>
            <circle cx="30" cy="30" r="25" fill={color("compass")} />
            {Array.from({ length: 32 }, (_, i) => (
              <line
                key={i}
                x1="30"
                y1="7"
                x2="30"
                y2={i % 4 === 0 ? "11" : "9"}
                stroke={PAPER}
                strokeWidth={i % 4 === 0 ? "1" : ".6"}
                strokeOpacity=".85"
                transform={`rotate(${i * 11.25} 30 30)`}
              />
            ))}
            <path d="m41 12-7 22-8-8Z" fill={color("red")} />
            <path d="m19 48 7-22 8 8Z" fill={PAPER} />
          </>
        )}
        {id === "glitch" && (
          <>
            <path d={SPARK} fill={color("glitch-cyan")} transform="translate(-2.2 0.6)" opacity=".9" />
            <path d={SPARK} fill={color("glitch-coral")} transform="translate(2.2 -0.6)" opacity=".9" />
            <path d={SPARK} fill={PAPER} />
            <path d="M8 21h17M35 38h18M12 44h9" stroke={color("glitch-cyan")} strokeWidth="1.6" opacity=".7" />
            <path d="M40 17h10M6 33h7" stroke={color("glitch-coral")} strokeWidth="1.6" opacity=".7" />
          </>
        )}
        {id === "music" && (
          <path d="M25 17v24a7 5 0 1 1-4-4V16l23-5v25a7 5 0 1 1-4-4V20Z" fill={PAPER} />
        )}
        {id === "battery" && (
          <>
            <rect
              x="9"
              y="20"
              width="39"
              height="21"
              rx="4"
              fill="none"
              stroke={PAPER}
              strokeWidth="2"
            />
            <path d="M51 26v9" stroke={PAPER} strokeWidth="3" strokeLinecap="round" />
            <rect x="12" y="23" width="7" height="15" rx="1.5" fill={PAPER} />
          </>
        )}
      </g>
    </svg>
  );
}
