import { useState } from "react";
import {
  BatteryCharging,
  Bluetooth,
  ChevronLeft,
  Images,
  Moon,
  Smartphone,
  Sparkles,
  Wifi,
} from "lucide-react";
import { OWNER_EMAIL, OWNER_NAME } from "@/data/sarabData";

interface SettingsAppProps {
  onOpenPhotoManager: () => void;
  onOpenReveal: () => void;
}

export function SettingsApp({ onOpenPhotoManager, onOpenReveal }: SettingsAppProps) {
  const [focusMode, setFocusMode] = useState(true);
  const [wifiOn, setWifiOn] = useState(true);

  return (
    <div className="flex h-full w-full flex-col bg-[#0C0D10] pt-12 pb-6 text-white">
      <div className="px-4 pt-1 pb-3">
        <h1 className="text-[24px] font-bold">الإعدادات</h1>
      </div>

      <div className="no-scrollbar flex-1 space-y-4 overflow-y-auto px-4 pb-3">
        {/* Saud Apple ID Card */}
        <div className="flex items-center gap-3.5 rounded-2xl bg-[#1C1C1E] p-3.5">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-sarab-violet to-sarab-cyan text-[22px] font-bold text-white shadow-md">
            س
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[16px] font-bold leading-tight">{OWNER_NAME} — قائد فريق سرب</p>
            <p className="font-display mt-0.5 text-[11.5px] text-white/55">{OWNER_EMAIL}</p>
            <p className="mt-0.5 text-[11px] text-sarab-cyan">Apple Account · iCloud+ 2TB</p>
          </div>
        </div>

        {/* Connectivity Group */}
        <div className="divide-y divide-white/8 overflow-hidden rounded-2xl bg-[#1C1C1E]">
          <div className="flex items-center justify-between px-3.5 py-3">
            <div className="flex items-center gap-3">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-ios-blue">
                <Wifi className="h-4 w-4 text-white" />
              </span>
              <div>
                <p className="text-[13px] font-medium">Wi-Fi</p>
                <p className="font-display text-[11px] text-white/50">
                  {wifiOn ? "Tuwaiq-Academy-5G" : "متوقف"}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setWifiOn((v) => !v)}
              aria-label="تبديل الواي فاي"
              className={`relative h-6 w-11 rounded-full transition ${
                wifiOn ? "bg-ios-green" : "bg-white/20"
              }`}
            >
              <span
                className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-all ${
                  wifiOn ? "left-0.5" : "right-0.5"
                }`}
              />
            </button>
          </div>

          <div className="flex items-center justify-between px-3.5 py-3">
            <div className="flex items-center gap-3">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-ios-blue">
                <Bluetooth className="h-4 w-4 text-white" />
              </span>
              <p className="text-[13px] font-medium">Bluetooth</p>
            </div>
            <span className="font-display text-[12px] text-white/55">AirPods Pro</span>
          </div>

          <div className="flex items-center justify-between px-3.5 py-3">
            <div className="flex items-center gap-3">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-sarab-violet">
                <Moon className="h-4 w-4 text-white" />
              </span>
              <div>
                <p className="text-[13px] font-medium">التركيز</p>
                <p className="text-[11px] text-white/50">
                  {focusMode ? "تجهيز دفعة 8" : "غير مفعل"}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setFocusMode((v) => !v)}
              aria-label="تبديل وضع التركيز"
              className={`relative h-6 w-11 rounded-full transition ${
                focusMode ? "bg-sarab-violet" : "bg-white/20"
              }`}
            >
              <span
                className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-all ${
                  focusMode ? "left-0.5" : "right-0.5"
                }`}
              />
            </button>
          </div>
        </div>

        {/* About & Owner Shortcuts */}
        <div className="divide-y divide-white/8 overflow-hidden rounded-2xl bg-[#1C1C1E]">
          <div className="flex items-center justify-between px-3.5 py-3">
            <div className="flex items-center gap-3">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/15">
                <Smartphone className="h-4 w-4 text-white" />
              </span>
              <p className="text-[13px] font-medium">حول الهاتف</p>
            </div>
            <span className="font-display text-[11.5px] text-white/55">iPhone 16 Pro · iOS 18</span>
          </div>

          <div className="flex items-center justify-between px-3.5 py-3">
            <div className="flex items-center gap-3">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-ios-green">
                <BatteryCharging className="h-4 w-4 text-white" />
              </span>
              <p className="text-[13px] font-medium">البطارية</p>
            </div>
            <span className="font-display text-[12px] font-semibold text-ios-green">84%</span>
          </div>

          <button
            type="button"
            onClick={onOpenPhotoManager}
            className="flex w-full items-center justify-between px-3.5 py-3 text-right transition hover:bg-white/6"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-ios-amber">
                <Images className="h-4 w-4 text-black" />
              </span>
              <div>
                <p className="text-[13px] font-medium">إدارة ألبوم ذكريات سرب</p>
                <p className="text-[11px] text-white/50">رفع وحذف وترتيب صور المعرض</p>
              </div>
            </div>
            <ChevronLeft className="h-4 w-4 text-white/40" />
          </button>

          <button
            type="button"
            onClick={onOpenReveal}
            className="flex w-full items-center justify-between px-3.5 py-3 text-right transition hover:bg-white/6"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-sarab-violet to-sarab-cyan">
                <Sparkles className="h-4 w-4 text-white" />
              </span>
              <p className="text-[13px] font-medium">عن مجتمع SARAB | سرب</p>
            </div>
            <ChevronLeft className="h-4 w-4 text-white/40" />
          </button>
        </div>
      </div>
    </div>
  );
}