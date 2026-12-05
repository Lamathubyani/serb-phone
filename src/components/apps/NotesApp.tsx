import { useMemo, useState } from "react";
import {
  Camera,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  Ellipsis,
  Folder,
  FolderPlus,
  ListChecks,
  Lock,
  LockOpen,
  Mic,
  PenLine,
  Search,
  Share,
  SquarePen,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { INITIAL_NOTES } from "@/data/serbData";
import type { NoteFolder, NoteItem } from "@/types/iphone";

type FolderSelection = NoteFolder | "all";

function ToolbarIcon({ children, label }: { children: React.ReactNode; label: string }) {
  return (
    <span aria-label={label} className="flex h-8 w-8 items-center justify-center text-notes-gold">
      {children}
    </span>
  );
}

export function NotesApp() {
  const [notes, setNotes] = useState<NoteItem[]>(() =>
    INITIAL_NOTES.map((note) =>
      note.checklist
        ? { ...note, checklist: note.checklist.map((item) => ({ ...item })) }
        : { ...note }
    )
  );
  const [selectedFolder, setSelectedFolder] = useState<FolderSelection | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [secretUnlocked, setSecretUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const folders = useMemo(
    () => Array.from(new Set(notes.map((note) => note.folder))).map((id) => ({ id, label: id })),
    [notes]
  );

  const activeNote = notes.find((note) => note.id === selectedId) ?? null;
  const folderTitle =
    selectedFolder === "all"
      ? "كل الملاحظات"
      : folders.find((folder) => folder.id === selectedFolder)?.label ?? "الملاحظات";

  const visibleNotes = useMemo(() => {
    const folderNotes =
      selectedFolder === "all"
        ? notes
        : notes.filter((note) => note.folder === selectedFolder);
    const query = searchQuery.trim().toLocaleLowerCase("ar");
    if (!query) return folderNotes;

    return folderNotes.filter((note) =>
      [note.title, note.preview, ...(note.paragraphs ?? [])]
        .join(" ")
        .toLocaleLowerCase("ar")
        .includes(query)
    );
  }, [notes, searchQuery, selectedFolder]);

  const openFolder = (folder: FolderSelection) => {
    setSelectedFolder(folder);
    setSearchQuery("");
  };

  const toggleChecklist = (noteId: string, itemId: string) => {
    setNotes((currentNotes) =>
      currentNotes.map((note) =>
        note.id === noteId && note.checklist
          ? {
              ...note,
              checklist: note.checklist.map((item) =>
                item.id === itemId ? { ...item, done: !item.done } : item
              ),
            }
          : note
      )
    );
  };

  const handleUnlockPin = (event: React.FormEvent) => {
    event.preventDefault();
    setSecretUnlocked(true);
  };

  if (activeNote && selectedFolder) {
    const isLockedView = activeNote.locked && !secretUnlocked;

    return (
      <div dir="rtl" className="phone-safe-screen flex h-full w-full flex-col bg-notes-paper text-foreground">
        <header className="flex min-h-[50px] items-center justify-between px-3 pt-1">
          <Button variant="ios" size="unstyled"
            type="button"
            onClick={() => setSelectedId(null)}
            className="inline-flex min-w-[92px] items-center gap-0.5 text-[15px] text-notes-gold"
          >
            <ChevronRight className="h-5 w-5" />
            <span dir="auto" className="max-w-[76px] truncate">{folderTitle}</span>
          </Button>
          {activeNote.dateLabel && (
            <span dir="auto" className="text-[11px] text-notes-muted">{activeNote.dateLabel}</span>
          )}
          <div className="flex min-w-[92px] items-center justify-end gap-1">
            <ToolbarIcon label="مشاركة الملاحظة">
              <Share className="h-[19px] w-[19px]" />
            </ToolbarIcon>
            <ToolbarIcon label="خيارات الملاحظة">
              <Ellipsis className="h-5 w-5" />
            </ToolbarIcon>
          </div>
        </header>

        <div className="no-scrollbar flex-1 overflow-y-auto px-5 pb-5 pt-4">
          {isLockedView ? (
            <div className="flex h-full flex-col items-center justify-center pb-8 text-center">
              <Lock className="h-9 w-9 text-notes-gold" strokeWidth={1.6} />
              <h2 dir="auto" className="mt-4 font-display text-[18px] font-semibold">{activeNote.title}</h2>
              {activeNote.passcodeHint && (
                <p dir="auto" className="mt-2 max-w-[260px] text-[12px] leading-6 text-notes-muted">
                  {activeNote.passcodeHint}
                </p>
              )}
              <form onSubmit={handleUnlockPin} className="mt-5 w-full max-w-[238px] space-y-3">
                <input
                  type="text"
                  dir="auto"
                  value={pinInput}
                  onChange={(event) => setPinInput(event.target.value)}
                  placeholder="كلمة السر"
                  aria-label="كلمة سر الملاحظة"
                  className="w-full rounded-lg border border-border bg-notes-surface px-3 py-2.5 text-center text-[14px] text-foreground outline-none placeholder:text-notes-muted focus:border-notes-gold"
                />
                <Button variant="ios" size="unstyled"
                  type="submit"
                  className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-notes-gold py-2.5 text-[13px] font-semibold text-notes-paper"
                >
                  <LockOpen className="h-4 w-4" />
                  <span>فتح الملاحظة</span>
                </Button>
              </form>
            </div>
          ) : (
            <article className="space-y-4">
              <h1 dir="auto" className="font-display text-[23px] font-semibold leading-[1.55]">
                {activeNote.title}
              </h1>

              {activeNote.quote && (
                <blockquote dir="auto" className="border-r-2 border-notes-gold py-1 pr-3 text-[15px] leading-8 text-foreground/90">
                  {activeNote.quote}
                </blockquote>
              )}

              {activeNote.checklist && (
                <div className="space-y-0.5">
                  {activeNote.checklist.map((item) => (
                    <Button variant="ios" size="unstyled"
                      key={item.id}
                      type="button"
                      onClick={() => toggleChecklist(activeNote.id, item.id)}
                      className="flex w-full items-start gap-2.5 py-1.5 text-right"
                    >
                      {item.done ? (
                        <CheckCircle2 className="mt-1 h-[18px] w-[18px] shrink-0 text-notes-gold" />
                      ) : (
                        <Circle className="mt-1 h-[18px] w-[18px] shrink-0 text-notes-muted" />
                      )}
                      <span
                        dir="auto"
                        className={`text-[14px] leading-7 ${
                          item.done ? "text-notes-muted line-through" : "text-foreground/90"
                        }`}
                      >
                        {item.text}
                      </span>
                    </Button>
                  ))}
                </div>
              )}

              {activeNote.paragraphs?.map((paragraph, index) => (
                <p key={index} dir="auto" className="text-[14px] leading-8 text-foreground/90">
                  {paragraph}
                </p>
              ))}
            </article>
          )}
        </div>

        <footer className="flex h-11 items-center justify-around border-t border-border px-5">
          <ToolbarIcon label="قائمة تحقق">
            <ListChecks className="h-5 w-5" />
          </ToolbarIcon>
          <ToolbarIcon label="إرفاق صورة">
            <Camera className="h-5 w-5" />
          </ToolbarIcon>
          <ToolbarIcon label="أدوات الكتابة">
            <PenLine className="h-5 w-5" />
          </ToolbarIcon>
          <ToolbarIcon label="ملاحظة جديدة">
            <SquarePen className="h-5 w-5" />
          </ToolbarIcon>
        </footer>
      </div>
    );
  }

  if (selectedFolder) {
    return (
      <div dir="rtl" className="phone-safe-screen flex h-full w-full flex-col bg-notes-paper text-foreground">
        <header className="px-4 pt-1">
          <div className="flex h-10 items-center justify-between">
            <Button variant="ios" size="unstyled"
              type="button"
              onClick={() => {
                setSelectedFolder(null);
                setSearchQuery("");
              }}
              className="inline-flex items-center gap-0.5 text-[15px] text-notes-gold"
            >
              <ChevronRight className="h-5 w-5" />
              <span>المجلدات</span>
            </Button>
            <ToolbarIcon label="خيارات المجلد">
              <Ellipsis className="h-5 w-5" />
            </ToolbarIcon>
          </div>
          <div className="flex items-end justify-between px-1 pb-3 pt-2">
            <h1 dir="auto" className="font-display text-[30px] font-bold leading-tight">
              {folderTitle}
            </h1>
            <span className="pb-1 text-[12px] text-notes-muted">{visibleNotes.length} ملاحظات</span>
          </div>
          <label className="flex h-9 items-center gap-2 rounded-[10px] bg-notes-surface px-3 text-notes-muted focus-within:ring-1 focus-within:ring-notes-gold">
            <Search className="h-4 w-4 shrink-0" />
            <input
              type="search"
              dir="auto"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="بحث"
              aria-label="البحث في الملاحظات"
              className="min-w-0 flex-1 bg-transparent text-[14px] text-foreground outline-none placeholder:text-notes-muted"
            />
            <Mic className="h-4 w-4 shrink-0" />
          </label>
        </header>

        <div className="no-scrollbar mt-3 flex-1 overflow-y-auto px-4">
          {visibleNotes.map((note) => (
            <Button variant="ios" size="unstyled"
              key={note.id}
              type="button"
              onClick={() => setSelectedId(note.id)}
              className="block w-full rounded-none border-b border-border bg-notes-surface px-4 py-3 text-right transition first:rounded-t-[10px] last:rounded-b-[10px] active:bg-notes-paper"
            >
              <span className="flex items-center gap-1.5 font-display text-[16px] font-semibold leading-6">
                {note.locked &&
                  (secretUnlocked ? (
                    <LockOpen className="h-3.5 w-3.5 text-notes-gold" />
                  ) : (
                    <Lock className="h-3.5 w-3.5 text-notes-gold" />
                  ))}
                <span dir="auto" className="truncate">{note.title}</span>
              </span>
              <span className="mt-1 flex items-baseline gap-2 text-[12px] leading-5">
                {note.dateLabel && (
                  <span dir="auto" className="shrink-0 text-foreground/70">{note.dateLabel}</span>
                )}
                <span dir="auto" className="truncate text-notes-muted">{note.preview}</span>
              </span>
            </Button>
          ))}
          {visibleNotes.length === 0 && (
            <p className="px-5 py-12 text-center text-[14px] text-notes-muted">لا توجد نتائج</p>
          )}
        </div>

        <footer className="flex h-11 items-center justify-between border-t border-border px-5">
          <ToolbarIcon label="مجلد جديد">
            <FolderPlus className="h-5 w-5" />
          </ToolbarIcon>
          <span className="text-[12px] text-notes-muted">{visibleNotes.length} ملاحظات</span>
          <ToolbarIcon label="ملاحظة جديدة">
            <SquarePen className="h-5 w-5" />
          </ToolbarIcon>
        </footer>
      </div>
    );
  }

  return (
    <div dir="rtl" className="phone-safe-screen flex h-full w-full flex-col bg-notes-paper text-foreground">
      <header className="flex items-center justify-between px-5 pb-4 pt-2">
        <h1 className="font-display text-[32px] font-bold">المجلدات</h1>
        <span className="self-start pt-2 text-[15px] text-notes-gold">تعديل</span>
      </header>

      <main className="no-scrollbar flex-1 overflow-y-auto">
        <h2 dir="auto" className="px-5 pb-2 font-display text-[14px] font-semibold text-notes-muted">iCloud</h2>
        <div className="mx-4 overflow-hidden rounded-[10px] bg-notes-surface">
          <Button variant="ios" size="unstyled"
            type="button"
            onClick={() => openFolder("all")}
            className="flex min-h-[52px] w-full items-center gap-3 border-b border-border px-4 text-right transition active:bg-notes-surface"
          >
            <Folder className="h-5 w-5 text-notes-gold" fill="currentColor" strokeWidth={1.4} />
            <span className="flex-1 text-[16px] font-medium">كل الملاحظات</span>
            <span className="text-[14px] tabular-nums text-notes-muted">{notes.length}</span>
            <ChevronLeft className="h-4 w-4 text-notes-muted" />
          </Button>
          {folders.map((folder) => {
            const count = notes.filter((note) => note.folder === folder.id).length;
            return (
              <Button variant="ios" size="unstyled"
                key={folder.id}
                type="button"
                onClick={() => openFolder(folder.id)}
                className="flex min-h-[52px] w-full items-center gap-3 border-b border-border px-4 text-right transition active:bg-notes-surface"
              >
                {folder.id === "مقفلة" ? (
                  <Lock className="h-5 w-5 text-notes-gold" strokeWidth={1.7} />
                ) : (
                  <Folder className="h-5 w-5 text-notes-gold" fill="currentColor" strokeWidth={1.4} />
                )}
                <span dir="auto" className="flex-1 text-[16px] font-medium">{folder.label}</span>
                <span className="text-[14px] tabular-nums text-notes-muted">{count}</span>
                <ChevronLeft className="h-4 w-4 text-notes-muted" />
              </Button>
            );
          })}
        </div>
      </main>

      <footer className="flex h-11 items-center justify-between border-t border-border px-5">
        <ToolbarIcon label="مجلد جديد">
          <FolderPlus className="h-5 w-5" />
        </ToolbarIcon>
        <ToolbarIcon label="ملاحظة جديدة">
          <SquarePen className="h-5 w-5" />
        </ToolbarIcon>
      </footer>
    </div>
  );
}
