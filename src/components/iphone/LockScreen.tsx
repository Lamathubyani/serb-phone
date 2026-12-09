import { useEffect, useRef, useState } from "react";
import sarabIcon from "@/assets/serb-server-icon.png";
import { haptic } from "@/lib/phoneSettings";
import { Camera, Flashlight, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LOCK_DATA, WHATSAPP_DATA } from "@/data/serbData";
import { useRiyadhClock } from "@/lib/riyadhClock";
import { formatMessageTime } from "@/lib/messageTime";
import { isUnlockSwipe } from "@/lib/phoneGestures";
import type { LockNotificationItem, ParsedLockData, PhoneLaunchTarget } from "@/types/iphone";
import { IosAppIcon } from "./IosAppIcon";
import { SerbWallpaper } from "./SerbWallpaper";
import { SystemAppIcon } from "./SystemAppIcon";

interface LockScreenProps {
  timeStr: string;
  gregorianDate: string;
  hijriDate: string;
  onUnlock: (target?: PhoneLaunchTarget) => void;
  lockData?: ParsedLockData;
}
export function notificationGroups(notifications: LockNotificationItem[], stack = false) {
  const groups: { notification: LockNotificationItem; index: number }[][] = [];
  notifications.forEach((notification, index) => {
    const last = groups[groups.length - 1];
    if (stack && notification.chat && notification.chat === last?.[0]?.notification.chat)
      last.push({ notification, index });
    else groups.push([{ notification, index }]);
  });
  return groups;
}

