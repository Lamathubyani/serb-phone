import { useCallback, useEffect, useRef, useState } from "react";
import { RefreshCw, Video, Zap, ZapOff } from "lucide-react";
import { addCapture, useCameraRoll } from "@/lib/cameraRoll";
import { arabicDigits } from "@/lib/messageTime";
import { haptic } from "@/lib/phoneSettings";
import { Tap, pad2, useToast, type SystemAppProps } from "./kit";

type Mode = "فيديو" | "صورة" | "بورتريه";
const MODES: Mode[] = ["فيديو", "صورة", "بورتريه"];
const W = 390;
const H = 520;

/** Paint the simulated viewfinder: Saud's desk at the SARAB venue (back) or a sleepy selfie (front). */
export function paintScene(ctx: CanvasRenderingContext2D, t: number, front: boolean, zoom: number, portrait: boolean) {
  const sway = Math.sin(t / 900) * 3;
  ctx.save();
  ctx.clearRect(0, 0, W, H);
  ctx.translate(W / 2 + sway, H / 2 + Math.cos(t / 1100) * 2);
  ctx.scale(zoom, zoom);
  ctx.translate(-W / 2, -H / 2);
  const wall = ctx.createLinearGradient(0, 0, 0, H);
  wall.addColorStop(0, front ? "#2a2440" : "#1b1830");
  wall.addColorStop(1, front ? "#120f1f" : "#0d0b18");
  ctx.fillStyle = wall;
  ctx.fillRect(-W, -H, W * 3, H * 3);
  if (front) {
    ctx.fillStyle = "#3a3358";
    ctx.beginPath();
    ctx.ellipse(W / 2, H * 0.98, 150, 120, 0, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = "#c99a78";
    ctx.beginPath();
    ctx.ellipse(W / 2, H * 0.5, 78, 96, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#1a1410";
    ctx.beginPath();
    ctx.ellipse(W / 2, H * 0.41, 84, 52, 0, Math.PI, 0);
    ctx.fill();
    ctx.strokeStyle = "#2b1f18";
    ctx.lineWidth = 4;
    ctx.lineCap = "round";
    for (const dx of [-30, 30]) {
      ctx.beginPath();
      ctx.arc(W / 2 + dx, H * 0.49, 12, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(W / 2, H * 0.57, 18, 0.2 * Math.PI, 0.8 * Math.PI);
    ctx.stroke();
    ctx.fillStyle = "rgba(255,255,255,0.9)";
    ctx.font = "600 15px -apple-system, 'SF Arabic', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("حظي… مغمض مرة ثانية 😅", W / 2, H * 0.14);
  } else {
    ctx.fillStyle = "#f2f2f5";
    ctx.fillRect(40, 60, 310, 170);
    ctx.fillStyle = "#6d4bd8";
    ctx.font = "700 28px -apple-system, 'SF Pro Display', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("Beyond the Prompt", W / 2, 125);
    ctx.fillStyle = "#2c2c3a";
    ctx.font = "500 17px -apple-system, 'SF Arabic', sans-serif";
    ctx.fillText("سرب 🐝  ·  الاثنين والثلوث", W / 2, 165);
    ctx.font = "14px -apple-system, sans-serif";
    ctx.fillStyle = "#8a8aa0";
    ctx.fillText("Trend Tech · Paper → Plain Words · From Scratch", W / 2, 200);
    const notes = ["#ffd54a", "#7fe0c1", "#ff9db0"];
    notes.forEach((color, i) => {
      ctx.save();
      ctx.translate(60 + i * 40, 250 + (i % 2) * 10);
      ctx.rotate((i - 1) * 0.08);
      ctx.fillStyle = color;
      ctx.fillRect(0, 0, 34, 34);
      ctx.restore();
    });
    ctx.fillStyle = "#3b3b48";
    ctx.fillRect(0, 390, W, 160);
    ctx.fillStyle = "#24242e";
    ctx.fillRect(110, 300, 190, 120);
    ctx.fillStyle = "#0f1730";
    ctx.fillRect(118, 308, 174, 104);
    const nodes = [
      [150, 340], [200, 330], [250, 350], [175, 385], [235, 395], [265, 330], [205, 365],
    ] as const;
    ctx.strokeStyle = "rgba(160,140,255,0.55)";
    ctx.lineWidth = 1.2;
    nodes.forEach(([x, y], i) => {
      const [nx, ny] = nodes[(i + 2) % nodes.length]!;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(nx, ny);
      ctx.stroke();
    });
    nodes.forEach(([x, y], i) => {
      ctx.fillStyle = i === 6 ? "#c7b8ff" : "#8b7bff";
      ctx.beginPath();
      ctx.arc(x, y, i === 6 ? 5 + Math.sin(t / 300) : 3.5, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.fillStyle = "#1a1a22";
    ctx.beginPath();
    ctx.moveTo(95, 420);
    ctx.lineTo(315, 420);
    ctx.lineTo(330, 432);
    ctx.lineTo(80, 432);
    ctx.fill();
    ctx.fillStyle = "#e9e2d6";
    ctx.fillRect(320, 370, 30, 38);
    ctx.fillStyle = "#7fbf6a";
    ctx.fillRect(323, 373, 24, 10);
    ctx.strokeStyle = "rgba(255,255,255,0.35)";
    ctx.beginPath();
    ctx.moveTo(330 + Math.sin(t / 400) * 3, 365);
    ctx.quadraticCurveTo(340, 350, 333 + Math.cos(t / 500) * 3, 335);
    ctx.stroke();
  }
  ctx.restore();
  if (portrait) {
    const v = ctx.createRadialGradient(W / 2, H / 2, 120, W / 2, H / 2, 300);
    v.addColorStop(0, "rgba(0,0,0,0)");
    v.addColorStop(1, "rgba(0,0,0,0.55)");
    ctx.fillStyle = v;
    ctx.fillRect(0, 0, W, H);
  }
}

export function CameraApp({ onOpenApp }: SystemAppProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const stream = useRef<MediaStream | null>(null);
  const [mode, setMode] = useState<Mode>("صورة");
  const [front, setFront] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [flash, setFlash] = useState(false);
  const [flashing, setFlashing] = useState(false);
  const [live, setLive] = useState(false);
  const [recording, setRecording] = useState<number | null>(null);
  const [now, setNow] = useState(0);
  const [toast, showToast] = useToast();
  const shots = useCameraRoll();
  const last = shots.at(-1);

  useEffect(() => {
    if (live) return;
    const ctx = canvas.current?.getContext?.("2d");
    if (!ctx) return;
    let frame = 0;
    const loop = (t: number) => {
      paintScene(ctx, t, front, zoom, mode === "بورتريه");
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [front, zoom, mode, live]);
  useEffect(() => {
    if (recording === null) return;
    const id = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(id);
  }, [recording]);
  const stopStream = useCallback(() => {
    stream.current?.getTracks().forEach((track) => track.stop());
    stream.current = null;
  }, []);
  useEffect(() => stopStream, [stopStream]);

  const startLive = async () => {
    if (live) {
      stopStream();
      setLive(false);
      return;
    }
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error("unsupported");
      const media = await navigator.mediaDevices.getUserMedia({ video: { facingMode: front ? "user" : "environment" }, audio: false });
      stream.current = media;
      setLive(true);
      requestAnimationFrame(() => {
        if (video.current) {
          video.current.srcObject = media;
          void video.current.play().catch(() => undefined);
        }
      });
    } catch {
      showToast("ما قدرنا نوصل لكاميرا جهازك — نكمل بالمحاكاة");
    }
  };

  const snapshot = (): string | null => {
    const out = document.createElement("canvas");
    out.width = W;
    out.height = H;
    const ctx = out.getContext("2d");
    if (!ctx) return null;
    if (live && video.current && video.current.videoWidth) {
      const v = video.current;
      const scale = Math.max(W / v.videoWidth, H / v.videoHeight) * zoom;
      ctx.drawImage(v, (W - v.videoWidth * scale) / 2, (H - v.videoHeight * scale) / 2, v.videoWidth * scale, v.videoHeight * scale);
    } else if (canvas.current) {
      ctx.drawImage(canvas.current, 0, 0);
    }
    try {
      return out.toDataURL("image/jpeg", 0.85);
    } catch {
      return null;
    }
  };

  const shutter = () => {
    haptic(20);
    if (mode === "فيديو") {
      if (recording === null) {
        setRecording(Date.now());
        setNow(Date.now());
        return;
      }
      const url = snapshot();
      setRecording(null);
      if (url) addCapture(url, "video");
      showToast("تم حفظ الفيديو في الصور");
      return;
    }
    if (flash) {
      setFlashing(true);
      setTimeout(() => setFlashing(false), 180);
    }
    const url = snapshot();
    if (url) addCapture(url, "photo");
  };
  const elapsed = recording === null ? 0 : Math.floor((now - recording) / 1000);

  return (
    <div dir="rtl" data-testid="camera-app" className="phone-safe-screen relative flex h-full w-full flex-col bg-hardware text-icon-paper">
      <div className="flex h-11 shrink-0 items-center justify-between px-5">
        <Tap aria-label={flash ? "إيقاف الفلاش" : "تشغيل الفلاش"} aria-pressed={flash} onClick={() => setFlash((f) => !f)} className={flash ? "text-ios-amber" : ""}>
          {flash ? <Zap className="h-5 w-5 fill-current" /> : <ZapOff className="h-5 w-5" />}
        </Tap>
        {recording !== null ? (
          <span data-testid="camera-rec" className="rounded-md bg-ios-red px-2 py-0.5 text-[13px] tabular-nums">
            {arabicDigits(`${pad2(Math.floor(elapsed / 60))}:${pad2(elapsed % 60)}`)}
          </span>
        ) : (
          <Tap onClick={() => void startLive()} className="rounded-full bg-icon-paper/15 px-3 py-1 text-[11px]">
            {live ? "رجوع للمحاكاة" : "استخدم كاميرا جهازك"}
          </Tap>
        )}
        <span className="w-5" />
      </div>
      <div className="relative min-h-0 flex-1 overflow-hidden bg-hardware">
        {live ? (
          <video ref={video} muted playsInline data-testid="camera-live" className="h-full w-full object-cover" style={{ transform: `scale(${zoom}) ${front ? "scaleX(-1)" : ""}` }} />
        ) : (
          <canvas ref={canvas} width={W} height={H} data-testid="camera-viewfinder" className="h-full w-full object-cover" />
        )}
        {!live && <span className="absolute top-2 right-2 rounded bg-hardware/50 px-1.5 py-0.5 text-[10px]">محاكاة</span>}
        <p
          data-testid="camera-privacy-notice"
          className="pointer-events-none absolute inset-x-0 bottom-[52px] mx-auto w-fit max-w-[92%] whitespace-nowrap rounded-full bg-hardware/55 px-3 py-1 text-center text-[11px] leading-4 text-icon-paper/85 backdrop-blur-sm"
        >
          ملاحظة: الصورة ما تنحفظ، وبمجرد تحديث الصفحة تختفي.
        </p>
        {flashing && <div className="absolute inset-0 bg-icon-paper" />}
        <div className="absolute inset-x-0 bottom-3 flex justify-center gap-2" dir="ltr">
          {[0.5, 1, 2, 3].map((z) => (
            <Tap key={z} aria-label={`تكبير ${z}`} aria-pressed={zoom === z} onClick={() => setZoom(z)} className={`h-8 min-w-8 rounded-full bg-hardware/55 px-1.5 text-[11px] font-semibold ${zoom === z ? "text-ios-amber" : ""}`}>
              {z === 0.5 ? ".5" : z}
              {zoom === z ? "×" : ""}
            </Tap>
          ))}
        </div>
      </div>
      <div className="flex shrink-0 justify-center gap-5 py-3 text-[13px] font-semibold tracking-wide">
        {MODES.map((m) => (
          <Tap key={m} aria-pressed={mode === m} onClick={() => recording === null && setMode(m)} className={mode === m ? "text-ios-amber" : "text-icon-paper/70"}>
            {m}
          </Tap>
        ))}
      </div>
      <div className="flex shrink-0 items-center justify-between px-8 pb-4">
        <Tap
          aria-label="آخر صورة"
          data-testid="camera-thumbnail"
          onClick={() => last && onOpenApp?.({ appId: "photos", focus: "latest-capture" })}
          className="h-12 w-12 overflow-hidden rounded-[8px] border border-icon-paper/30 bg-icon-graphite"
        >
          {last && <img src={last.url} alt="" className="h-full w-full object-cover" />}
        </Tap>
        <Tap data-testid="camera-shutter" aria-label={mode === "فيديو" ? (recording ? "إيقاف التسجيل" : "بدء التسجيل") : "التقاط"} onClick={shutter} className="h-[74px] w-[74px] rounded-full border-4 border-icon-paper p-1">
          <span className={`block transition-all ${mode === "فيديو" ? (recording ? "h-7 w-7 rounded-md bg-ios-red" : "h-full w-full rounded-full bg-ios-red") : "h-full w-full rounded-full bg-icon-paper active:scale-90"}`} />
        </Tap>
        <Tap aria-label="قلب الكاميرا" onClick={() => setFront((f) => !f)} className="h-12 w-12 rounded-full bg-icon-paper/15">
          {mode === "فيديو" && recording ? <Video className="h-5 w-5" /> : <RefreshCw className="h-5 w-5" />}
        </Tap>
      </div>
      {toast}
    </div>
  );
}
