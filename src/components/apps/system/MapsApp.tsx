import { useRef, useState } from "react";
import { Car, Footprints, LocateFixed, Minus, Navigation, Plus, X } from "lucide-react";
import { MAP_ORIGIN, MAP_PLACES, type MapPlace } from "@/data/phoneContent";
import { arabicDigits } from "@/lib/messageTime";
import { SearchField, TONE_BG, Tap, type SystemAppProps } from "./kit";

const SIZE = 1000;
const ROADS = [
  "M0 470 H1000",
  "M520 0 V1000",
  "M0 160 C300 200 600 120 1000 210",
  "M100 1000 C200 760 190 760 330 620 S520 470 520 470",
  "M520 470 C620 520 690 600 690 600 S850 760 1000 820",
  "M330 250 L520 470",
  "M760 300 L585 430",
];

/** Illustrative offline map: pan by dragging, zoom with buttons or wheel, tap pins for details/routes. */
export function MapsApp({ focus, onOpenApp }: SystemAppProps) {
  const [zoom, setZoom] = useState(1.25);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [selected, setSelected] = useState<MapPlace | null>(() => MAP_PLACES.find((p) => p.id === focus) ?? null);
  const [route, setRoute] = useState<{ place: MapPlace; mode: "car" | "walk" } | null>(null);
  const [query, setQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const drag = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null);

  const center = (p: { x: number; y: number }) => setOffset({ x: (SIZE / 2 - p.x) * zoom, y: (SIZE / 2 - p.y) * zoom });
  const pick = (place: MapPlace) => {
    setSelected(place);
    setRoute(null);
    setSearching(false);
    setQuery("");
    center(place);
  };
  const results = MAP_PLACES.filter((p) => !query.trim() || p.name.includes(query.trim()) || p.subtitle.includes(query.trim()));

  return (
    <div dir="rtl" data-testid="maps-app" className="phone-safe-screen relative flex h-full w-full flex-col overflow-hidden bg-icon-map-paper text-foreground">
      <div
        data-testid="map-canvas"
        className="absolute inset-0 cursor-grab touch-none active:cursor-grabbing"
        onPointerDown={(e) => {
          if ((e.target as Element).closest("button")) return;
          drag.current = { x: e.clientX, y: e.clientY, ox: offset.x, oy: offset.y };
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (!drag.current) return;
          setOffset({ x: drag.current.ox + e.clientX - drag.current.x, y: drag.current.oy + e.clientY - drag.current.y });
        }}
        onPointerUp={() => (drag.current = null)}
        onPointerCancel={() => (drag.current = null)}
        onWheel={(e) => setZoom((z) => Math.min(3, Math.max(0.6, z - e.deltaY * 0.001)))}
      >
        <div
          className="absolute top-1/2 left-1/2 transition-transform duration-150"
          style={{ width: SIZE, height: SIZE, transform: `translate(calc(-50% + ${offset.x}px), calc(-50% + ${offset.y}px)) scale(${zoom})` }}
        >
          <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="absolute inset-0 h-full w-full" aria-hidden="true">
            <rect width={SIZE} height={SIZE} className="fill-icon-map-paper" />
            <path d="M0 860 C240 820 380 900 600 880 S900 940 1000 900 V1000 H0Z" className="fill-icon-map-water" />
            <rect x="380" y="350" width="260" height="230" rx="28" className="fill-icon-map-park" />
            <rect x="240" y="170" width="200" height="150" rx="20" className="fill-icon-map-land" opacity="0.7" />
            <circle cx="760" cy="640" r="90" className="fill-icon-map-park" opacity="0.7" />
            {ROADS.map((d, i) => (
              <g key={i}>
                <path d={d} stroke="white" strokeWidth={i < 2 ? 22 : 14} fill="none" strokeLinecap="round" />
                <path d={d} className="stroke-icon-map-land" strokeWidth={i < 2 ? 14 : 8} fill="none" strokeLinecap="round" />
              </g>
            ))}
            {route && (
              <path
                data-testid="map-route"
                d={`M${MAP_ORIGIN.x} ${MAP_ORIGIN.y} Q ${(MAP_ORIGIN.x + route.place.x) / 2 + 60} ${(MAP_ORIGIN.y + route.place.y) / 2 - 60} ${route.place.x} ${route.place.y}`}
                className="stroke-ios-blue"
                strokeWidth="10"
                strokeDasharray={route.mode === "walk" ? "2 16" : undefined}
                strokeLinecap="round"
                fill="none"
              />
            )}
            <text x="520" y="610" textAnchor="middle" className="fill-icon-steel text-[18px]">طريق الملك فهد</text>
            <text x="150" y="455" className="fill-icon-steel text-[16px]">طريق العليا</text>
          </svg>
          <span className="absolute h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-white bg-ios-blue shadow-[0_0_0_10px_rgb(10_132_255/0.2)]" style={{ left: MAP_ORIGIN.x, top: MAP_ORIGIN.y }} />
          {MAP_PLACES.filter((p) => p.id !== "tuwaiq").map((p) => (
            <button
              type="button"
              key={p.id}
              data-testid={`map-pin-${p.id}`}
              aria-label={p.name}
              onClick={() => pick(p)}
              className="absolute flex -translate-x-1/2 -translate-y-full flex-col items-center"
              style={{ left: p.x, top: p.y, transform: `translate(-50%, -100%) scale(${1 / zoom})`, transformOrigin: "bottom center" }}
            >
              <span className={`flex h-9 w-9 items-center justify-center rounded-full border-2 border-white text-[15px] shadow-lg ${TONE_BG[p.tone]} ${selected?.id === p.id ? "scale-125" : ""}`}>
                {Array.from(p.name)[0]}
              </span>
              <span className="mt-1 rounded bg-white/85 px-1.5 text-[11px] font-semibold whitespace-nowrap text-icon-ink">{p.name}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="relative z-10 px-3 pt-2">
        <div onFocus={() => setSearching(true)}>
          <SearchField value={query} onChange={(v) => { setQuery(v); setSearching(true); }} placeholder="ابحث في الخرائط" className="bg-ios-surface/90 shadow-lg backdrop-blur" />
        </div>
        {searching && (
          <div data-testid="map-results" className="mt-2 max-h-64 overflow-y-auto rounded-[12px] bg-ios-surface/95 shadow-lg backdrop-blur">
            {results.map((p) => (
              <Tap key={p.id} onClick={() => pick(p)} className="flex w-full items-center gap-3 border-b border-border px-3 py-2.5 text-right last:border-b-0">
                <span className={`h-7 w-7 shrink-0 rounded-full ${TONE_BG[p.tone]}`} />
                <span className="min-w-0 flex-1">
                  <span className="block text-[15px]">{p.name}</span>
                  <span className="block truncate text-[12px] text-muted-foreground">{p.subtitle}</span>
                </span>
              </Tap>
            ))}
            {results.length === 0 && <p className="p-4 text-center text-[13px] text-muted-foreground">ما لقينا «{query}» في هالمنطقة</p>}
            <Tap onClick={() => { setSearching(false); setQuery(""); }} className="w-full py-2 text-[13px] text-ios-blue">إغلاق</Tap>
          </div>
        )}
      </div>

      <div className="absolute left-3 top-1/3 z-10 flex flex-col overflow-hidden rounded-[10px] bg-ios-surface/90 shadow-lg backdrop-blur">
        <Tap aria-label="تكبير" onClick={() => setZoom((z) => Math.min(3, z + 0.25))} className="h-10 w-10 border-b border-border"><Plus className="h-5 w-5" /></Tap>
        <Tap aria-label="تصغير" onClick={() => setZoom((z) => Math.max(0.6, z - 0.25))} className="h-10 w-10 border-b border-border"><Minus className="h-5 w-5" /></Tap>
        <Tap aria-label="موقعي" onClick={() => { setZoom(1.25); center(MAP_ORIGIN); }} className="h-10 w-10 text-ios-blue"><LocateFixed className="h-5 w-5" /></Tap>
      </div>

      <div className="mt-auto" />
      {selected && (
        <div data-testid="map-place-card" className="animate-in slide-in-from-bottom-6 relative z-10 mx-2 mb-2 rounded-[16px] bg-ios-surface/95 p-4 shadow-2xl backdrop-blur">
          <Tap aria-label="إغلاق" onClick={() => { setSelected(null); setRoute(null); }} className="absolute top-3 left-3 h-7 w-7 rounded-full bg-foreground/10"><X className="h-4 w-4" /></Tap>
          <p className="text-[20px] font-bold">{selected.name}</p>
          <p className="text-[13px] text-muted-foreground">{selected.subtitle}</p>
          {selected.note && <p className="mt-1 text-[13px]">{selected.note}</p>}
          {route ? (
            <p data-testid="map-eta" className="mt-3 text-[15px]">
              <Navigation className="me-1 inline h-4 w-4 text-ios-blue" />
              {arabicDigits(route.mode === "car" ? selected.minutes ?? 2 : (selected.minutes ?? 2) * 4)} دقيقة {route.mode === "car" ? "بالسيارة" : "مشي"} من أكاديمية طويق
            </p>
          ) : null}
          <div className="mt-3 flex gap-2">
            {selected.minutes !== undefined && (
              <>
                <Tap onClick={() => setRoute({ place: selected, mode: "car" })} className="flex-1 gap-1.5 rounded-[10px] bg-ios-blue py-2.5 text-[14px] font-semibold text-icon-paper">
                  <Car className="h-4 w-4" /> {arabicDigits(selected.minutes)} د
                </Tap>
                <Tap onClick={() => setRoute({ place: selected, mode: "walk" })} className="flex-1 gap-1.5 rounded-[10px] bg-foreground/10 py-2.5 text-[14px] text-ios-blue">
                  <Footprints className="h-4 w-4" /> مشي
                </Tap>
              </>
            )}
            {selected.link && (
              <Tap onClick={() => selected.link && onOpenApp?.(selected.link.target)} className="flex-1 rounded-[10px] bg-foreground/10 py-2.5 text-[14px] text-ios-blue">
                {selected.link.label}
              </Tap>
            )}
          </div>
        </div>
      )}
      {!selected && (
        <div className="relative z-10 mx-2 mb-2 rounded-[16px] bg-ios-surface/95 p-3 shadow-2xl backdrop-blur">
          <p className="mb-2 px-1 text-[13px] font-semibold text-muted-foreground">المفضلة</p>
          <div className="no-scrollbar flex gap-3 overflow-x-auto">
            {MAP_PLACES.map((p) => (
              <Tap key={p.id} data-testid={`map-fav-${p.id}`} onClick={() => pick(p)} className="flex w-16 shrink-0 flex-col items-center gap-1">
                <span className={`flex h-12 w-12 items-center justify-center rounded-full text-[18px] ${TONE_BG[p.tone]}`}>{Array.from(p.name)[0]}</span>
                <span className="w-full truncate text-center text-[11px]">{p.name}</span>
              </Tap>
            ))}
          </div>
          <p className="mt-2 text-center text-[10px] text-muted-foreground">خريطة توضيحية بدون اتصال</p>
        </div>
      )}
    </div>
  );
}