export function LockScreen({
  timeStr,
  gregorianDate,
  hijriDate,
  onUnlock,
  lockData = LOCK_DATA,
}: LockScreenProps) {
  const [expanded, setExpanded] = useState<Set<number>>(new Set());
  const [drag, setDrag] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const [torch, setTorch] = useState(false);
  // A single SARAB notification arrives a few seconds after the lock screen appears.
  const [sarabArrived, setSarabArrived] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => {
      setSarabArrived(true);
      haptic(12);
    }, 2600);
    return () => clearTimeout(timer);
  }, []);
  const start = useRef<number | null>(null);
  const clock = useRiyadhClock();
  const groups = notificationGroups(lockData.notifications, lockData.stackSameChat);
  const toggle = (index: number) =>
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
  const card = (
    notif: LockNotificationItem,
    index: number,
    isStack: boolean,
    groupIndex: number,
  ) => {
    const app = notif.app ?? "whatsapp";
    const chat = WHATSAPP_DATA.chats.find((item) => item.id === notif.chat);
    const title =
      app === "battery" ? "البطارية" : app === "calendar" ? "التقويم" : chat?.name || notif.from;
    const body =
      app === "whatsapp" && notif.group && notif.from ? `${notif.from}: ${notif.text}` : notif.text;
    return (
      <Button
        variant="ios"
        size="unstyled"
        key={index}
        data-testid={`lock-notification-${index}`}
        onClick={() => {
          if (isStack) toggle(groupIndex);
          else if (app === "whatsapp")
            onUnlock(
              notif.chat
                ? { appId: "whatsapp", whatsappChatId: notif.chat }
                : { appId: "whatsapp" },
            );
          else if (app === "calendar") onUnlock({ appId: "calendar", focus: "2026-12-06" });
          else if (app === "battery") onUnlock({ appId: "settings", focus: "battery" });
        }}
        className="lock-notification relative flex min-h-[68px] w-full items-center gap-3 rounded-[22px] px-3 py-2.5 text-right transition active:scale-[0.98]"
      >
        <div className="notification-app-icon shrink-0">
          {app === "whatsapp" ? (
            <IosAppIcon appId="whatsapp" size="sm" />
          ) : (
            <SystemAppIcon id={app} clock={clock} small />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            {title && (
              <span dir="auto" className="min-w-0 whitespace-pre-line text-[14px] font-semibold">
                {title}
              </span>
            )}
            {notif.t && (
              <span
                dir="auto"
                className="shrink-0 whitespace-pre-line text-[10.5px] text-foreground/55"
              >
                {formatMessageTime(notif.t)}
              </span>
            )}
          </div>
          {body && (
            <p
              dir="auto"
              className="mt-1 whitespace-pre-line text-[12px] leading-[1.5] text-foreground/85"
            >
              {body}
            </p>
          )}
        </div>
      </Button>
    );
  };
  return (
    <div
      dir="rtl"
      data-testid="lock-screen"
      className="phone-lock phone-safe-screen relative flex h-full w-full flex-col overflow-hidden px-4 text-foreground select-none"
      style={{
        transform: leaving ? "translateY(-100%)" : `translateY(${-drag}px)`,
        transition: start.current === null ? "transform 350ms cubic-bezier(0.32,0.72,0,1)" : "none",
      }}
    >
      <SerbWallpaper variant="lock" />
      {torch && (
        <div
          aria-hidden="true"
          data-testid="lock-torch-glow"
          className="pointer-events-none absolute inset-x-0 top-0 z-0 h-1/2 bg-gradient-to-b from-icon-paper/25 to-transparent"
        />
      )}
      <div className="relative z-10 shrink-0 text-center">
        <div className="relative flex flex-col items-center">
          <Lock aria-hidden="true" className="lock-padlock h-[15px] w-[15px]" strokeWidth={2.4} />
          {gregorianDate && (
            <p
              dir="auto"
              data-testid="lock-gregorian-date"
              className="lock-date font-display mt-2 text-[21px] font-semibold text-foreground/90"
            >
              {gregorianDate}
            </p>
          )}
          {hijriDate && (
            <p
              dir="auto"
              data-testid="lock-hijri-date"
              className="text-[12.5px] font-medium text-foreground/65"
            >
              {hijriDate}
            </p>
          )}
          {timeStr && (
            <time
              dir="auto"
              data-testid="lock-clock"
              className="lock-clock font-display text-[100px] font-semibold leading-none tabular-nums"
            >
              {timeStr}
            </time>
          )}
          {lockData.title && (
            <div className="lost-mode-card mt-3 flex max-w-full items-center justify-center gap-2 rounded-[20px] px-4 py-3 text-foreground">
              <Lock aria-hidden="true" className="h-4 w-4 shrink-0" strokeWidth={2} />
              <h1
                dir="auto"
                data-testid="lock-title"
                className="whitespace-pre-line text-[17px] font-semibold leading-snug"
              >
                {lockData.title}
              </h1>
            </div>
          )}
        </div>
      </div>
      <div className="lock-notification-list no-scrollbar relative z-10 mt-4 min-h-0 flex-1 overflow-y-auto pb-3">
        <div className="flex flex-col gap-2">
          {sarabArrived && (
            <Button
              variant="ios"
              size="unstyled"
              data-testid="lock-sarab-notification"
              aria-label="إشعار من SARAB: فيه شيء يستحق الاكتشاف"
              onClick={() => onUnlock({ appId: "glitch" })}
              className="lock-notification lock-notification-arrive relative flex w-full items-start gap-3 rounded-[22px] px-3 py-2.5 text-right active:scale-[0.98]"
            >
              <img
                src={sarabIcon}
                alt=""
                draggable={false}
                className="mt-0.5 h-[38px] w-[38px] shrink-0 rounded-[9px] bg-hardware object-contain"
              />
              <span className="min-w-0 flex-1">
                <span className="flex items-center justify-between gap-2">
                  <span dir="ltr" className="text-[12.5px] font-semibold tracking-wide text-foreground/60">
                    SARAB
                  </span>
                  <span className="shrink-0 text-[10.5px] text-foreground/55">الآن</span>
                </span>
                <span dir="auto" className="mt-0.5 block text-[14.5px] font-semibold">
                  فيه شيء يستحق الاكتشاف 👀
                </span>
                <span dir="auto" className="mt-0.5 block text-[13px] leading-[1.45] text-foreground/85">
                  مو كل شيء يبدأ بإجابة... أحيانًا يبدأ بسؤال واحد.
                </span>
              </span>
            </Button>
          )}
          {groups.map((group, groupIndex) => {
            const top = group[0];
            if (!top) return null;
            const stacked = group.length > 1;
            const open = expanded.has(groupIndex);
            return (
              <div
                key={groupIndex}
                data-testid={`notification-stack-${groupIndex}`}
                data-count={group.length}
                data-expanded={open}
                className={`notification-stack ${stacked && !open ? "notification-stack-collapsed" : ""}`}
              >
                {stacked && !open && (
                  <div aria-hidden="true" className="notification-peeks">
                    {group.slice(1, 3).map((_, i) => (
                      <div key={i} className={`lock-notification notification-peek peek-${i}`} />
                    ))}
                  </div>
                )}
                {group.map(({ notification, index }, i) => (
                  <div
                    key={index}
                    hidden={stacked && !open && i > 0}
                    className={open && i > 0 ? "mt-2" : ""}
                  >
                    {card(notification, index, stacked, groupIndex)}
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      </div>
      <div aria-hidden="true" className="lock-logo-gap shrink-0" />
      <div
        className="relative z-10 mt-3 flex shrink-0 touch-none items-center justify-between px-5 pb-2 pt-3"
        onPointerDown={(event) => {
          start.current = event.clientY;
        }}
        onPointerMove={(event) => {
          if (start.current !== null) {
            const distance = Math.max(0, start.current - event.clientY);
            if (distance > 5) event.currentTarget.setPointerCapture(event.pointerId);
            setDrag(distance);
          }
        }}
        onPointerCancel={() => {
          start.current = null;
          setDrag(0);
        }}
        onPointerUp={(event) => {
          const distance = start.current === null ? 0 : start.current - event.clientY;
          start.current = null;
          if (isUnlockSwipe(distance, event.currentTarget.parentElement?.clientHeight ?? 800)) {
            setLeaving(true);
            setTimeout(() => onUnlock(), 350);
          } else setDrag(0);
        }}
      >
        <Button
          variant="ios"
          size="unstyled"
          aria-label="المصباح"
          aria-pressed={torch}
          data-testid="lock-flashlight"
          onClick={() => setTorch((on) => !on)}
          className={`lock-shortcut h-[50px] w-[50px] rounded-full ${torch ? "text-hardware" : "text-foreground"}`}
        >
          <Flashlight className="h-5 w-5" />
        </Button>
        <Button
          variant="ios"
          size="unstyled"
          onClick={() => onUnlock()}
          aria-label="فتح الشاشة"
          className="lock-swipe-hint h-12 rounded-full px-3 text-[13px] font-medium text-foreground/60"
        >
          <span aria-hidden="true">اسحب للأعلى للفتح</span>
        </Button>
        <Button
          variant="ios"
          size="unstyled"
          aria-label="الكاميرا"
          data-testid="lock-camera"
          onClick={() => onUnlock({ appId: "camera" })}
          className="lock-shortcut h-[50px] w-[50px] rounded-full text-foreground"
        >
          <Camera className="h-5 w-5" />
        </Button>
      </div>
    </div>
  );
}
