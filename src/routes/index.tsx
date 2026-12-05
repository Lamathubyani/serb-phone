import { useCallback, useEffect, useState } from "react";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Layers, Lock, Sparkles } from "lucide-react";
import { CalendarApp } from "@/components/apps/CalendarApp";
import { CameraApp } from "@/components/apps/CameraApp";
import { ClockApp } from "@/components/apps/ClockApp";
import { DiscordApp } from "@/components/apps/DiscordApp";
import { FilesApp } from "@/components/apps/FilesApp";
import { MailApp } from "@/components/apps/MailApp";
import { MapsApp } from "@/components/apps/MapsApp";
import { MusicApp } from "@/components/apps/MusicApp";
import { NotesApp } from "@/components/apps/NotesApp";
import { PhotosApp } from "@/components/apps/PhotosApp";
import { RemindersApp } from "@/components/apps/RemindersApp";
import { SettingsApp } from "@/components/apps/SettingsApp";
import { WeatherApp } from "@/components/apps/WeatherApp";
import { WhatsAppApp } from "@/components/apps/WhatsAppApp";
import { AppSwitcher } from "@/components/iphone/AppSwitcher";
import { FinalRevealModal } from "@/components/iphone/FinalRevealModal";
import { HomeScreen } from "@/components/iphone/HomeScreen";
import { IphoneFrame } from "@/components/iphone/IphoneFrame";
import { LockScreen } from "@/components/iphone/LockScreen";
import { NotificationBanner } from "@/components/iphone/NotificationBanner";
import { LOCK_SCREEN_NOTIFICATIONS } from "@/data/sarabData";
import { listSarabPhotos } from "@/lib/sarab-gallery.functions";
import type { AppId, BannerNotification, PhoneLaunchTarget } from "@/types/iphone";

const sarabPhotosQueryOptions = queryOptions({
  queryKey: ["sarab-photos"],
  queryFn: () => listSarabPhotos(),
  staleTime: 60_000,
});

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "SARAB | سرب — استكشف جوال سعود" },
      {
        name: "description",
        content:
          "استكشف جوال سعود، قائد مجتمع سرب للذكاء الاصطناعي — ديسكورد، واتساب، ذكريات سرب، الملاحظات، والفعاليات.",
      },
      { property: "og:title", content: "SARAB | سرب — استكشف جوال سعود" },
      {
        property: "og:description",
        content:
          "استكشف جوال سعود، قائد مجتمع سرب للذكاء الاصطناعي — ديسكورد، واتساب، ذكريات سرب، الملاحظات، والفعاليات.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(sarabPhotosQueryOptions),
  component: SarabPhoneExperience,
});

function formatRiyadhTime(date: Date): string {
  return date.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "Asia/Riyadh",
  });
}

