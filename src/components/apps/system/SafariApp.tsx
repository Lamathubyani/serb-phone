import { useState } from "react";
import { BookOpen, ChevronLeft, ChevronRight, Clock, ExternalLink, Globe, Lock, RotateCw, Search, Share, Copy } from "lucide-react";
import { SAFARI_FAVORITES, SAFARI_HISTORY, WEB_PAGES, type WebPage } from "@/data/phoneContent";
import { arabicDigits } from "@/lib/messageTime";
import { copyTextToClipboard } from "@/lib/discordData";
import { Sheet, Tap, openExternal, useToast, type SystemAppProps } from "./kit";

type View = { kind: "start" } | { kind: "page"; page: WebPage } | { kind: "results"; query: string } | { kind: "external"; url: string };
const host = (url: string) => url.replace(/^https?:\/\//, "").split("/")[0] ?? url;
const pageById = (id: string | null) => WEB_PAGES.find((p) => p.id === id) ?? null;

/** Offline Safari: local reader pages for the saved links, local search, and a real new tab for anything else. */
export function SafariApp({ onOpenApp, focus }: SystemAppProps) {
  const initial = pageById(focus ?? null);
  const [stack, setStack] = useState<View[]>([initial ? { kind: "page", page: initial } : { kind: "start" }]);
  const [index, setIndex] = useState(0);
  const [address, setAddress] = useState("");
  const [editing, setEditing] = useState(false);
  const [menu, setMenu] = useState(false);
  const [toast, showToast] = useToast();
  const view = stack[index] ?? { kind: "start" };
  const go = (next: View) => {
    setStack((s) => [...s.slice(0, index + 1), next]);
    setIndex((i) => i + 1);
    setEditing(false);
  };
  const submit = (raw: string) => {
    const value = raw.trim();
    if (!value) return;
    const match = WEB_PAGES.find((p) => host(p.url) === host(value) || p.url === value);
    if (match) go({ kind: "page", page: match });
    else if (/^(https?:\/\/)?[\w-]+(\.[\w-]+)+/.test(value) && !value.includes(" ")) go({ kind: "external", url: value.startsWith("http") ? value : `https://${value}` });
    else go({ kind: "results", query: value });
  };
  const currentUrl = view.kind === "page" ? view.page.url : view.kind === "external" ? view.url : view.kind === "results" ? `بحث: ${view.query}` : "";

  return (
    <div dir="rtl" data-testid="safari-app" className="phone-safe-screen relative flex h-full w-full flex-col bg-ios-surface text-foreground">
      <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto">
        {view.kind === "start" && (
          <div className="px-4 pt-4">
            <h2 className="mb-3 text-[20px] font-bold">المفضلة</h2>
            <div className="grid grid-cols-4 gap-4">
              {SAFARI_FAVORITES.map((id) => {
                const p = pageById(id);
                if (!p) return null;
                return (
                  <Tap key={id} data-testid={`safari-fav-${id}`} onClick={() => go({ kind: "page", page: p })} className="flex flex-col items-center gap-1.5">
                    <span className="flex h-14 w-14 items-center justify-center rounded-[14px] bg-ios-surface-elevated text-[22px] font-bold text-ios-blue">{host(p.url)[0]?.toUpperCase()}</span>
                    <span className="line-clamp-2 text-center text-[11px] leading-4">{p.title}</span>
                  </Tap>
                );
              })}
            </div>
            <h2 className="mt-8 mb-2 flex items-center gap-2 text-[20px] font-bold">
              <Clock className="h-5 w-5" /> السجل
            </h2>
            <div className="overflow-hidden rounded-[12px] bg-ios-surface-elevated">
              {SAFARI_HISTORY.map((h) => (
                <Tap
                  key={h.query}
                  onClick={() => {
                    const p = pageById(h.page);
                    go(p ? { kind: "page", page: p } : { kind: "results", query: h.query });
                  }}
                  className="flex w-full items-center gap-3 border-b border-border px-3 py-2.5 text-right last:border-b-0"
                >
                  <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
                  <span dir="auto" className="min-w-0 flex-1 truncate text-[14px]">{h.query}</span>
                  <span className="text-[11px] text-muted-foreground">{arabicDigits(h.when)}</span>
                </Tap>
              ))}
            </div>
            <p className="py-6 text-center text-[11px] text-muted-foreground">تصفح بدون اتصال · الصفحات المحفوظة تفتح في وضع القارئ</p>
          </div>
        )}
        {view.kind === "page" && (
          <article data-testid="safari-reader" className="px-5 pt-5 pb-8">
            <p className="flex items-center gap-1 text-[12px] text-muted-foreground"><BookOpen className="h-3.5 w-3.5" /> وضع القارئ · {host(view.page.url)}</p>
            <h1 dir="auto" className="mt-2 text-[26px] font-bold leading-tight">{view.page.title}</h1>
            {view.page.summary.map((line, i) => (
              <p key={i} dir="auto" className="mt-4 text-[16px] leading-8">{line}</p>
            ))}
            {view.page.internal && (
              <Tap onClick={() => view.page.internal && onOpenApp?.(view.page.internal.target)} className="mt-6 w-full rounded-[12px] bg-ios-blue/15 py-3 text-[15px] font-semibold text-ios-blue">
                {view.page.internal.label}
              </Tap>
            )}
            <Tap onClick={() => openExternal(view.page.url)} className="mt-3 w-full gap-2 rounded-[12px] bg-ios-surface-elevated py-3 text-[14px] text-ios-blue">
              <ExternalLink className="h-4 w-4" /> فتح الصفحة الأصلية في متصفحك
            </Tap>
          </article>
        )}
        {view.kind === "results" && (
          <div data-testid="safari-results" className="px-4 pt-4">
            <p className="mb-3 text-[13px] text-muted-foreground">نتائج من الصفحات المحفوظة لـ «{view.query}»</p>
            {WEB_PAGES.filter((p) => `${p.title} ${p.summary.join(" ")} ${p.url}`.toLowerCase().includes(view.query.toLowerCase().split(" ")[0] ?? "")).map((p) => (
              <Tap key={p.id} onClick={() => go({ kind: "page", page: p })} className="mb-3 block w-full rounded-[12px] bg-ios-surface-elevated p-3 text-right">
                <span className="block text-[12px] text-muted-foreground">{host(p.url)}</span>
                <span dir="auto" className="block text-[16px] text-ios-blue">{p.title}</span>
                <span dir="auto" className="mt-1 line-clamp-2 block text-[13px] text-muted-foreground">{p.summary[0]}</span>
              </Tap>
            ))}
            <Tap onClick={() => openExternal(`https://duckduckgo.com/?q=${encodeURIComponent(view.query)}`)} className="w-full gap-2 rounded-[12px] border border-border py-3 text-[14px] text-ios-blue">
              <Globe className="h-4 w-4" /> ابحث في الويب (يفتح تبويب جديد)
            </Tap>
          </div>
        )}
        {view.kind === "external" && (
          <div className="flex flex-col items-center px-8 pt-24 text-center">
            <Globe className="h-12 w-12 text-muted-foreground" />
            <p className="mt-4 text-[18px] font-semibold">{host(view.url)}</p>
            <p className="mt-2 text-[13px] leading-6 text-muted-foreground">هذا الجوال يتصفح بدون اتصال. تقدر تفتح الصفحة في تبويب جديد بمتصفحك.</p>
            <Tap onClick={() => openExternal(view.url)} className="mt-5 rounded-full bg-ios-blue px-5 py-2.5 text-[15px] font-semibold text-icon-paper">فتح في تبويب جديد</Tap>
          </div>
        )}
      </div>

      <div className="shrink-0 border-t border-border bg-ios-surface-elevated/95 px-3 pt-2 pb-1 backdrop-blur">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            submit(address);
          }}
          className="flex items-center gap-2 rounded-[12px] bg-ios-surface px-3 py-2"
        >
          {view.kind === "page" && !editing ? <Lock className="h-3.5 w-3.5 text-muted-foreground" /> : <Search className="h-4 w-4 text-muted-foreground" />}
          <input
            dir="auto"
            aria-label="العنوان"
            data-testid="safari-address"
            value={editing ? address : currentUrl ? host(currentUrl) : ""}
            placeholder="ابحث أو أدخل اسم موقع"
            onFocus={() => {
              setEditing(true);
              setAddress(view.kind === "page" ? view.page.url : "");
            }}
            onBlur={() => setTimeout(() => setEditing(false), 150)}
            onChange={(e) => setAddress(e.target.value)}
            className="min-w-0 flex-1 bg-transparent text-center text-[15px] outline-none"
          />
          {view.kind !== "start" && !editing && (
            <Tap aria-label="إعادة تحميل" onClick={() => showToast("تم التحديث")}><RotateCw className="h-4 w-4" /></Tap>
          )}
        </form>
        <div className="flex items-center justify-between px-3 pt-2 text-ios-blue">
          <Tap aria-label="رجوع" disabled={index === 0} onClick={() => setIndex((i) => Math.max(0, i - 1))} className="disabled:opacity-30"><ChevronRight className="h-6 w-6" /></Tap>
          <Tap aria-label="تقدم" disabled={index >= stack.length - 1} onClick={() => setIndex((i) => Math.min(stack.length - 1, i + 1))} className="disabled:opacity-30"><ChevronLeft className="h-6 w-6" /></Tap>
          <Tap aria-label="مشاركة" disabled={view.kind !== "page" && view.kind !== "external"} onClick={() => setMenu(true)} className="disabled:opacity-30"><Share className="h-5 w-5" /></Tap>
          <Tap aria-label="المفضلة" onClick={() => go({ kind: "start" })}><BookOpen className="h-5 w-5" /></Tap>
          <Tap aria-label="الصفحة الرئيسية" onClick={() => { setStack([{ kind: "start" }]); setIndex(0); }} className="rounded-[5px] border-2 border-current px-1 text-[11px] font-bold">{arabicDigits(stack.length)}</Tap>
        </div>
      </div>
      <Sheet open={menu} onClose={() => setMenu(false)} title={currentUrl ? host(currentUrl) : ""}>
        <div className="px-4 py-3">
          <Tap
            onClick={async () => {
              const ok = await copyTextToClipboard(view.kind === "page" ? view.page.url : view.kind === "external" ? view.url : "");
              setMenu(false);
              showToast(ok ? "تم نسخ الرابط" : "ما قدرنا ننسخ");
            }}
            className="w-full justify-between rounded-[12px] bg-ios-surface px-4 py-3 text-[15px]"
          >
            نسخ الرابط <Copy className="h-4 w-4" />
          </Tap>
        </div>
      </Sheet>
      {toast}
    </div>
  );
}
