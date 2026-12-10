import { useEffect, useState } from "react";
import {
  Accessibility,
  BatteryMedium,
  Bell,
  Bluetooth,
  Check,
  Hand,
  Image as ImageIcon,
  Info,
  Lock,
  Moon,
  Plane,
  RotateCcw,
  Settings as Gear,
  Signal,
  Sun,
  Volume2,
  Wifi,
} from "lucide-react";
import serbHome from "@/assets/serb-wallpaper.webp";
import serbLock from "@/assets/serb-wallpaper-lock.webp";
import { LOCK_OWNER } from "@/data/serbData";
import { arabicDigits } from "@/lib/messageTime";
import { phoneSettings, usePhoneSettings, type PhoneSettings } from "@/lib/phoneSettings";
import {
  AppScreen,
  Group,
  LargeTitle,
  NavBar,
  Row,
  SearchField,
  SettingIcon,
  Tap,
  Toggle,
  useToast,
  type SystemAppProps,
} from "./kit";

type Page = "root" | "wifi" | "bluetooth" | "notifications" | "focus" | "battery" | "display" | "sounds" | "accessibility" | "wallpaper" | "general" | "about";

const NETWORKS = ["فريق التنظيم", "SARAB-Lab 🐝", "Holberton-Guest", "البيت"];
const DEVICES = [
  { name: "AirPods سعود", connected: true },
  { name: "لابتوب Stratum 💻", connected: false },
  { name: "سماعة القاعة", connected: false },
];
const NOTIFY_APPS = ["WhatsApp", "Discord", "التقويم", "البريد", "الرسائل"];

