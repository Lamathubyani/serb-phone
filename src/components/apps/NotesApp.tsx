import { useCallback, useEffect, useImperativeHandle, useState, type Ref } from "react";
import { ChevronLeft, ChevronRight, Folder, Search, SquarePen, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { NOTES_DATA } from "@/data/serbData";
import type { ParsedNoteItem } from "@/types/iphone";
import { arabicDigits } from "@/lib/messageTime";
import { createPhoneStore, uid } from "@/lib/phoneStore";

/** Notes written on this phone during the visit; the story notes stay read-only and byte-exact. */
export const userNotes = createPhoneStore<{ notes: ParsedNoteItem[]; trash: ParsedNoteItem[] }>(
  { notes: [], trash: [] },
  "serb.userNotes",
);
const FOLDERS = [
  { id: "all", label: "الملاحظات" },
  { id: "sarab", label: "سرب 🐝" },
  { id: "trash", label: "المحذوفة مؤخرًا" },
] as const;
type FolderId = (typeof FOLDERS)[number]["id"];
const SARAB_WORDS = ["سرب", "Stratum", "برومبت", "فعالية", "سيشن", "AI", "مودل", "أدوات"];
const inSarab = (note: ParsedNoteItem) => SARAB_WORDS.some((word) => note.body.includes(word));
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
  const [folder, setFolder] = useState<FolderId | null>("all");
  const mine = userNotes.use();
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
  const ownNote = mine.notes.find((note) => note.id === selectedId) ?? null;
  if (ownNote) {
    const close = () => {
      if (!ownNote.body.trim())
        userNotes.set((st) => ({ ...st, notes: st.notes.filter((n) => n.id !== ownNote.id) }));
      setSelectedId(null);
    };
    return (
      <div
        dir="rtl"
        data-testid="note-editor"
        className="rtl-push-view phone-safe-screen flex h-full w-full flex-col bg-notes-paper text-foreground"
      >
        <header className="flex min-h-12 shrink-0 items-center justify-between px-3 pt-1 text-notes-gold">
          <Button variant="ios" size="unstyled" onClick={close} className="gap-0.5 text-[15px]">
            <ChevronRight className="h-5 w-5" />
            الملاحظات
          </Button>
          <div className="flex items-center gap-4">
            <Button
              variant="ios"
              size="unstyled"
              aria-label="حذف الملاحظة"
              onClick={() => {
                userNotes.set((st) => ({
                  notes: st.notes.filter((n) => n.id !== ownNote.id),
                  trash: ownNote.body.trim() ? [ownNote, ...st.trash] : st.trash,
                }));
                setSelectedId(null);
              }}
            >
              <Trash2 className="h-5 w-5" />
            </Button>
            <Button variant="ios" size="unstyled" onClick={close} className="text-[16px] font-semibold">
              تم
            </Button>
          </div>
        </header>
        <textarea
          dir="auto"
          autoFocus
          aria-label="نص الملاحظة"
          data-testid="note-editor-input"
          value={ownNote.body}
          placeholder="اكتب فكرتك الجاية…"
          onChange={(event) => {
            const body = event.target.value;
            userNotes.set((st) => ({
              ...st,
              notes: st.notes.map((n) =>
                n.id === ownNote.id ? { ...n, body, title: body.split("\n")[0] ?? "" } : n,
              ),
            }));
          }}
          className="min-h-0 flex-1 resize-none bg-transparent px-5 pt-3 pb-6 text-[17px] leading-8 outline-none placeholder:text-notes-muted"
        />
      </div>
    );
  }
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
          <Button variant="ios" size="unstyled" onClick={closeNote} className="text-[16px] font-semibold">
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
  const createNote = () => {
    const note = { id: uid("note"), title: "", body: "" };
    userNotes.set((st) => ({ ...st, notes: [note, ...st.notes] }));
    setSelectedId(note.id);
  };
  const compose = (
    <Button
      variant="ios"
      size="unstyled"
      aria-label="ملاحظة جديدة"
      data-testid="notes-compose"
      onClick={createNote}
      className="absolute left-5 text-notes-gold"
    >
      <SquarePen className="h-6 w-6" />
    </Button>
  );
  if (folder === null) {
    const counts: Record<FolderId, number> = {
      all: notes.length + mine.notes.length,
      sarab: [...notes, ...mine.notes].filter(inSarab).length,
      trash: mine.trash.length,
    };
    return (
      <div
        dir="rtl"
        data-testid="notes-folders"
        className="phone-safe-screen relative flex h-full w-full flex-col bg-notes-paper text-foreground"
      >
        <h1 className="px-4 pt-10 pb-3 text-[30px] font-bold">المجلدات</h1>
        <div className="px-4">
          <p className="mb-2 text-[20px] font-bold">iCloud</p>
          <div className="overflow-hidden rounded-[12px] bg-notes-surface">
            {FOLDERS.map((f) => (
              <Button
                key={f.id}
                variant="ios"
                size="unstyled"
                data-testid={`notes-folder-${f.id}`}
                onClick={() => setFolder(f.id)}
                className="flex w-full items-center justify-start gap-3 rounded-none border-b border-border px-4 py-3 text-right last:border-b-0"
              >
                {f.id === "trash" ? (
                  <Trash2 className="h-5 w-5 text-notes-gold" />
                ) : (
                  <Folder className="h-5 w-5 text-notes-gold" />
                )}
                <span className="min-w-0 flex-1 text-[16px]">{f.label}</span>
                <span className="text-[14px] text-notes-muted">{arabicDigits(counts[f.id])}</span>
                <ChevronLeft className="h-4 w-4 text-notes-muted" />
              </Button>
            ))}
          </div>
        </div>
        <footer className="relative mt-auto flex min-h-11 shrink-0 items-center justify-center px-5">
          {compose}
        </footer>
      </div>
    );
  }
  const matches = (note: ParsedNoteItem) =>
    !query || note.body.includes(query) || note.title.includes(query);
  const visible = folder === "trash" ? [] : notes.filter((note) => matches(note) && (folder !== "sarab" || inSarab(note)));
  const ownVisible = (folder === "trash" ? mine.trash : mine.notes).filter(
    (note) => matches(note) && (folder !== "sarab" || inSarab(note)),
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
      className="phone-safe-screen relative flex h-full w-full flex-col bg-notes-paper text-foreground"
    >
      <header className="shrink-0 px-4 pt-2 pb-3">
        <Button
          variant="ios"
          size="unstyled"
          data-testid="notes-folders-button"
          onClick={() => {
            setFolder(null);
            setQuery("");
          }}
          className="gap-0.5 text-[16px] text-notes-gold"
        >
          <ChevronRight className="h-5 w-5" />
          المجلدات
        </Button>
        <h1 className="mt-3 text-[30px] font-bold">{FOLDERS.find((f) => f.id === folder)?.label}</h1>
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
        {ownVisible.length > 0 && (
          <section data-testid="notes-own-section">
            {folder !== "trash" && <h2 className="mb-2 text-[20px] font-bold">على هذا الـ iPhone</h2>}
            <div className="overflow-hidden rounded-[12px] bg-notes-surface">
              {ownVisible.map((note) => (
                <Button
                  key={note.id}
                  variant="ios"
                  size="unstyled"
                  data-testid="own-note-item"
                  onClick={() => {
                    if (folder === "trash") {
                      userNotes.set((st) => ({
                        notes: [note, ...st.notes],
                        trash: st.trash.filter((n) => n.id !== note.id),
                      }));
                      setFolder("all");
                    }
                    setSelectedId(note.id);
                  }}
                  className="block w-full rounded-none border-b border-border px-4 py-3.5 text-right last:border-b-0 active:bg-notes-paper"
                >
                  <span dir="auto" className="block truncate text-[16px] font-semibold leading-6">
                    {note.body.split("\n")[0] || "ملاحظة جديدة"}
                  </span>
                  <span dir="auto" className="mt-1 block truncate text-[13px] text-notes-muted">
                    {folder === "trash" ? "اضغط للاسترجاع" : note.body.split("\n")[1] || "لا يوجد نص إضافي"}
                  </span>
                </Button>
              ))}
            </div>
          </section>
        )}
        {others.length > 0 && rows(others)}
        {visible.length === 0 && ownVisible.length === 0 && (
          <p className="py-16 text-center text-[15px] text-notes-muted">
            {folder === "trash" ? "ما فيه ملاحظات محذوفة" : "لا توجد ملاحظات"}
          </p>
        )}
      </div>
      <footer className="relative flex min-h-11 shrink-0 items-center justify-center px-5">
        <span data-testid="notes-count" className="text-[12px]">
          {arabicDigits(visible.length + ownVisible.length)} ملاحظات
        </span>
        {compose}
      </footer>
    </div>
  );
}
