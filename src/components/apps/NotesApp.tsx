import { useCallback, useEffect, useImperativeHandle, useState, type Ref } from "react";
import { ChevronRight, Search, SquarePen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { NOTES_DATA } from "@/data/serbData";
import type { ParsedNoteItem } from "@/types/iphone";
import { arabicDigits } from "@/lib/messageTime";
export interface NotesAppHandle {
  openNoteByTitle: (title: string) => boolean;
  closeNote: () => void;
}
interface NotesAppProps {
  notes?: ParsedNoteItem[];
  initialNoteTitle?: string | undefined;
  ref?: Ref<NotesAppHandle>;
}
function findNoteIdByTitle(notes: ParsedNoteItem[], title: string) {
  return notes.find((note) => note.title === title)?.id ?? null;
}
export function NotesApp({ notes = NOTES_DATA, initialNoteTitle, ref }: NotesAppProps) {
  const [selectedId, setSelectedId] = useState<string | null>(() =>
    initialNoteTitle !== undefined ? findNoteIdByTitle(notes, initialNoteTitle) : null,
  );
  const [query, setQuery] = useState("");
  const openNoteByTitle = useCallback(
    (title: string) => {
      const id = findNoteIdByTitle(notes, title);
      if (id === null) return false;
      setSelectedId(id);
      return true;
    },
    [notes],
  );
  const closeNote = useCallback(() => setSelectedId(null), []);
  useImperativeHandle(ref, () => ({ openNoteByTitle, closeNote }), [openNoteByTitle, closeNote]);
  useEffect(() => {
    if (initialNoteTitle !== undefined) setSelectedId(findNoteIdByTitle(notes, initialNoteTitle));
  }, [initialNoteTitle, notes]);
  const activeNote = notes.find((note) => note.id === selectedId) ?? null;
  if (activeNote) {
    const newline = activeNote.body.indexOf("\n");
    const first = newline < 0 ? activeNote.body : activeNote.body.slice(0, newline);
    const rest = newline < 0 ? "" : activeNote.body.slice(newline);
    return (
      <div
        dir="rtl"
        className="rtl-push-view phone-safe-screen flex h-full w-full flex-col bg-notes-paper text-foreground"
      >
        <header className="flex min-h-12 shrink-0 items-center justify-between px-3 pt-1 text-notes-gold">
          <Button variant="ios" size="unstyled" onClick={closeNote} className="gap-0.5 text-[15px]">
            <ChevronRight className="h-5 w-5" />
            الملاحظات
          </Button>
          <Button variant="ios" size="unstyled" className="text-[16px] font-semibold">
            تم
          </Button>
        </header>
        <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto px-5 pt-3 pb-6">
          <article data-testid="note-detail-body">
            {first && (
              <h1
                dir="auto"
                data-testid="note-detail-title"
                className="whitespace-pre-wrap break-words text-[26px] leading-[1.5] font-bold"
              >
                {first}
              </h1>
            )}
            {rest && (
              <p
                dir="auto"
                className="whitespace-pre-wrap break-words text-[16px] leading-8 text-foreground/90"
              >
                {rest}
              </p>
            )}
          </article>
        </div>
      </div>
    );
  }
  const visible = notes.filter(
    (note) => !query || note.body.includes(query) || note.title.includes(query),
  );
  const pinned = visible.filter((note) => note.title.startsWith("Stratum"));
  const others = visible.filter((note) => !note.title.startsWith("Stratum"));
  const rows = (items: ParsedNoteItem[]) => (
    <div className="overflow-hidden rounded-[12px] bg-notes-surface">
      {items.map((note) => {
        const lines = note.body.split("\n");
        return (
          <Button
            key={note.id}
            variant="ios"
            size="unstyled"
            data-testid={`note-list-item-${notes.indexOf(note)}`}
            onClick={() => setSelectedId(note.id)}
            className="block w-full rounded-none border-b border-border px-4 py-3.5 text-right last:border-b-0 active:bg-notes-paper"
          >
            {lines[0] && (
              <span
                dir="auto"
                data-testid="note-list-title"
                className="block whitespace-pre-wrap break-words text-[16px] font-semibold leading-6"
              >
                {lines[0]}
              </span>
            )}
            <span dir="auto" className="mt-1 block truncate text-[13px] text-notes-muted">
              {lines.length > 1 ? lines[1] : "لا يوجد نص إضافي"}
            </span>
          </Button>
        );
      })}
    </div>
  );
  return (
    <div
      dir="rtl"
      className="phone-safe-screen flex h-full w-full flex-col bg-notes-paper text-foreground"
    >
      <header className="shrink-0 px-4 pt-2 pb-3">
        <Button variant="ios" size="unstyled" className="gap-0.5 text-[16px] text-notes-gold">
          <ChevronRight className="h-5 w-5" />
          المجلدات
        </Button>
        <h1 className="mt-3 text-[30px] font-bold">الملاحظات</h1>
        <div className="mt-3 flex items-center gap-2 rounded-lg bg-notes-surface px-3 py-2">
          <Search className="h-4 w-4 text-notes-muted" />
          <input
            aria-label="بحث"
            dir="auto"
            placeholder="بحث"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="min-w-0 flex-1 bg-transparent text-[15px] outline-none"
          />
        </div>
      </header>
      <div
        data-testid="notes-list"
        className="no-scrollbar min-h-0 flex-1 space-y-5 overflow-y-auto px-4 pb-4"
      >
        {pinned.length > 0 && (
          <section data-testid="notes-pinned-section">
            <h2 className="mb-2 text-[20px] font-bold">مثبّتة</h2>
            {rows(pinned)}
          </section>
        )}
        {others.length > 0 && rows(others)}
      </div>
      <footer className="relative flex min-h-11 shrink-0 items-center justify-center px-5">
        <span data-testid="notes-count" className="text-[12px]">
          {arabicDigits(notes.length)} ملاحظات
        </span>
        <Button
          variant="ios"
          size="unstyled"
          aria-label="الملاحظات"
          className="absolute left-5 text-notes-gold"
        >
          <SquarePen className="h-6 w-6" />
        </Button>
      </footer>
    </div>
  );
}
