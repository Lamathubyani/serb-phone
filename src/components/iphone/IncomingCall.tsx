import { useRef } from "react";
import { Bell, MessageCircle, Phone, PhoneOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatMessageTime } from "@/lib/messageTime";
import {
  INCOMING_CALL,
  acceptIncomingCall,
  dismissCallBanner,
  finishIncomingCall,
  useWhatsAppSession,
} from "@/lib/whatsappSession";
import { IosAppIcon } from "./IosAppIcon";
import { SerbWallpaper } from "./SerbWallpaper";
import { useExitingBanner } from "@/lib/phoneMotion";

export function IncomingCall({ onOpenChat }: { onOpenChat: (id: string) => void }) {
  const session = useWhatsAppSession();
  const { displayed: banner, exiting } = useExitingBanner(session.callBanner ? true : null);
  const swipeY = useRef<number | null>(null);
  const call = INCOMING_CALL;
  if (!call) return null;
  if (session.callPhase !== "idle")
    return (
      <div
        dir="rtl"
        data-testid="incoming-call"
        className={`phone-safe-screen absolute inset-0 z-[60] flex flex-col items-center overflow-hidden bg-hardware text-icon-paper ${session.callPhase === "ringing" ? "call-shake" : ""}`}
      >
        <div aria-hidden="true" className="call-wallpaper pointer-events-none absolute inset-0">
          <SerbWallpaper variant="home" />
        </div>
        <div className="relative mt-12 text-center">
          <p dir="auto" className="text-[40px] font-light">
            {call.from}
          </p>
          <p className="mt-2 text-[17px] text-icon-paper/65">صوت WhatsApp</p>
          {session.callPhase === "connecting" && <p className="mt-6 text-[17px]">جارٍ الاتصال…</p>}
          {session.callPhase === "ended" && <p className="mt-6 text-[17px]">انتهت المكالمة</p>}
        </div>
        <div className="relative flex w-full min-h-0 flex-1 flex-col justify-end px-10 pb-12">
          {session.callPhase === "ringing" && (
            <>
              <div className="mb-10 flex justify-between">
                <Button
                  variant="ios"
                  size="unstyled"
                  className="flex w-20 flex-col gap-2 text-[12px]"
                >
                  <Bell className="h-6 w-6" />
                  <span>تذكير</span>
                </Button>
                <Button
                  variant="ios"
                  size="unstyled"
                  className="flex w-20 flex-col gap-2 text-[12px]"
                >
                  <MessageCircle className="h-6 w-6" />
                  <span>رسالة</span>
                </Button>
              </div>
              <div className="flex justify-between">
                <Button
                  variant="ios"
                  size="unstyled"
                  onClick={finishIncomingCall}
                  className="flex w-20 flex-col gap-3 text-[14px]"
                >
                  <span className="call-pulse flex h-[72px] w-[72px] items-center justify-center rounded-full bg-ios-red">
                    <PhoneOff className="h-8 w-8" />
                  </span>
                  <span>رفض</span>
                </Button>
                <Button
                  variant="ios"
                  size="unstyled"
                  onClick={acceptIncomingCall}
                  className="flex w-20 flex-col gap-3 text-[14px]"
                >
                  <span className="call-pulse flex h-[72px] w-[72px] items-center justify-center rounded-full bg-ios-green">
                    <Phone className="h-8 w-8" />
                  </span>
                  <span>قبول</span>
                </Button>
              </div>
            </>
          )}
        </div>
      </div>
    );
  if (!banner) return null;
  return (
    <div
      dir="rtl"
      data-testid={exiting ? "lama-call-banner-exiting" : "lama-call-banner"}
      className={`file-notification-position ${exiting ? "banner-exit pointer-events-none" : "animate-ios-notif"} absolute inset-x-3 z-[60]`}
      onPointerDown={(event) => {
        swipeY.current = event.clientY;
      }}
      onPointerMove={(event) => {
        if (swipeY.current !== null && swipeY.current - event.clientY > 24) {
          swipeY.current = null;
          dismissCallBanner();
        }
      }}
      onPointerUp={(event) => {
        if (swipeY.current !== null && swipeY.current - event.clientY > 24) dismissCallBanner();
        swipeY.current = null;
      }}
      onPointerCancel={() => {
        swipeY.current = null;
      }}
    >
      <Button
        variant="ios"
        size="unstyled"
        onClick={() => {
          if (!session.callBanner) return;
          dismissCallBanner();
          onOpenChat(call.thenMessage.chat || call.chat);
        }}
        className="call-notification flex w-full justify-start gap-3 rounded-[22px] p-3 text-right text-foreground"
      >
        <IosAppIcon appId="whatsapp" size="sm" />
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <span dir="auto" className="text-[14px] font-semibold">
              {call.from}
            </span>
            {call.thenMessage.t && (
              <span dir="auto" className="text-[10px] text-muted-foreground">
                {formatMessageTime(call.thenMessage.t)}
              </span>
            )}
          </div>
          {call.thenMessage.text && (
            <p dir="auto" className="mt-1 whitespace-pre-line text-[12px]">
              {call.thenMessage.text}
            </p>
          )}
        </div>
      </Button>
    </div>
  );
}
