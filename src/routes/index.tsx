import { useCallback, useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Layers, Lock, SquarePen } from "lucide-react";
import { DiscordApp } from "@/components/apps/DiscordApp";
import { FilesApp } from "@/components/apps/FilesApp";
import { NotesApp } from "@/components/apps/NotesApp";
import { PhotosApp } from "@/components/apps/PhotosApp";
import { WhatsAppApp } from "@/components/apps/WhatsAppApp";
import { AppSwitcher } from "@/components/iphone/AppSwitcher";
import { FinalRevealModal } from "@/components/iphone/FinalRevealModal";
import { HomeScreen } from "@/components/iphone/HomeScreen";
import { IphoneFrame } from "@/components/iphone/IphoneFrame";
import { LockScreen } from "@/components/iphone/LockScreen";
import { NotificationBanner } from "@/components/iphone/NotificationBanner";
import {
  FINAL_NOTE,
  LOCK_SCREEN_NOTIFICATIONS,
  LOCK_SCREEN_TIME,
  PHOTOS,
} from "@/data/serbData";
import type { AppId, BannerNotification, PhoneLaunchTarget } from "@/types/iphone";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "سرب | Serb" },
      {
        name: "description",
        content: "سرب | Serb",
      },
      { property: "og:title", content: "سرب | Serb" },
      {
        property: "og:description",
        content: "سرب | Serb",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SerbPhoneExperience,
});

function SerbPhoneExperience() {
  const [isLocked, setIsLocked] = useState(true);
  const [activeApp, setActiveApp] = useState<AppId | null>(null);
  const [showSwitcher, setShowSwitcher] = useState(false);
  const [recentApps, setRecentApps] = useState<AppId[]>([]);
  const [visitedApps, setVisitedApps] = useState<AppId[]>([]);
  const [discordChannelId, setDiscordChannelId] = useState<string | undefined>(undefined);
  const [whatsappChatId, setWhatsappChatId] = useState<string | undefined>(undefined);
  const [banner, setBanner] = useState<BannerNotification | null>(null);
  const [bannerShownOnce, setBannerShownOnce] = useState(false);
  const [revealOpen, setRevealOpen] = useState(false);
  const [autoRevealed, setAutoRevealed] = useState(false);

  useEffect(() => {
    if (isLocked || bannerShownOnce) return;
    const firstNotif = LOCK_SCREEN_NOTIFICATIONS[0];
    if (!firstNotif) return;
    const showTimer = setTimeout(() => {
      setBanner(firstNotif);
      setBannerShownOnce(true);
    }, 2800);
    return () => clearTimeout(showTimer);
  }, [isLocked, bannerShownOnce]);

  useEffect(() => {
    if (!banner) return;
    const hideTimer = setTimeout(() => setBanner(null), 8500);
    return () => clearTimeout(hideTimer);
  }, [banner]);

  const openApp = useCallback((target: PhoneLaunchTarget) => {
    setIsLocked(false);
    setShowSwitcher(false);
    setBanner(null);
    if (target.discordChannelId !== undefined) setDiscordChannelId(target.discordChannelId);
    else if (target.appId === "discord") setDiscordChannelId(undefined);
    if (target.whatsappChatId !== undefined) setWhatsappChatId(target.whatsappChatId);
    else if (target.appId === "whatsapp") setWhatsappChatId(undefined);
    setActiveApp(target.appId);
    setRecentApps((prev) => [target.appId, ...prev.filter((id) => id !== target.appId)].slice(0, 5));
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
      if (FINAL_NOTE && !autoRevealed && visitedApps.length >= 3) {
        setAutoRevealed(true);
        setTimeout(() => setRevealOpen(true), 450);
      }
    }
  }, [isLocked, showSwitcher, activeApp, autoRevealed, visitedApps.length]);

  const renderActiveApp = () => {
    switch (activeApp) {
      case "discord":
        return <DiscordApp initialChannelId={discordChannelId} />;
      case "whatsapp":
        return <WhatsAppApp initialChatId={whatsappChatId} />;
      case "photos":
        return <PhotosApp photos={PHOTOS} />;
      case "notes":
        return <NotesApp />;
      case "files":
        return <FilesApp />;
      default:
        return null;
    }
  };

  return (
    <main className="serb-stage-bg relative flex h-dvh w-full flex-col items-center justify-center overflow-hidden p-0 min-[600px]:h-auto min-[600px]:min-h-dvh min-[600px]:px-3 min-[600px]:py-4">
      <IphoneFrame
        timeStr={LOCK_SCREEN_TIME}
        isLocked={isLocked}
        hasOpenApp={Boolean(activeApp) && !showSwitcher}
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
          if (!isLocked && activeApp) handleSwipeHome();
        }}
      >
        {isLocked ? (
          <LockScreen timeStr={LOCK_SCREEN_TIME} onUnlock={handleUnlock} />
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

        {!isLocked && (
          <NotificationBanner
            notification={banner}
            onTap={(notif) => openApp(notif.target)}
            onDismiss={() => setBanner(null)}
          />
        )}
      </IphoneFrame>

      <div className="mt-3 hidden h-7 items-center justify-center gap-5 text-foreground/45 min-[600px]:flex">
        <Button variant="ios" size="unstyled" aria-label={isLocked ? "فتح الشاشة" : "شاشة القفل"} title={isLocked ? "فتح الشاشة" : "شاشة القفل"} onClick={() => { setShowSwitcher(false); setActiveApp(null); setIsLocked((locked) => !locked); }} className="h-7 w-7 rounded-full hover:text-foreground"><Lock className="h-3.5 w-3.5" /></Button>
        <Button variant="ios" size="unstyled" aria-label="مبدل التطبيقات" title="مبدل التطبيقات" onClick={() => { if (isLocked) setIsLocked(false); setShowSwitcher((shown) => !shown); }} className="h-7 w-7 rounded-full hover:text-foreground"><Layers className="h-3.5 w-3.5" /></Button>
        {FINAL_NOTE && (
          <Button variant="ios" size="unstyled" aria-label="الملاحظة الأخيرة" title="الملاحظة الأخيرة" onClick={() => setRevealOpen(true)} className="h-7 w-7 rounded-full hover:text-foreground"><SquarePen className="h-3.5 w-3.5" /></Button>
        )}
      </div>

      <FinalRevealModal open={revealOpen} onClose={() => setRevealOpen(false)} />
    </main>
  );
}