function SarabPhoneExperience() {
  const { data: photos } = useSuspenseQuery(sarabPhotosQueryOptions);

  const [isLocked, setIsLocked] = useState(true);
  const [activeApp, setActiveApp] = useState<AppId | null>(null);
  const [showSwitcher, setShowSwitcher] = useState(false);
  const [recentApps, setRecentApps] = useState<AppId[]>(["discord", "whatsapp", "photos"]);
  const [visitedApps, setVisitedApps] = useState<AppId[]>([]);
  const [discordChannelId, setDiscordChannelId] = useState<string>("event-planning");
  const [whatsappChatId, setWhatsappChatId] = useState<string | undefined>(undefined);
  const [openPhotoManager, setOpenPhotoManager] = useState(false);
  const [banner, setBanner] = useState<BannerNotification | null>(null);
  const [bannerShownOnce, setBannerShownOnce] = useState(false);
  const [revealOpen, setRevealOpen] = useState(false);
  const [autoRevealed, setAutoRevealed] = useState(false);
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const [nowPlayingTitle, setNowPlayingTitle] = useState<string | null>(null);
  const [timeStr, setTimeStr] = useState("21:41");

  useEffect(() => {
    setTimeStr(formatRiyadhTime(new Date()));
    const id = setInterval(() => setTimeStr(formatRiyadhTime(new Date())), 30_000);
    return () => clearInterval(id);
  }, []);

  // Trigger the iconic external WhatsApp notification from Mom shortly after unlocking
  useEffect(() => {
    if (isLocked || bannerShownOnce) return;
    const showTimer = setTimeout(() => {
      const momNotif = LOCK_SCREEN_NOTIFICATIONS[0];
      if (momNotif) {
        setBanner(momNotif);
        setBannerShownOnce(true);
      }
    }, 2800);
    return () => clearTimeout(showTimer);
  }, [isLocked, bannerShownOnce]);

  // Auto-dismiss external banner so it never permanently covers the screen
  useEffect(() => {
    if (!banner) return;
    const hideTimer = setTimeout(() => setBanner(null), 8500);
    return () => clearTimeout(hideTimer);
  }, [banner]);

  const openApp = useCallback((target: PhoneLaunchTarget) => {
    setIsLocked(false);
    setShowSwitcher(false);
    setBanner(null);
    if (target.discordChannelId) setDiscordChannelId(target.discordChannelId);
    if (target.whatsappChatId !== undefined) setWhatsappChatId(target.whatsappChatId);
    else if (target.appId === "whatsapp") setWhatsappChatId(undefined);
    setOpenPhotoManager(Boolean(target.openPhotoManager));
    setActiveApp(target.appId);
    setRecentApps((prev) => [target.appId, ...prev.filter((id) => id !== target.appId)].slice(0, 6));
    setVisitedApps((prev) => (prev.includes(target.appId) ? prev : [...prev, target.appId]));
  }, []);

  const handleUnlock = useCallback(
    (target?: PhoneLaunchTarget) => {
      if (target) {
        openApp(target);
      } else {
        setIsLocked(false);
      }
    },
    [openApp]
  );

  const handleSwipeHome = useCallback(() => {
    if (isLocked) {
      setIsLocked(false);
      return;
    }
    if (showSwitcher) {
      setShowSwitcher(false);
      return;
    }
    if (activeApp) {
      setActiveApp(null);
      setOpenPhotoManager(false);
      if (!autoRevealed && visitedApps.length >= 3) {
        setAutoRevealed(true);
        setTimeout(() => setRevealOpen(true), 450);
      }
    }
  }, [isLocked, showSwitcher, activeApp, autoRevealed, visitedApps.length]);

  const handleToggleMusic = useCallback(
    (trackTitle?: string) => {
      if (trackTitle && isMusicPlaying && nowPlayingTitle !== trackTitle) {
        setNowPlayingTitle(trackTitle);
        return;
      }
      const next = !isMusicPlaying;
      setIsMusicPlaying(next);
      setNowPlayingTitle(next ? trackTitle ?? "سهرة تجهيز دفعة 8" : null);
    },
    [isMusicPlaying, nowPlayingTitle]
  );

  const renderActiveApp = () => {
    switch (activeApp) {
      case "discord":
        return <DiscordApp initialChannelId={discordChannelId} />;
      case "whatsapp":
        return <WhatsAppApp initialChatId={whatsappChatId} />;
      case "photos":
        return <PhotosApp photos={photos} initialOpenManager={openPhotoManager} />;
      case "camera":
        return (
          <CameraApp
            latestPhoto={photos[0]}
            onOpenPhotos={() => openApp({ appId: "photos" })}
          />
        );
      case "notes":
        return <NotesApp />;
      case "calendar":
        return <CalendarApp />;
      case "reminders":
        return <RemindersApp />;
      case "clock":
        return <ClockApp />;
      case "music":
        return <MusicApp isPlaying={isMusicPlaying} onTogglePlay={handleToggleMusic} />;
      case "files":
        return <FilesApp />;
      case "settings":
        return (
          <SettingsApp
            onOpenPhotoManager={() => openApp({ appId: "photos", openPhotoManager: true })}
            onOpenReveal={() => setRevealOpen(true)}
          />
        );
      case "weather":
        return <WeatherApp />;
      case "maps":
        return <MapsApp />;
      case "mail":
        return <MailApp />;
      default:
        return null;
    }
  };

  return (
    <main className="sarab-stage-bg relative flex min-h-dvh w-full flex-col items-center justify-center overflow-hidden px-3 py-4">
      {/* Centered Titanium iPhone Experience */}
      <IphoneFrame
        timeStr={timeStr}
        isLocked={isLocked}
        hasOpenApp={Boolean(activeApp) && !showSwitcher}
        nowPlayingTitle={nowPlayingTitle}
        onSwipeHome={handleSwipeHome}
        onOpenSwitcher={() => {
          if (!isLocked) setShowSwitcher((s) => !s);
        }}
        onToggleLock={() => {
          setShowSwitcher(false);
          setActiveApp(null);
          setIsLocked((l) => !l);
        }}
        onTapIsland={() => {
          if (nowPlayingTitle) openApp({ appId: "music" });
          else if (!isLocked && activeApp) handleSwipeHome();
        }}
      >
        {isLocked ? (
          <LockScreen timeStr={timeStr} onUnlock={handleUnlock} />
        ) : showSwitcher ? (
          <AppSwitcher
            recentApps={recentApps}
            onSelectApp={(appId) => openApp({ appId })}
            onDismissApp={(appId) =>
              setRecentApps((prev) => prev.filter((id) => id !== appId))
            }
            onClose={() => setShowSwitcher(false)}
          />
        ) : activeApp ? (
          <div key={activeApp} className="animate-ios-open h-full w-full">
            {renderActiveApp()}
          </div>
        ) : (
          <HomeScreen
            onOpenApp={openApp}
            visitedApps={visitedApps}
            onOpenReveal={() => setRevealOpen(true)}
          />
        )}

        {/* External iOS Notification Banner */}
        {!isLocked && (
          <NotificationBanner
            notification={banner}
            onTap={(notif) => openApp(notif.target)}
            onDismiss={() => setBanner(null)}
          />
        )}
      </IphoneFrame>

      {/* Minimal Ambient Controls Bar Beneath the Phone */}
      <div className="mt-3 flex flex-wrap items-center justify-center gap-2 text-[11.5px] text-white/75">
        <button
          type="button"
          onClick={() => {
            setShowSwitcher(false);
            setActiveApp(null);
            setIsLocked((l) => !l);
          }}
          className="ios-glass inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 transition hover:bg-white/15 hover:text-white"
        >
          <Lock className="h-3.5 w-3.5" />
          <span>{isLocked ? "فتح الشاشة" : "شاشة القفل"}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            if (isLocked) setIsLocked(false);
            setShowSwitcher((s) => !s);
          }}
          className="ios-glass inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 transition hover:bg-white/15 hover:text-white"
        >
          <Layers className="h-3.5 w-3.5" />
          <span>مبدل التطبيقات</span>
        </button>

        <button
          type="button"
          onClick={() => setRevealOpen(true)}
          className="ios-glass inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sarab-cyan transition hover:bg-white/15"
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span>قصة سرب ({visitedApps.length}/14)</span>
        </button>
      </div>

      <FinalRevealModal open={revealOpen} onClose={() => setRevealOpen(false)} />
    </main>
  );
}
