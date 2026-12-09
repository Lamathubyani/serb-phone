import { useEffect, useState } from "react";
import { ArrowDownToLine, Gamepad2, Layers, Search as SearchIcon, Sparkles, Star } from "lucide-react";
import { STORE_APPS, type StoreApp } from "@/data/phoneContent";
import { arabicDigits } from "@/lib/messageTime";
import { createPhoneStore } from "@/lib/phoneStore";
import { AppScreen, LargeTitle, NavBar, SearchField, TabBar, Tap, useToast, type SystemAppProps } from "./kit";

type Tab = "today" | "apps" | "updates" | "search";
const TABS = [
  { id: "today", label: "اليوم", icon: Sparkles },
  { id: "apps", label: "التطبيقات", icon: Layers },
  { id: "updates", label: "التحديثات", icon: ArrowDownToLine },
  { id: "search", label: "بحث", icon: SearchIcon },
] as const;

export const storeState = createPhoneStore<{ installed: string[]; updated: string[] }>(
  { installed: STORE_APPS.filter((a) => a.installed).map((a) => a.id), updated: [] },
  "serb.store",
);

function AppIcon({ app, size = 56 }: { app: StoreApp; size?: number }) {
  return (
    <span
      aria-hidden="true"
      className="flex shrink-0 items-center justify-center font-bold text-icon-paper"
      style={{ width: size, height: size, borderRadius: size * 0.23, fontSize: size * 0.42, background: `linear-gradient(160deg, ${app.colors[0]}, ${app.colors[1]})` }}
    >
      {app.name[0]}
    </span>
  );
}

function GetButton({ app, onOpenApp }: { app: StoreApp; onOpenApp?: SystemAppProps["onOpenApp"] }) {
  const { installed } = storeState.use();
  const [progress, setProgress] = useState<number | null>(null);
  const [toast, showToast] = useToast();
  const has = installed.includes(app.id);
  useEffect(() => {
    if (progress === null) return;
    if (progress >= 100) {
      storeState.set((s) => ({ ...s, installed: [...new Set([...s.installed, app.id])] }));
      setProgress(null);
      return;
    }
    const t = setTimeout(() => setProgress((p) => (p === null ? null : p + 20)), 220);
    return () => clearTimeout(t);
  }, [progress, app.id]);
  if (progress !== null)
    return (
      <span data-testid={`store-progress-${app.id}`} className="relative h-7 w-7 shrink-0">
        <svg viewBox="0 0 36 36" className="h-7 w-7 -rotate-90">
          <circle cx="18" cy="18" r="15" fill="none" stroke="currentColor" strokeOpacity="0.2" strokeWidth="3" />
          <circle cx="18" cy="18" r="15" fill="none" className="text-ios-blue" stroke="currentColor" strokeWidth="3" strokeDasharray={94} strokeDashoffset={94 * (1 - progress / 100)} />
        </svg>
      </span>
    );
  return (
    <>
      <Tap
        data-testid={`store-get-${app.id}`}
        onClick={(e) => {
          e.stopPropagation();
          if (!has) setProgress(0);
          else if (app.opens) onOpenApp?.(app.opens);
          else showToast(`${app.name} مثبّت ✓ (نسخة تجريبية)`);
        }}
        className="h-7 min-w-[68px] shrink-0 rounded-full bg-foreground/10 px-3 text-[14px] font-bold text-ios-blue"
      >
        {has ? "فتح" : "تنزيل"}
      </Tap>
      {toast}
    </>
  );
}

