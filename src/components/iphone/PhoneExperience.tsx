import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { useNavigate } from "@tanstack/react-router";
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
import { FINAL_NOTE, NOTES_DATA, PHOTOS_DATA } from "@/data/serbData";
import { useRiyadhClock } from "@/lib/riyadhClock";
import type { AppId, PhoneLaunchTarget } from "@/types/iphone";

import { NotificationBanner } from "@/components/iphone/NotificationBanner";
import {
  asBanner,
  dismissFileNotification,
  getFileNotification,
  resetFileExperience,
  subscribeFileNotification,
  trackOpenedApp,
  type FileLink,
} from "@/lib/fileExperience";
export function SerbPhoneExperience({ discordDestination }: { discordDestination?: FileLink }) {
  const navigate = useNavigate();
  const notice = useSyncExternalStore(subscribeFileNotification, getFileNotification, () => null);
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("reset") === "1") {
      resetFileExperience();
      window.history.replaceState(
        window.history.state,
        "",
        window.location.pathname + window.location.hash,
      );
    }
    if (discordDestination) {
      trackOpenedApp("discord");
      setIsLocked(false);
      setShowSwitcher(false);
      setActiveApp("discord");
    }
  }, [discordDestination?.server, discordDestination?.channel]);
  const { timeStr, gregorianDate, hijriDate } = useRiyadhClock();
  const [isLocked, setIsLocked] = useState(!discordDestination);
  const [activeApp, setActiveApp] = useState<AppId | null>(discordDestination ? "discord" : null);
  const [showSwitcher, setShowSwitcher] = useState(false);
  const [recentApps, setRecentApps] = useState<AppId[]>([]);
  const [visitedApps, setVisitedApps] = useState<AppId[]>([]);
  const [discordChannelId, setDiscordChannelId] = useState<string | undefined>(undefined);
  const [whatsappChatId, setWhatsappChatId] = useState<string | undefined>(undefined);
  const [photoIndex, setPhotoIndex] = useState<number | undefined>(undefined);
  const [noteTitle, setNoteTitle] = useState<string | undefined>(undefined);
  const [filesOpenLocked, setFilesOpenLocked] = useState(false);
  const [jumpToPinned, setJumpToPinned] = useState(false);
  const [revealOpen, setRevealOpen] = useState(false);
  const [autoRevealed, setAutoRevealed] = useState(false);

  const openDiscord = useCallback(
    (link: FileLink) => {
      trackOpenedApp("discord");
      setIsLocked(false);
      setShowSwitcher(false);
      setActiveApp("discord");
      setRecentApps((prev) =>
        (["discord", ...prev.filter((id) => id !== "discord")] as AppId[]).slice(0, 5),
      );
      setVisitedApps((prev) => (prev.includes("discord") ? prev : [...prev, "discord" as const]));
      void navigate({ to: "/discord/$server/$channel", params: link });
    },
    [navigate],
  );

  const openApp = useCallback(
    (target: PhoneLaunchTarget) => {
      if (target.appId === "discord") {
        openDiscord({
          server: target.discordServerId ?? "serb",
          channel: target.discordChannelId ?? "welcome",
        });
        return;
      }
      trackOpenedApp(target.appId);
      setJumpToPinned(target.whatsappPinned === true);
      setFilesOpenLocked(target.filesOpenLocked === true);
      setIsLocked(false);
      setShowSwitcher(false);
      if (target.discordChannelId !== undefined) setDiscordChannelId(target.discordChannelId);
      if (target.whatsappChatId !== undefined) setWhatsappChatId(target.whatsappChatId);
      else if (target.appId === "whatsapp") setWhatsappChatId(undefined);
      if (target.photoIndex !== undefined) setPhotoIndex(target.photoIndex);
      else if (target.appId === "photos") setPhotoIndex(undefined);
      if (target.noteTitle !== undefined) setNoteTitle(target.noteTitle);
      else if (target.appId === "notes") setNoteTitle(undefined);
      setActiveApp(target.appId);
      setRecentApps((prev) =>
        [target.appId, ...prev.filter((id) => id !== target.appId)].slice(0, 5),
      );
      setVisitedApps((prev) => (prev.includes(target.appId) ? prev : [...prev, target.appId]));
    },
    [openDiscord],
  );

  const openPhoto = useCallback(
    (index: number) => openApp({ appId: "photos", photoIndex: index }),
    [openApp],
  );

  const openNote = useCallback(
    (title: string) => openApp({ appId: "notes", noteTitle: title }),
    [openApp],
  );
  void openPhoto;
  void openNote;

  const handleUnlock = useCallback(
    (target?: PhoneLaunchTarget) => {
      if (target) {
        openApp(target);
      } else {
        setIsLocked(false);
      }
    },
    [openApp],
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
        return (
          <DiscordApp
            serverId={discordDestination?.server ?? "serb"}
            channelId={discordDestination?.channel ?? discordChannelId ?? "welcome"}
            onSelectRoute={openDiscord}
            onOpenLockedFile={() => openApp({ appId: "files", filesOpenLocked: true })}
          />
        );
      case "whatsapp":
        return <WhatsAppApp initialChatId={whatsappChatId} initialPinned={jumpToPinned} />;
      case "photos":
        return <PhotosApp photos={PHOTOS_DATA} initialPhotoIndex={photoIndex} />;
      case "notes":
        return <NotesApp notes={NOTES_DATA} initialNoteTitle={noteTitle} />;
      case "files":
        return (
          <FilesApp
            initialOpen={filesOpenLocked}
            onOpenHint={(chat) =>
              openApp({ appId: "whatsapp", whatsappChatId: chat, whatsappPinned: true })
            }
            onOpenDiscord={openDiscord}
          />
        );
      default:
        return null;
    }
  };

  return (
    <main className="serb-stage-bg relative flex h-dvh w-full flex-col items-center justify-center overflow-hidden p-0 min-[600px]:h-auto min-[600px]:min-h-dvh min-[600px]:px-3 min-[600px]:py-4">
      <IphoneFrame
        timeStr={timeStr}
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
          <LockScreen
            timeStr={timeStr}
            gregorianDate={gregorianDate}
            hijriDate={hijriDate}
            onUnlock={handleUnlock}
          />
        ) : showSwitcher ? (
          <AppSwitcher
            recentApps={recentApps}
            onSelectApp={(appId) => openApp({ appId })}
            onDismissApp={(appId) => setRecentApps((prev) => prev.filter((id) => id !== appId))}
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
        <NotificationBanner
          notification={notice ? asBanner(notice) : null}
          onDismiss={dismissFileNotification}
          onTap={() => {
            if (!notice) return;
            dismissFileNotification();
            if (notice.app === "discord" && notice.server && notice.channel) {
              openDiscord({ server: notice.server, channel: notice.channel });
              return;
            }
            if (notice.app === "whatsapp") {
              openApp({ appId: "whatsapp", whatsappChatId: notice.chat });
              return;
            }
            if (notice.app === "notes") {
              const note = NOTES_DATA.find((n) => n.title.startsWith("Stratum 🦅"));
              if (note) openNote(note.title);
              else openApp({ appId: "notes" });
              return;
            }
            if (notice.app === "photos") {
              const index = PHOTOS_DATA.findIndex((p) => p.file === "PHOTO_1");
              if (index >= 0) openPhoto(index);
              else openApp({ appId: "photos" });
              return;
            }
            openApp({ appId: notice.app });
          }}
        />
      </IphoneFrame>

      <div className="mt-3 hidden h-7 items-center justify-center gap-5 text-foreground/45 min-[600px]:flex">
        <Button
          variant="ios"
          size="unstyled"
          aria-label={isLocked ? "فتح الشاشة" : "شاشة القفل"}
          title={isLocked ? "فتح الشاشة" : "شاشة القفل"}
          onClick={() => {
            setShowSwitcher(false);
            setActiveApp(null);
            setIsLocked((locked) => !locked);
          }}
          className="h-7 w-7 rounded-full hover:text-foreground"
        >
          <Lock className="h-3.5 w-3.5" />
        </Button>
        <Button
          variant="ios"
          size="unstyled"
          aria-label="مبدل التطبيقات"
          title="مبدل التطبيقات"
          onClick={() => {
            if (isLocked) setIsLocked(false);
            setShowSwitcher((shown) => !shown);
          }}
          className="h-7 w-7 rounded-full hover:text-foreground"
        >
          <Layers className="h-3.5 w-3.5" />
        </Button>
        {FINAL_NOTE && (
          <Button
            variant="ios"
            size="unstyled"
            aria-label="الملاحظة الأخيرة"
            title="الملاحظة الأخيرة"
            onClick={() => setRevealOpen(true)}
            className="h-7 w-7 rounded-full hover:text-foreground"
          >
            <SquarePen className="h-3.5 w-3.5" />
          </Button>
        )}
      </div>

      <FinalRevealModal open={revealOpen} onClose={() => setRevealOpen(false)} />
    </main>
  );
}
