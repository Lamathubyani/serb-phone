import { useCallback, useEffect, useImperativeHandle, useState, type Ref } from "react";
import { ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { NOTES_DATA } from "@/data/serbData";
import type { ParsedNoteItem } from "@/types/iphone";

export interface NotesAppHandle {
  openNoteByTitle: (title: string) => boolean;
  closeNote: () => void;
}

interface NotesAppProps {
  notes?: ParsedNoteItem[];
  initialNoteTitle?: string | undefined;
  ref?: Ref<NotesAppHandle>;
}

function findNoteIdByTitle(notes: ParsedNoteItem[], title: string): string | null {
  const match = notes.find((note) => note.title === title);
  return match ? match.id : null;
}

export function NotesApp({ notes = NOTES_DATA, initialNoteTitle, ref }: NotesAppProps) {
  const [selectedId, setSelectedId] = useState<string | null>(() =>
    initialNoteTitle !== undefined ? findNoteIdByTitle(notes, initialNoteTitle) : null
  );

  const openNoteByTitle = useCallback(
    (title: string) => {
      const id = findNoteIdByTitle(notes, title);
      if (id !== null) {
        setSelectedId(id);
        return true;
      }
      return false;
    },
    [notes]
  );

  const closeNote = useCallback(() => {
    setSelectedId(null);
  }, []);

  useImperativeHandle(ref, () => ({ openNoteByTitle, closeNote }), [openNoteByTitle, closeNote]);

  useEffect(() => {
    if (initialNoteTitle !== undefined) {
      setSelectedId(findNoteIdByTitle(notes, initialNoteTitle));
    }
  }, [initialNoteTitle, notes]);

  const activeNote = notes.find((note) => note.id === selectedId) ?? null;

  if (activeNote) {
    return (
      <div dir="rtl" className="phone-safe-screen flex h-full w-full flex-col bg-notes-paper text-foreground">
        <header className="flex min-h-[48px] items-center px-3 pt-1">
          <Button
            variant="ios"
            size="unstyled"
            type="button"
            onClick={closeNote}
            className="inline-flex items-center gap-0.5 text-[15px] text-notes-gold"
          >
            <ChevronRight className="h-5 w-5" />
            <span>الملاحظات</span>
          </Button>
        </header>

        <div className="no-scrollbar flex-1 overflow-y-auto px-5 pb-6 pt-3">
          <article className="space-y-4">
            {activeNote.title.length > 0 && (
              <h1
                dir="auto"
                data-testid="note-detail-title"
                className="font-display whitespace-pre-wrap break-words text-[23px] font-semibold leading-[1.5]"
              >
                {activeNote.title}
              </h1>
            )}
            {activeNote.body.length > 0 && (
              <p
                dir="auto"
                data-testid="note-detail-body"
                className="whitespace-pre-wrap break-words text-[14.5px] leading-8 text-foreground/90"
              >
                {activeNote.body}
              </p>
            )}
          </article>
        </div>
      </div>
    );
  }

  return (
    <div dir="rtl" className="phone-safe-screen flex h-full w-full flex-col bg-notes-paper text-foreground">
      <header className="px-5 pb-3 pt-2">
        <h1 className="font-display text-[30px] font-bold leading-tight">الملاحظات</h1>
      </header>

      <div className="no-scrollbar flex-1 overflow-y-auto px-4 pb-4">
        {notes.length > 0 && (
          <div data-testid="notes-list" className="overflow-hidden rounded-[12px] bg-notes-surface">
            {notes.map((note, idx) => (
              <Button
                variant="ios"
                size="unstyled"
                key={note.id}
                type="button"
                data-testid={`note-list-item-${idx}`}
                onClick={() => setSelectedId(note.id)}
                className="block w-full rounded-none border-b border-border px-4 py-3.5 text-right transition last:border-b-0 active:bg-notes-paper"
              >
                {note.title.length > 0 && (
                  <span
                    dir="auto"
                    data-testid="note-list-title"
                    className="block whitespace-pre-wrap break-words font-display text-[16px] font-semibold leading-6 text-foreground"
                  >
                    {note.title}
                  </span>
                )}
              </Button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
