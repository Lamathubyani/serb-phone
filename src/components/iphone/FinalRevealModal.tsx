import { X } from "lucide-react";
import sarabLogoLight from "@/assets/sarab-logo-light.png.asset.json";
import { FINAL_MESSAGE } from "@/data/sarabData";

interface FinalRevealModalProps {
  open: boolean;
  onClose: () => void;
}

export function FinalRevealModal({ open, onClose }: FinalRevealModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 px-4 py-5 backdrop-blur-md"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="رسالة أخيرة من سعود"
    >
      <div
        dir="rtl"
        className="animate-reveal-rise relative max-h-[calc(100dvh-2.5rem)] w-full max-w-[380px] overflow-y-auto rounded-[30px] border border-white/15 bg-gradient-to-b from-[oklch(0.18_0.045_282)] via-[oklch(0.14_0.032_274)] to-[oklch(0.11_0.024_268)] px-6 py-7 text-foreground shadow-[0_32px_90px_rgba(0,0,0,0.85)]"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="pointer-events-none absolute -top-20 left-1/2 h-44 w-44 -translate-x-1/2 rounded-full bg-sarab-violet/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-16 right-8 h-36 w-36 rounded-full bg-sarab-cyan/20 blur-3xl" />

        <button
          type="button"
          onClick={onClose}
          aria-label="إغلاق"
          className="absolute top-4 left-4 z-20 flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white/80 transition hover:bg-white/20 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="relative z-10 flex flex-col items-center">
          <p className="text-[12px] font-medium tracking-wide text-sarab-cyan">ملاحظة أخيرة من سعود</p>

          <img
            src={sarabLogoLight.url}
            alt="شعار SARAB | سرب"
            className="my-5 h-auto w-36 object-contain drop-shadow-[0_12px_28px_oklch(0.58_0.18_292_/_45%)]"
          />

          <h2 className="font-display text-[23px] font-semibold tracking-tight text-foreground">
            SARAB | سرب
          </h2>

          <p className="mt-6 whitespace-pre-line text-right text-[16px] font-normal leading-[2] text-foreground/90">
            {FINAL_MESSAGE}
          </p>

          <button
            type="button"
            onClick={onClose}
            className="mt-7 w-full rounded-2xl bg-gradient-to-l from-sarab-violet to-sarab-cyan/90 px-5 py-3 text-[14px] font-semibold text-foreground shadow-lg transition hover:brightness-110 active:scale-[0.98]"
          >
            واصل استكشاف جوال سعود
          </button>
        </div>
      </div>
    </div>
  );
}