export function AppStoreApp({ onOpenApp, focus }: SystemAppProps) {
  const [tab, setTab] = useState<Tab>("today");
  const [detail, setDetail] = useState<StoreApp | null>(() => STORE_APPS.find((a) => a.id === focus) ?? null);
  const [query, setQuery] = useState("");
  const { updated } = storeState.use();
  const row = (app: StoreApp) => (
    <div key={app.id} className="flex w-full items-center gap-3 px-4 py-2">
      <Tap data-testid={`store-app-${app.id}`} onClick={() => setDetail(app)} className="flex min-w-0 flex-1 items-center gap-3 text-right">
        <AppIcon app={app} />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[16px]">{app.name}</span>
          <span className="block truncate text-[13px] text-muted-foreground">{app.blurb}</span>
        </span>
      </Tap>
      <GetButton app={app} onOpenApp={onOpenApp} />
    </div>
  );

  if (detail)
    return (
      <AppScreen testId="store-detail" className="rtl-push-view">
        <NavBar back={TABS.find((t) => t.id === tab)?.label} onBack={() => setDetail(null)} />
        <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto px-4">
          <div className="flex items-center gap-4 py-3">
            <AppIcon app={detail} size={104} />
            <div className="min-w-0 flex-1">
              <h1 className="text-[22px] font-bold">{detail.name}</h1>
              <p className="text-[14px] text-muted-foreground">{detail.developer}</p>
              <div className="mt-3">
                <GetButton app={detail} onOpenApp={onOpenApp} />
              </div>
            </div>
          </div>
          <div className="grid grid-cols-3 border-y border-border py-3 text-center text-[12px] text-muted-foreground">
            <span>
              <b className="block text-[18px] text-foreground">{arabicDigits(detail.rating.toFixed(1))}</b>
              <span className="flex justify-center text-ios-amber">{Array.from({ length: 5 }, (_, i) => <Star key={i} className={`h-3 w-3 ${i < Math.round(detail.rating) ? "fill-current" : ""}`} />)}</span>
            </span>
            <span>
              <b className="block text-[18px] text-foreground">+٤</b>العمر
            </span>
            <span>
              <b className="block truncate text-[15px] text-foreground">{detail.category}</b>الفئة
            </span>
          </div>
          <div className="no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4 py-4">
            {[0, 1, 2].map((i) => (
              <div key={i} className="flex aspect-[9/16] w-40 shrink-0 flex-col justify-end rounded-[18px] p-3 text-[13px] font-semibold text-icon-paper" style={{ background: `linear-gradient(${160 + i * 40}deg, ${detail.colors[0]}, ${detail.colors[1]})` }}>
                {[detail.blurb, detail.category, detail.name][i]}
              </div>
            ))}
          </div>
          <p dir="auto" className="pb-6 text-[15px] leading-7">{detail.description}</p>
        </div>
      </AppScreen>
    );

  const featured = STORE_APPS.filter((a) => ["notebooklm", "obsidian", "perplexity"].includes(a.id));
  return (
    <AppScreen testId="store-app">
      <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto">
        {tab === "today" && (
          <>
            <LargeTitle>اليوم</LargeTitle>
            <Tap onClick={() => setTab("apps")} className="mx-4 mb-5 flex h-80 w-[calc(100%-2rem)] flex-col items-start justify-end rounded-[22px] bg-gradient-to-br from-serb-violet via-icon-weather-top to-hardware p-5 text-right">
              <span className="text-[12px] font-semibold opacity-80">مجموعة مختارة</span>
              <span className="mt-1 text-[26px] leading-tight font-bold">أدوات الذكاء الاصطناعي للطلاب</span>
              <span className="mt-2 text-[13px] opacity-85">جرّب، اكسر، تعلّم… وشارك اللي اكتشفته مع دفعتك</span>
            </Tap>
            <div className="mx-4 mb-5 rounded-[22px] bg-ios-surface-elevated pt-4">
              <p className="px-4 text-[12px] font-semibold text-muted-foreground">للمذاكرة والبحث</p>
              <p className="px-4 pb-2 text-[20px] font-bold">من الورقة إلى الفهم</p>
              {featured.map(row)}
            </div>
            <div className="mx-4 mb-6 flex items-center gap-3 rounded-[22px] bg-ios-surface-elevated p-4">
              <Gamepad2 className="h-10 w-10 shrink-0 text-ios-amber" />
              <p className="text-[13px] leading-6 text-muted-foreground">نصيحة اليوم: أفضل أداة هي اللي تخليك تسأل سؤال جديد 🐝</p>
            </div>
          </>
        )}
        {tab === "apps" && (
          <>
            <LargeTitle>التطبيقات</LargeTitle>
            <p className="px-4 pb-2 text-[13px] text-muted-foreground">الأكثر استخدامًا بين الطلاب</p>
            {STORE_APPS.map(row)}
          </>
        )}
        {tab === "updates" && (
          <>
            <LargeTitle
              trailing={
                <Tap onClick={() => storeState.set((s) => ({ ...s, updated: STORE_APPS.filter((a) => a.update).map((a) => a.id) }))} className="text-[15px] text-ios-blue">
                  تحديث الكل
                </Tap>
              }
            >
              التحديثات
            </LargeTitle>
            {STORE_APPS.filter((a) => a.update).map((app) => (
              <div key={app.id} className="mx-4 flex items-start gap-3 border-b border-border py-3">
                <AppIcon app={app} size={48} />
                <div className="min-w-0 flex-1">
                  <p className="text-[16px]">{app.name}</p>
                  <p className="text-[13px] text-muted-foreground">{app.update}</p>
                </div>
                <Tap
                  data-testid={`store-update-${app.id}`}
                  disabled={updated.includes(app.id)}
                  onClick={() => storeState.set((s) => ({ ...s, updated: [...s.updated, app.id] }))}
                  className="h-7 rounded-full bg-foreground/10 px-3 text-[13px] font-bold text-ios-blue disabled:opacity-60"
                >
                  {updated.includes(app.id) ? "محدّث ✓" : "تحديث"}
                </Tap>
              </div>
            ))}
          </>
        )}
        {tab === "search" && (
          <>
            <LargeTitle>بحث</LargeTitle>
            <div className="px-4 pb-3">
              <SearchField value={query} onChange={setQuery} placeholder="تطبيقات، أدوات AI…" />
            </div>
            {STORE_APPS.filter((a) => !query.trim() || `${a.name} ${a.blurb} ${a.category} ${a.developer}`.toLowerCase().includes(query.trim().toLowerCase())).map(row)}
            {!query && (
              <div className="flex flex-wrap gap-2 px-4 pt-2">
                {["Obsidian", "بودكاست", "بحث", "Discord"].map((s) => (
                  <Tap key={s} onClick={() => setQuery(s)} className="rounded-full bg-foreground/10 px-3 py-1 text-[13px] text-ios-blue">
                    {s}
                  </Tap>
                ))}
              </div>
            )}
          </>
        )}
      </div>
      <TabBar tabs={TABS} value={tab} onChange={setTab} />
    </AppScreen>
  );
}
