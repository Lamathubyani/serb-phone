import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FINAL_NOTE } from "@/data/serbData";
import { arabicDigits } from "@/lib/messageTime";

interface FinalRevealModalProps {
  open: boolean;
  onClose: () => void;
}

export function FinalRevealModal({ open, onClose }: FinalRevealModalProps) {
  if (!open || !FINAL_NOTE) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 px-4 py-5 backdrop-blur-md"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={FINAL_NOTE.title}
    >
      <div
        dir="rtl"
        className="animate-reveal-rise relative max-h-[calc(100dvh-2.5rem)] w-full max-w-[380px] overflow-y-auto rounded-[30px] border border-border bg-notes-paper text-foreground shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="flex min-h-[54px] items-center justify-between border-b border-border px-5">
          <span dir="auto" className="w-8 text-[12px] text-notes-muted">iCloud</span>
          <time dir="auto" className="text-[12px] text-notes-muted">{arabicDigits(FINAL_NOTE.dateLabel)}</time>
          <Button variant="ios" size="unstyled"
            type="button"
            onClick={onClose}
            aria-label="إغلاق الملاحظة"
            className="flex h-8 w-8 items-center justify-center rounded-full text-notes-gold transition hover:bg-notes-surface"
          >
            <X className="h-5 w-5" />
          </Button>
        </header>

        <article className="px-6 py-7 text-right">
          <h2 dir="auto" className="font-display text-[23px] font-semibold leading-[1.55]">
            {FINAL_NOTE.title}
          </h2>
          <div className="mt-5 space-y-4">
            {FINAL_NOTE.paragraphs?.map((paragraph) => (
              <p key={paragraph} dir="auto" className="text-[15px] leading-8 text-foreground/90">
                {paragraph}
              </p>
            ))}
          </div>
        </article>
      </div>
    </div>
  );
}
