import { Sparkles, X } from "lucide-react";
import sarabLogoLight from "@/assets/sarab-logo-light.png.asset.json";

interface FinalRevealModalProps {
  open: boolean;
  onClose: () => void;
}

export function FinalRevealModal({ open, onClose }: FinalRevealModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 px-5 backdrop-blur-md"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="تعرف على مجتمع سرب"
    >
      <div
        className="animate-reveal-rise relative w-full max-w-md overflow-hidden rounded-[32px] border border-white/15 bg-gradient-to-b from-[oklch(0.18_0.045_282)] via-[oklch(0.14_0.032_274)] to-[oklch(0.11_0.024_268)] p-8 text-center text-white shadow-[0_32px_90px_rgba(0,0,0,0.85)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="pointer-events-none absolute -top-20 left-1/2 h-44 w-44 -translate-x-1/2 rounded-full bg-sarab-violet/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-16 right-8 h-36 w-36 rounded-full bg-sarab-cyan/20 blur-3xl" />

        <button
          type="button"
          onClick={onClose}
          aria-label="إغلاق"
          className="absolute top-4 left-4 flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white/80 transition hover:bg-white/20 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="relative z-10 flex flex-col items-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-sarab-cyan/30 bg-sarab-cyan/10 px-3 py-1 text-[11.5px] font-medium text-sarab-cyan">
            <Sparkles className="h-3.5 w-3.5" />
            <span>اكتشاف القصة</span>
          </span>

          <p className="mt-5 text-[18px] font-medium leading-relaxed text-white/95">
            «وراء كل فكرة حكاية، ووراء كل تجربة فريق.»
          </p>

          <div className="my-6 flex justify-center">
            <img
              src={sarabLogoLight.url}
              alt="شعار SARAB | سرب"
              className="w-48 h-auto object-contain drop-shadow-[0_12px_28px_oklch(0.58_0.18_292_/_45%)]"
            />
          </div>

          <h2 className="font-display text-[24px] font-bold tracking-tight text-white">
            SARAB | سرب
          </h2>

          <p className="mt-3 text-[14.5px] leading-relaxed text-white/80">
            مساحة تجمع المهتمين بالذكاء الاصطناعي، حيث تبدأ الأفكار بالنقاش وتكبر بالتجربة.
          </p>

          <button
            type="button"
            onClick={onClose}
            className="mt-7 w-full rounded-2xl bg-gradient-to-l from-sarab-violet to-sarab-cyan/90 px-5 py-3 text-[14px] font-semibold text-white shadow-lg transition hover:brightness-110 active:scale-[0.98]"
          >
            واصل استكشاف جوال سعود
          </button>
        </div>
      </div>
    </div>
  );
}