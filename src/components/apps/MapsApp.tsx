import { useState } from "react";
import { Clock, MapPin, Navigation, Search } from "lucide-react";

const PLACES = [
  {
    id: "tuwaiq",
    name: "أكاديمية طويق",
    tag: "مقر لقاءات مجتمع سرب",
    eta: "أنت هنا الآن · 0 د",
    note: "قاعة الابتكار — تجهيز فعاليات دفعة 8",
    x: "54%",
    y: "42%",
  },
  {
    id: "home",
    name: "البيت 🏠",
    tag: "أمي تنتظر! 😂",
    eta: "18 دقيقة بالسيارة",
    note: "طريق الملك فهد — حركة مرور خفيفة",
    x: "26%",
    y: "66%",
  },
  {
    id: "cafe",
    name: "محمصة القهوة المختصة",
    tag: "محطة فريق سرب قبل الاجتماعات",
    eta: "7 دقائق بالسيارة",
    note: "أفضل قهوة سعودية قبل جلسات العصف الذهني ☕",
    x: "72%",
    y: "28%",
  },
];

export function MapsApp() {
  const [selectedId, setSelectedId] = useState("tuwaiq");
  const active = PLACES.find((p) => p.id === selectedId) ?? PLACES[0]!;

  return (
    <div className="relative flex h-full w-full flex-col bg-[#151D26] pt-12 pb-6 text-white">
      {/* Stylized Vector Map of Riyadh */}
      <div className="relative flex-1 overflow-hidden">
        <svg className="h-full w-full" viewBox="0 0 390 480" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <rect width="390" height="480" fill="#17202A" />
          <path d="M0 120 Q160 150 390 95" stroke="#283747" strokeWidth="14" fill="none" />
          <path d="M90 0 L155 480" stroke="#283747" strokeWidth="16" fill="none" />
          <path d="M0 320 L390 250" stroke="#243342" strokeWidth="10" fill="none" />
          <path d="M265 0 L240 480" stroke="#22303C" strokeWidth="9" fill="none" />
          {/* Highlighted route from Tuwaiq to Home */}
          <path
            d="M210 200 Q165 260 105 316"
            stroke="#0A84FF"
            strokeWidth="5"
            strokeDasharray="8 6"
            fill="none"
          />
          <circle cx="210" cy="200" r="24" fill="#8B5CF6" fillOpacity="0.18" />
        </svg>

        {/* Interactive Pins */}
        {PLACES.map((place) => {
          const isSelected = place.id === active.id;
          return (
            <button
              key={place.id}
              type="button"
              onClick={() => setSelectedId(place.id)}
              style={{ left: place.x, top: place.y }}
              className="absolute -translate-x-1/2 -translate-y-1/2 transition-transform hover:scale-110"
            >
              <div
                className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold shadow-lg ring-2 ${
                  isSelected
                    ? "bg-ios-blue text-white ring-white"
                    : "bg-[#1C1C1E]/90 text-white/90 ring-white/25"
                }`}
              >
                <MapPin className="h-3.5 w-3.5" />
                <span>{place.name}</span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Bottom iOS Maps Sheet */}
      <div className="mx-3 -mt-6 relative z-10 rounded-3xl border border-white/12 bg-[#1A1D24]/95 p-4 shadow-2xl backdrop-blur-xl">
        <div className="flex items-center gap-2 rounded-xl bg-white/8 px-3 py-2 text-[12px] text-white/55">
          <Search className="h-4 w-4" />
          <span>عمليات البحث الأخيرة: أكاديمية طويق، البيت، قهوة</span>
        </div>

        <div className="mt-3 flex items-start justify-between gap-2">
          <div>
            <h2 className="text-[16px] font-bold">{active.name}</h2>
            <p className="text-[12px] text-sarab-cyan">{active.tag}</p>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-ios-blue px-3 py-1 text-[11.5px] font-semibold">
            <Navigation className="h-3.5 w-3.5" />
            <span>انطلاق</span>
          </span>
        </div>

        <div className="mt-2.5 flex items-center gap-2 text-[11.5px] text-white/65">
          <Clock className="h-3.5 w-3.5 text-ios-green" />
          <span>{active.eta}</span>
        </div>
        <p className="mt-1 text-[12px] text-white/75">{active.note}</p>
      </div>
    </div>
  );
}