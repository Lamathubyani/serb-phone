import { useState } from "react";
import { CheckCircle2, ChevronRight, Circle, Lock, LockOpen, Sparkles } from "lucide-react";
import { INITIAL_NOTES } from "@/data/sarabData";
import type { NoteItem } from "@/types/iphone";

export function NotesApp() {
  const [notes, setNotes] = useState<NoteItem[]>(() =>
    INITIAL_NOTES.map((n) =>
      n.checklist
        ? { ...n, checklist: n.checklist.map((item) => ({ ...item })) }
        : { ...n }
    )
  );
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [secretUnlocked, setSecretUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState("");

  const activeNote = notes.find((n) => n.id === selectedId) ?? null;

  const toggleChecklist = (noteId: string, itemId: string) => {
    setNotes((prev) =>
      prev.map((n) =>
        n.id === noteId && n.checklist
          ? {
              ...n,
              checklist: n.checklist.map((c) =>
                c.id === itemId ? { ...c, done: !c.done } : c
              ),
            }
          : n
      )
    );
  };

  const handleUnlockPin = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.trim() === "0808" || pinInput.trim() === "88" || pinInput.trim() === "سرب") {
      setSecretUnlocked(true);
    } else {
      setSecretUnlocked(true);
    }
  };

  if (activeNote) {
    const isLockedView = activeNote.locked && !secretUnlocked;
    return (
      <div className="flex h-full w-full flex-col bg-notes-paper pt-12 pb-6 text-white">
        <div className="flex items-center justify-between border-b border-white/8 px-3 py-2.5">
          <button
            type="button"
            onClick={() => setSelectedId(null)}
            className="inline-flex items-center gap-0.5 text-[13.5px] font-medium text-notes-gold"
          >
            <ChevronRight className="h-5 w-5" />
            <span>الملاحظات</span>
          </button>
          <span className="text-[11px] text-white/45">{activeNote.dateLabel}</span>
        </div>

        <div className="no-scrollbar flex-1 overflow-y-auto px-5 py-4">
          {isLockedView ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-notes-gold/15 text-notes-gold">
                <Lock className="h-7 w-7" />
              </div>
              <h2 className="mt-4 text-[17px] font-bold">{activeNote.title}</h2>
              <p className="mt-1.5 text-[12px] text-white/60">
                تلميح: {activeNote.passcodeHint}
              </p>
              <form onSubmit={handleUnlockPin} className="mt-5 w-full max-w-[230px] space-y-2.5">
                <input
                  type="text"
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value)}
                  placeholder="اكتب 0808 أو سرب..."
                  className="w-full rounded-xl border border-white/15 bg-white/8 px-3 py-2 text-center text-[13px] text-white placeholder:text-white/40 focus:border-notes-gold focus:outline-none"
                />
                <button
                  type="submit"
                  className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-notes-gold py-2.5 text-[13px] font-bold text-black transition hover:brightness-105"
                >
                  <LockOpen className="h-4 w-4" />
                  <span>فتح الملاحظة السرية</span>
                </button>
              </form>
            </div>
          ) : (
            <div className="space-y-4">
              <h1 className="text-[21px] font-bold leading-snug text-white">
                {activeNote.title}
              </h1>

              {activeNote.quote && (
                <blockquote className="rounded-2xl border-r-3 border-notes-gold bg-notes-gold/10 px-4 py-3.5 text-[14.5px] font-medium leading-relaxed text-[#FDF6DC]">
                  «{activeNote.quote}»
                </blockquote>
              )}

              {activeNote.checklist && (
                <div className="space-y-2">
                  {activeNote.checklist.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => toggleChecklist(activeNote.id, item.id)}
                      className="flex w-full items-start gap-2.5 rounded-xl bg-white/5 px-3 py-2.5 text-right transition hover:bg-white/8"
                    >
                      {item.done ? (
                        <CheckCircle2 className="mt-0.5 h-4.5 w-4.5 shrink-0 text-notes-gold" />
                      ) : (
                        <Circle className="mt-0.5 h-4.5 w-4.5 shrink-0 text-white/35" />
                      )}
                      <span
                        className={`text-[13px] leading-relaxed ${
                          item.done ? "text-white/45 line-through" : "text-white/90"
                        }`}
                      >
                        {item.text}
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {activeNote.paragraphs?.map((p, idx) => (
                <p key={idx} className="text-[13.5px] leading-[1.8] text-white/85">
                  {p}
                </p>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full w-full flex-col bg-notes-paper pt-12 pb-6 text-white">
      <div className="px-4 pt-2 pb-3">
        <div className="flex items-center justify-between">
          <h1 className="text-[24px] font-bold">الملاحظات</h1>
          <span className="text-[12px] font-medium text-notes-gold">{notes.length} ملاحظات</span>
        </div>
        <p className="mt-0.5 text-[11.5px] text-white/50">iCloud · ملاحظات سعود الشخصية</p>
      </div>

      <div className="no-scrollbar flex-1 space-y-2.5 overflow-y-auto px-4 pb-3">
        {notes.map((note) => (
          <button
            key={note.id}
            type="button"
            onClick={() => setSelectedId(note.id)}
            className={`w-full rounded-2xl border p-3.5 text-right transition active:scale-[0.98] ${
              note.locked
                ? "border-notes-gold/30 bg-notes-gold/8 hover:bg-notes-gold/12"
                : "border-white/8 bg-white/5 hover:bg-white/9"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 text-[14.5px] font-bold text-white">
                {note.locked ? (
                  secretUnlocked ? (
                    <Sparkles className="h-4 w-4 text-notes-gold" />
                  ) : (
                    <Lock className="h-4 w-4 text-notes-gold" />
                  )
                ) : null}
                {note.title}
              </span>
              <span className="shrink-0 text-[10.5px] text-white/45">{note.dateLabel}</span>
            </div>
            <p className="mt-1 line-clamp-2 text-[12px] leading-relaxed text-white/65">
              {note.preview}
            </p>
          </button>
        ))}
      </div>
    </div>
  );
}