export function SettingsApp({ focus }: SystemAppProps) {
  const settings = usePhoneSettings();
  const [page, setPage] = useState<Page>(() => (isPage(focus) ? focus : "root"));
  const [query, setQuery] = useState("");
  const [toast, showToast] = useToast();
  const [muted, setMuted] = useState<Record<string, boolean>>({});
  const set = (patch: Partial<PhoneSettings>) => phoneSettings.set(patch);
  useEffect(() => {
    if (isPage(focus)) setPage(focus);
  }, [focus]);

  const back = (to: Page = "root", label = "الإعدادات") => (
    <NavBar back={label} onBack={() => setPage(to)} title={TITLES[page]} />
  );
  const sub = (children: React.ReactNode, to?: Page, label?: string) => (
    <AppScreen testId={`settings-page-${page}`} className="rtl-push-view">
      {back(to, label)}
      <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto pt-3">{children}</div>
      {toast}
    </AppScreen>
  );

  if (page === "wifi")
    return sub(
      <>
        <Group>
          <Row label="Wi‑Fi" chevron={false} trailing={<Toggle label="Wi‑Fi" checked={settings.wifi && !settings.airplane} onChange={(wifi) => set({ wifi, airplane: wifi ? false : settings.airplane })} />} />
          {settings.wifi && !settings.airplane && (
            <Row icon={<Check className="h-4 w-4 text-ios-blue" />} label={settings.wifiNetwork} detail={<Lock className="inline h-3.5 w-3.5" />} chevron={false} />
          )}
        </Group>
        {settings.wifi && !settings.airplane && (
          <Group header="الشبكات">
            {NETWORKS.filter((n) => n !== settings.wifiNetwork).map((name) => (
              <Row
                key={name}
                label={name}
                testId={`wifi-network-${name}`}
                trailing={<Wifi className="h-4 w-4 text-muted-foreground" />}
                chevron={false}
                onClick={() => {
                  set({ wifiNetwork: name });
                  showToast(`تم الاتصال بـ ${name}`);
                }}
              />
            ))}
          </Group>
        )}
      </>,
    );
  if (page === "bluetooth")
    return sub(
      <>
        <Group footer="هذا الـ iPhone ظاهر باسم «iPhone سعود» للأجهزة القريبة.">
          <Row label="البلوتوث" chevron={false} trailing={<Toggle label="البلوتوث" checked={settings.bluetooth} onChange={(bluetooth) => set({ bluetooth })} />} />
        </Group>
        {settings.bluetooth && (
          <Group header="أجهزتي">
            {DEVICES.map((d) => (
              <Row key={d.name} label={d.name} detail={d.connected ? "متصل" : "غير متصل"} chevron={false} />
            ))}
          </Group>
        )}
      </>,
    );
  if (page === "notifications")
    return sub(
      <>
        <Group footer="الإشعارات المعطلة ما تظهر على شاشة القفل.">
          <Row label="إظهار المعاينات" chevron={false} trailing={<Toggle label="إظهار المعاينات" checked={settings.showPreviews} onChange={(showPreviews) => set({ showPreviews })} />} />
        </Group>
        <Group header="التطبيقات">
          {NOTIFY_APPS.map((app) => (
            <Row key={app} label={app} chevron={false} trailing={<Toggle label={`إشعارات ${app}`} checked={!muted[app]} onChange={(on) => setMuted((m) => ({ ...m, [app]: !on }))} />} />
          ))}
        </Group>
      </>,
    );
  if (page === "focus")
    return sub(
      <Group footer="يظهر هلال في شريط الحالة لما يكون «عدم الإزعاج» شغّال.">
        <Row icon={<SettingIcon className="bg-serb-violet"><Moon className="h-4 w-4" /></SettingIcon>} label="عدم الإزعاج" chevron={false} trailing={<Toggle testId="toggle-dnd" label="عدم الإزعاج" checked={settings.dnd} onChange={(dnd) => set({ dnd })} />} />
        <Row icon={<SettingIcon className="bg-ios-green"><Sun className="h-4 w-4" /></SettingIcon>} label="سيشن سرب" detail="الاثنين والثلوث" chevron={false} />
      </Group>,
    );
  if (page === "battery")
    return sub(
      <>
        <div className="mx-4 mb-6 rounded-[12px] bg-ios-surface-elevated p-4">
          <p className="text-[13px] text-muted-foreground">مستوى البطارية</p>
          <p className="font-display mt-1 text-[34px] font-semibold">{arabicDigits(19)}٪</p>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-foreground/15">
            <div className={`h-full w-[19%] rounded-full ${settings.lowPower ? "bg-ios-amber" : "bg-ios-red"}`} />
          </div>
          <p className="mt-3 text-[12px] leading-5 text-muted-foreground">أكثر استخدام: WhatsApp · Discord · الكاميرا (سهرة الفعالية 🌙)</p>
        </div>
        <Group footer="وضع الطاقة المنخفضة يخفّف النشاط بالخلفية، ويتلوّن رمز البطارية بالأصفر.">
          <Row label="وضع الطاقة المنخفضة" chevron={false} trailing={<Toggle testId="toggle-low-power" label="وضع الطاقة المنخفضة" checked={settings.lowPower} onChange={(lowPower) => set({ lowPower })} />} />
        </Group>
      </>,
    );
  if (page === "display")
    return sub(
      <>
        <Group header="السطوع">
          <div className="flex items-center gap-3 px-4 py-3">
            <Sun className="h-4 w-4 text-muted-foreground" />
            <input
              type="range"
              min={35}
              max={100}
              value={settings.brightness}
              aria-label="السطوع"
              data-testid="brightness-slider"
              onChange={(e) => set({ brightness: Number(e.target.value) })}
              className="flex-1 accent-ios-blue"
            />
            <Sun className="h-6 w-6" />
          </div>
        </Group>
        <Group header="المظهر" footer="هذا الجوال يستخدم الوضع الداكن دائمًا… سعود ما يطفي الشاشة إلا الفجر.">
          <Row label="داكن" chevron={false} trailing={<Check className="h-4 w-4 text-ios-blue" />} />
        </Group>
      </>,
    );
  if (page === "sounds")
    return sub(
      <Group footer="الاهتزاز يشتغل في الأجهزة اللي تدعمه.">
        <Row label="الاهتزاز عند اللمس" chevron={false} trailing={<Toggle label="الاهتزاز عند اللمس" checked={settings.haptics} onChange={(haptics) => set({ haptics })} />} />
        <Row label="نقرات لوحة المفاتيح" chevron={false} trailing={<Toggle label="نقرات لوحة المفاتيح" checked={settings.keyboardClicks} onChange={(keyboardClicks) => set({ keyboardClicks })} />} />
        <Row label="نغمة الرنين" detail="سرب 🐝" chevron={false} />
      </Group>,
    );
  if (page === "accessibility")
    return sub(
      <Group footer="يوقف حركة التكبير عند فتح التطبيقات وإغلاقها.">
        <Row label="تقليل الحركة" chevron={false} trailing={<Toggle testId="toggle-reduce-motion" label="تقليل الحركة" checked={settings.reduceMotion} onChange={(reduceMotion) => set({ reduceMotion })} />} />
      </Group>,
    );
  if (page === "wallpaper")
    return sub(
      <div className="grid grid-cols-2 gap-4 px-6">
        {[
          { src: serbLock, label: "شاشة القفل" },
          { src: serbHome, label: "الشاشة الرئيسية" },
        ].map((w) => (
          <figure key={w.label} className="text-center">
            <img src={w.src} alt="" className="aspect-[9/19.5] w-full rounded-[18px] object-cover ring-1 ring-border" />
            <figcaption className="mt-2 text-[13px] text-muted-foreground">{w.label}</figcaption>
          </figure>
        ))}
        <p className="col-span-2 text-center text-[12px] text-muted-foreground">Beyond the Prompt 🐝</p>
      </div>,
    );
  if (page === "about")
    return sub(
      <Group>
        <Row label="الاسم" detail="iPhone سعود 🐝" chevron={false} />
        <Row label="الإصدار" detail="iOS 26.1" chevron={false} />
        <Row label="الطراز" detail="iPhone" chevron={false} />
        <Row label="السعة" detail="٢٥٦ جيجابايت" chevron={false} />
        <Row label="المتاح" detail="٣٫٢ جيجابايت (مودلات 😅)" chevron={false} />
        <Row label="الصور" detail={arabicDigits(8)} chevron={false} />
      </Group>,
      "general",
      "عام",
    );
  if (page === "general")
    return sub(
      <>
        <Group>
          <Row icon={<SettingIcon className="bg-icon-steel"><Info className="h-4 w-4" /></SettingIcon>} label="حول" onClick={() => setPage("about")} />
        </Group>
        <Group footer="يرجّع الجوال لحالته الأولى: الإعدادات، الملف المقفل، والمكالمة.">
          <Row
            icon={<SettingIcon className="bg-ios-red"><RotateCcw className="h-4 w-4" /></SettingIcon>}
            label="إعادة تعيين التجربة"
            destructive
            chevron={false}
            onClick={() => {
              phoneSettings.reset();
              try {
                sessionStorage.clear();
                localStorage.removeItem("serb.fileOpened");
              } catch {
                /* Storage unavailable. */
              }
              window.location.href = `${window.location.pathname}?reset=1`;
            }}
          />
        </Group>
      </>,
    );

  const all: { id: Page; label: string; icon: React.ReactNode; detail?: string | undefined; group: number; control?: React.ReactNode }[] = [
    { id: "root", label: "وضع الطيران", group: 1, icon: <SettingIcon className="bg-ios-amber"><Plane className="h-4 w-4" /></SettingIcon>, control: <Toggle testId="toggle-airplane" label="وضع الطيران" checked={settings.airplane} onChange={(airplane) => set({ airplane })} /> },
    { id: "wifi", label: "Wi‑Fi", group: 1, detail: settings.airplane || !settings.wifi ? "غير متصل" : settings.wifiNetwork, icon: <SettingIcon className="bg-ios-blue"><Wifi className="h-4 w-4" /></SettingIcon> },
    { id: "bluetooth", label: "البلوتوث", group: 1, detail: settings.bluetooth ? "متصل" : "إيقاف", icon: <SettingIcon className="bg-ios-blue"><Bluetooth className="h-4 w-4" /></SettingIcon> },
    { id: "root", label: "الخلوي", group: 1, detail: settings.airplane ? "وضع الطيران" : "٨٠٪ مستخدم", icon: <SettingIcon className="bg-ios-green"><Signal className="h-4 w-4" /></SettingIcon> },
    { id: "notifications", label: "الإشعارات", group: 2, icon: <SettingIcon className="bg-ios-red"><Bell className="h-4 w-4" /></SettingIcon> },
    { id: "sounds", label: "الأصوات والحس اللمسي", group: 2, icon: <SettingIcon className="bg-serb-coral"><Volume2 className="h-4 w-4" /></SettingIcon> },
    { id: "focus", label: "التركيز", group: 2, detail: settings.dnd ? "عدم الإزعاج" : undefined, icon: <SettingIcon className="bg-serb-violet"><Moon className="h-4 w-4" /></SettingIcon> },
    { id: "general", label: "عام", group: 3, icon: <SettingIcon className="bg-icon-steel"><Gear className="h-4 w-4" /></SettingIcon> },
    { id: "accessibility", label: "تسهيلات الاستخدام", group: 3, icon: <SettingIcon className="bg-ios-blue"><Accessibility className="h-4 w-4" /></SettingIcon> },
    { id: "display", label: "شاشة العرض والإضاءة", group: 3, icon: <SettingIcon className="bg-ios-blue"><Sun className="h-4 w-4" /></SettingIcon> },
    { id: "wallpaper", label: "خلفية الشاشة", group: 3, icon: <SettingIcon className="bg-serb-cyan"><ImageIcon className="h-4 w-4" /></SettingIcon> },
    { id: "battery", label: "البطارية", group: 3, detail: `${arabicDigits(19)}٪`, icon: <SettingIcon className="bg-ios-green"><BatteryMedium className="h-4 w-4" /></SettingIcon> },
    { id: "root", label: "الخصوصية والأمان", group: 3, icon: <SettingIcon className="bg-ios-blue"><Hand className="h-4 w-4" /></SettingIcon>, detail: "الملفات مقفلة 👀" },
  ];
  const q = query.trim();
  const visible = all.filter((item) => !q || item.label.includes(q));
  return (
    <AppScreen testId="settings-app">
      <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto">
        <LargeTitle>الإعدادات</LargeTitle>
        <div className="px-4 pb-4">
          <SearchField value={query} onChange={setQuery} />
        </div>
        {!q && (
          <Group>
            <Tap onClick={() => setPage("about")} className="flex w-full items-center gap-3 px-4 py-3 text-right">
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-serb-violet text-[22px] font-semibold">
                {Array.from(LOCK_OWNER)[0]}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[19px] font-semibold">{LOCK_OWNER}</span>
                <span className="block text-[12px] text-muted-foreground">حساب Apple، iCloud، والمزيد</span>
                <span className="block text-[12px] text-muted-foreground">ليدر سرب 🐝 · Beyond the Prompt</span>
              </span>
            </Tap>
          </Group>
        )}
        {[1, 2, 3].map((group) => {
          const rows = visible.filter((item) => item.group === group);
          if (!rows.length) return null;
          return (
            <Group key={group}>
              {rows.map((item) => (
                <Row
                  key={item.label}
                  testId={`settings-row-${item.label}`}
                  icon={item.icon}
                  label={item.label}
                  detail={item.detail}
                  trailing={item.control}
                  chevron={!item.control}
                  onClick={item.control ? undefined : () => (item.id === "root" ? showToast(`${item.label}: ${item.detail ?? "تمام"}`) : setPage(item.id))}
                />
              ))}
            </Group>
          );
        })}
        {q && visible.length === 0 && <p className="px-4 py-10 text-center text-muted-foreground">لا توجد نتائج لـ «{q}»</p>}
      </div>
      {toast}
    </AppScreen>
  );
}

const TITLES: Record<Page, string> = {
  root: "الإعدادات",
  wifi: "Wi‑Fi",
  bluetooth: "البلوتوث",
  notifications: "الإشعارات",
  focus: "التركيز",
  battery: "البطارية",
  display: "شاشة العرض والإضاءة",
  sounds: "الأصوات والحس اللمسي",
  accessibility: "تسهيلات الاستخدام",
  wallpaper: "خلفية الشاشة",
  general: "عام",
  about: "حول",
};
function isPage(value: unknown): value is Page {
  return typeof value === "string" && value in TITLES;
}
