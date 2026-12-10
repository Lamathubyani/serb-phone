import { useEffect, useRef, useState } from "react";
import {
  ChevronRight,
  Clock,
  Delete,
  FileText,
  Folder,
  Lock,
  LockKeyhole,
  MoreHorizontal,
  Search,
  Share,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  LOCKED_FILE,
  checkFileCode,
  isFileOpened,
  markFileOpened,
  type FileLink,
  type LockedFile,
} from "@/lib/fileExperience";
import { FILE_DISPLAY_ITEMS, type FileDocument } from "@/lib/filesPresentation";
import { formatMessageTime } from "@/lib/messageTime";
import { copyTextToClipboard } from "@/lib/discordData";
import { PHOTO_ASSET_MAP } from "@/data/serbData";
import { Check, Image as ImageIcon } from "lucide-react";
export { isFileOpened } from "@/lib/fileExperience";

interface FilesAppProps {
  file?: LockedFile | null;
  initialOpen?: boolean;
  onOpenHint?: (chat: string) => void;
  onOpenDiscord?: (link: FileLink) => void;
  /** "Folder" or "Folder/Document" to open on launch (from Mail, Calendar, Search…). */
  initialFolder?: string | undefined;
}
type Sort = "default" | "name";
function DocIcon({ doc }: { doc: FileDocument }) {
  return doc.kind === "image" ? (
    <ImageIcon className="h-10 w-10 shrink-0 text-serb-cyan" />
  ) : (
    <FileText className="h-10 w-10 shrink-0 text-icon-paper" />
  );
}
export function FilesApp({
  file = LOCKED_FILE,
  initialOpen = false,
  onOpenHint,
  onOpenDiscord,
  initialFolder,
}: FilesAppProps) {
  const [focusFolder = null, focusDoc] = initialFolder ? initialFolder.split(/\/(.*)/s) : [];
  const [doc, setDoc] = useState<FileDocument | null>(() =>
    FILE_DISPLAY_ITEMS.find((item) => item.name === focusFolder)?.items.find((d) => d.name === focusDoc) ?? null,
  );
  const [sort, setSort] = useState<Sort>("default");
  const [menu, setMenu] = useState(false);
  const [copied, setCopied] = useState(false);
  const [screen, setScreen] = useState<"list" | "code" | "feedback" | "reveal">(() => {
    if (!initialOpen || !file) return "list";
    return isFileOpened() ? "reveal" : "code";
  });
  const [folderName, setFolderName] = useState<string | null>(() =>
    FILE_DISPLAY_ITEMS.some((item) => item.folder && item.name === focusFolder) ? focusFolder : null,
  );
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState("تصفح");
  const [digits, setDigits] = useState("");
  const [feedback, setFeedback] = useState("");
  const [shake, setShake] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const reveal = () => {
    if (!file) return;
    markFileOpened(file);
    setScreen("reveal");
  };
  const enter = (digit: string) => {
    if (!file || screen !== "code" || shake) return;
    const next = digits + digit;
    setDigits(next);
    if (next.length !== 4) return;
    const result = checkFileCode(next, file);
    if (result === "wrong") {
      setFeedback(file.wrongAttempt1);
      setShake(true);
      if (
        typeof navigator !== "undefined" &&
        "vibrate" in navigator &&
        typeof navigator.vibrate === "function"
      ) {
        try {
          navigator.vibrate(80);
        } catch {
          /* Unsupported or denied vibration. */
        }
      }
      timer.current = setTimeout(() => {
        setDigits("");
        setShake(false);
      }, 400);
    } else {
      setFeedback(result === "correct" ? file.correct : file.openOnAttempt2);
      setScreen("feedback");
      timer.current = setTimeout(reveal, 1100);
    }
  };
  if (doc) {
    const image = doc.kind === "image" ? PHOTO_ASSET_MAP[doc.photo]?.[0] : undefined;
    return (
      <div
        dir="rtl"
        data-testid="file-doc-viewer"
        className="rtl-push-view phone-safe-screen flex h-full w-full flex-col bg-ios-surface text-foreground"
      >
        <div className="grid grid-cols-[1fr_auto_1fr] items-center border-b border-border/60 px-4 py-3">
          <Button
            variant="ios"
            size="unstyled"
            onClick={() => setDoc(null)}
            className="justify-self-start text-[17px] font-semibold text-ios-blue"
          >
            تم
          </Button>
          <p dir="auto" className="max-w-[200px] truncate text-[15px] font-semibold">{doc.name}</p>
          <Button
            variant="ios"
            size="unstyled"
            aria-label="مشاركة"
            onClick={async () => {
              if (await copyTextToClipboard(doc.body || doc.name)) {
                setCopied(true);
                setTimeout(() => setCopied(false), 1500);
              }
            }}
            className="justify-self-end text-ios-blue"
          >
            {copied ? <Check className="h-[22px] w-[22px]" /> : <Share className="h-[22px] w-[22px]" />}
          </Button>
        </div>
        <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto px-5 py-5">
          {image ? (
            <img src={image} alt="" className="w-full rounded-[12px] object-contain" />
          ) : (
            <p dir="rtl" data-testid="file-doc-body" className="whitespace-pre-wrap break-words text-[15px] leading-8 [unicode-bidi:plaintext]">
              {doc.body}
            </p>
          )}
          {(doc.sharedBy || doc.size) && (
            <p className="mt-6 text-center text-[11px] text-muted-foreground">
              {[doc.size, doc.sharedBy && `شاركه: ${doc.sharedBy}`].filter(Boolean).join(" · ")}
            </p>
          )}
        </div>
      </div>
    );
  }
  const allDocs = FILE_DISPLAY_ITEMS.flatMap((item) => item.items.map((d) => ({ ...d, folder: item.name })));
  const docRow = (d: FileDocument & { folder?: string }, detail?: string) => (
    <Button
      key={`${d.folder ?? ""}/${d.name}`}
      variant="ios"
      size="unstyled"
      data-testid="files-doc-item"
      onClick={() => setDoc(d)}
      className="flex min-h-16 w-full justify-start gap-4 rounded-none border-b border-border py-3 text-right"
    >
      <DocIcon doc={d} />
      <span className="min-w-0 flex-1">
        <span dir="auto" className="block truncate text-[16px] font-medium">{d.name}</span>
        <span dir="auto" className="mt-1 block text-[12px] text-muted-foreground">
          {detail ?? [formatMessageTime(d.modified), d.size].filter(Boolean).join(" · ")}
        </span>
      </span>
    </Button>
  );
  const rootItems = FILE_DISPLAY_ITEMS.filter(
    (item) => (item.folder || file?.name === item.name) && item.name.includes(query),
  );
  const sortedRoot = sort === "name" ? [...rootItems].sort((a, b) => a.name.localeCompare(b.name, "ar")) : rootItems;
  return (
    <div
      dir="rtl"
      className="phone-safe-screen relative flex h-full w-full flex-col bg-ios-surface text-foreground"
    >
      {screen === "reveal" && file && (
        <div
          data-testid="file-quicklook-bar"
          className="grid grid-cols-[1fr_auto_1fr] items-center border-b border-border/60 px-4 py-3"
        >
          <Button
            variant="ios"
            size="unstyled"
            data-testid="file-quicklook-done"
            onClick={() => setScreen("list")}
            className="justify-self-start text-[17px] font-semibold text-ios-blue"
          >
            تم
          </Button>
          <p className="truncate text-[17px] font-semibold">{file.name}</p>
          <Button
            variant="ios"
            size="unstyled"
            aria-label="مشاركة"
            data-testid="file-quicklook-share"
            onClick={async () => {
              if (await copyTextToClipboard(file.lines.map((line) => line.text).join("\n"))) {
                setCopied(true);
                setTimeout(() => setCopied(false), 1500);
              }
            }}
            className="justify-self-end text-ios-blue"
          >
            {copied ? <Check className="h-[22px] w-[22px]" /> : <Share className="h-[22px] w-[22px]" />}
          </Button>
        </div>
      )}
      {screen !== "list" && screen !== "reveal" && (
        <div className="px-4 py-3">
          <Button
            variant="ios"
            size="icon"
            aria-label={file?.name || undefined}
            onClick={() => {
              clearTimeout(timer.current);
              setScreen("list");
              setDigits("");
              setFeedback("");
              setShake(false);
            }}
            className="text-ios-blue"
          >
            <ChevronRight className="h-6 w-6" />
          </Button>
        </div>
      )}
      {screen === "list" && (
        <>
          <header className="shrink-0 px-4 pt-2 pb-3">
            <div className="flex items-center justify-between text-ios-blue">
              <Button
                variant="ios"
                size="unstyled"
                onClick={() => {
                  setFolderName(null);
                  setTab("تصفح");
                }}
                className="gap-0.5 text-[16px]"
              >
                <ChevronRight className="h-5 w-5" />
                تصفح
              </Button>
              <Button
                variant="ios"
                size="unstyled"
                aria-label="…"
                data-testid="files-menu"
                onClick={() => setMenu((m) => !m)}
                className="flex h-7 w-7 items-center justify-center rounded-full bg-ios-surface-elevated"
              >
                <MoreHorizontal className="h-5 w-5" />
              </Button>
            </div>
            {menu && (
              <div
                data-testid="files-menu-sheet"
                className="absolute top-14 left-4 z-30 w-52 overflow-hidden rounded-[12px] bg-ios-surface-elevated text-foreground shadow-2xl"
              >
                {([
                  ["default", "الترتيب الافتراضي"],
                  ["name", "حسب الاسم"],
                ] as const).map(([id, label]) => (
                  <Button
                    key={id}
                    variant="ios"
                    size="unstyled"
                    onClick={() => {
                      setSort(id);
                      setMenu(false);
                    }}
                    className="flex w-full justify-between rounded-none border-b border-border px-4 py-3 text-[15px] last:border-b-0"
                  >
                    {label}
                    {sort === id && <Check className="h-4 w-4 text-ios-blue" />}
                  </Button>
                ))}
              </div>
            )}
            <h1 className="mt-3 text-right text-[30px] font-bold">
              <bdi dir="auto">{tab === "حديثة" ? "حديثة" : tab === "مشترك" ? "مشترك" : (folderName ?? "على الـ iPhone")}</bdi>
            </h1>
            {!folderName && tab === "تصفح" && (
              <div className="mt-3 flex items-center gap-2 rounded-lg bg-ios-surface-elevated px-3 py-2">
                <Search className="h-4 w-4 text-muted-foreground" />
                <input
                  dir="auto"
                  aria-label="بحث"
                  placeholder="بحث"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  className="min-w-0 flex-1 bg-transparent text-[15px] outline-none"
                />
              </div>
            )}
          </header>
          {tab === "حديثة" ? (
            <div data-testid="files-recents" className="no-scrollbar min-h-0 flex-1 overflow-y-auto px-4">
              {allDocs.filter((d) => d.kind === "doc").map((d) => docRow(d, `${d.folder} · ${formatMessageTime(d.modified)}`))}
            </div>
          ) : tab === "مشترك" ? (
            <div data-testid="files-shared" className="no-scrollbar min-h-0 flex-1 overflow-y-auto px-4">
              {allDocs.filter((d) => d.sharedBy).map((d) => docRow(d, `شاركه: ${d.sharedBy}`))}
            </div>
          ) : folderName ? (
            (() => {
              const docs = FILE_DISPLAY_ITEMS.find((item) => item.name === folderName)?.items ?? [];
              return docs.length ? (
                <div key={folderName} data-testid="files-folder-contents" className="rtl-push-view no-scrollbar min-h-0 flex-1 overflow-y-auto px-4">
                  {(sort === "name" ? [...docs].sort((a, b) => a.name.localeCompare(b.name, "ar")) : docs).map((d) => docRow(d))}
                </div>
              ) : (
                <div key={folderName} className="rtl-push-view flex min-h-0 flex-1 items-center justify-center text-[17px] text-muted-foreground">
                  لا توجد عناصر
                </div>
              );
            })()
          ) : (
            <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto px-4">
              {sortedRoot.map((item) => (
                <Button
                  key={item.name}
                  variant="ios"
                  size="unstyled"
                  data-testid={item.folder ? "files-folder-item" : "locked-file-item"}
                  onClick={() => {
                    if (item.folder) {
                      setFolderName(item.name);
                      return;
                    }
                    setFeedback("");
                    setDigits("");
                    if (isFileOpened()) reveal();
                    else setScreen("code");
                  }}
                  className="flex min-h-20 w-full justify-start gap-4 rounded-none border-b border-border py-3 text-right"
                >
                  {item.folder ? (
                    <Folder className="h-11 w-11 shrink-0 fill-ios-blue text-ios-blue" />
                  ) : (
                    <span className="relative flex h-11 w-11 shrink-0 items-center justify-center">
                      <FileText className="h-10 w-10 text-icon-paper" />
                      <Lock className="absolute -bottom-0.5 left-0 size-3! rounded-full bg-ios-surface text-muted-foreground" />
                    </span>
                  )}
                  <span className="min-w-0 flex-1">
                    <span dir="auto" className="block whitespace-pre-wrap text-[16px] font-medium">
                      {item.name}
                    </span>
                    <span
                      dir="auto"
                      data-testid="files-item-detail"
                      className="mt-1 block text-[12px] text-muted-foreground"
                    >
                      {item.modified ? formatMessageTime(item.modified) : null}
                      {item.empty ? `${item.modified ? " · " : ""}فارغ` : ""}
                      {item.items.length ? ` · ${item.items.length.toLocaleString("ar-SA")} عناصر` : ""}
                    </span>
                  </span>
                </Button>
              ))}
            </div>
          )}
          <nav className="grid shrink-0 grid-cols-3 border-t border-border px-4 pt-2 pb-1">
            {[
              { label: "حديثة", icon: Clock },
              { label: "مشترك", icon: Users },
              { label: "تصفح", icon: Folder },
            ].map(({ label, icon: Icon }) => (
              <Button
                key={label}
                variant="ios"
                size="unstyled"
                aria-pressed={tab === label}
                onClick={() => {
                  setTab(label);
                  if (label === "تصفح" && tab === "تصفح") setFolderName(null);
                }}
                className={`flex flex-col gap-1 text-[10px] ${tab === label ? "text-ios-blue" : "text-muted-foreground"}`}
              >
                <Icon className="h-5 w-5" />
                {label}
              </Button>
            ))}
          </nav>
        </>
      )}
      {(screen === "code" || screen === "feedback") && file && (
        <div className="file-keypad-layout flex min-h-0 flex-1 flex-col items-center justify-center gap-5 overflow-y-auto px-6 pb-4">
          <LockKeyhole className="h-8 w-8 shrink-0 text-muted-foreground" />
          {file.name && (
            <h1 dir="auto" className="whitespace-pre-wrap text-center text-xl font-semibold">
              {file.name}
            </h1>
          )}
          <div
            data-testid="passcode-dots"
            data-count={digits.length}
            className={`flex h-5 items-center gap-5 ${shake ? "file-code-shake" : ""}`}
            dir="ltr"
          >
            {[0, 1, 2, 3].map((i) => (
              <span
                key={i}
                className={`h-3 w-3 rounded-full border border-foreground ${i < digits.length ? "bg-foreground" : ""}`}
              />
            ))}
          </div>
          {file.hint.text && (
            <Button
              variant="ios"
              size="unstyled"
              onClick={() => {
                if (file.hint.chat) onOpenHint?.(file.hint.chat);
              }}
              className="max-w-full whitespace-pre-wrap text-center text-sm leading-relaxed text-ios-blue"
              dir="auto"
            >
              {file.hint.text}
            </Button>
          )}
          <p
            dir="auto"
            role="status"
            data-testid="file-feedback"
            className="min-h-12 whitespace-pre-wrap text-center text-sm leading-relaxed"
          >
            {feedback}
          </p>
          <div dir="ltr" className="grid w-full max-w-[280px] grid-cols-3 place-items-center gap-3">
            {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((n) => (
              <Button
                key={n}
                variant="ios"
                size="unstyled"
                disabled={screen !== "code" || shake}
                aria-label={n}
                onClick={() => enter(n)}
                className="flex h-16 w-16 flex-col gap-0 rounded-full bg-foreground/10 text-[28px] tabular-nums hover:bg-foreground/20 active:bg-foreground/30"
              >
                <span className="leading-8">{n}</span>
                {Number(n) >= 2 && (
                  <span aria-hidden="true" className="text-[9px] leading-3">
                    {["", "", "ABC", "DEF", "GHI", "JKL", "MNO", "PQRS", "TUV", "WXYZ"][Number(n)]}
                  </span>
                )}
              </Button>
            ))}
            <span />
            <Button
              variant="ios"
              size="unstyled"
              disabled={screen !== "code" || shake}
              onClick={() => enter("0")}
              className="h-16 w-16 rounded-full bg-foreground/10 text-[28px] active:bg-foreground/30"
            >
              0
            </Button>
            <Button
              variant="ios"
              size="unstyled"
              aria-label="⌫"
              disabled={screen !== "code" || shake}
              onClick={() => setDigits((d) => d.slice(0, -1))}
              className="h-16 w-16"
            >
              <Delete className="h-6 w-6" />
            </Button>
          </div>
        </div>
      )}
      {screen === "reveal" && file && (
        <div
          data-testid="file-reveal"
          className="no-scrollbar flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto px-6 py-5"
        >
          {file.lines.map((line, i) => (
            <div key={i} className="file-reveal-line" style={{ animationDelay: `${i * 150}ms` }}>
              {line.text &&
                (line.link ? (
                  <Button
                    variant="ios"
                    size="unstyled"
                    dir="auto"
                    data-testid="file-reveal-text"
                    onClick={() => {
                      if (line.link) onOpenDiscord?.(line.link);
                    }}
                    className={`w-full justify-start whitespace-pre-wrap break-words text-start leading-relaxed text-ios-blue ${i === 0 ? "text-xl font-semibold" : "text-[15px]"}`}
                  >
                    {line.text}
                  </Button>
                ) : (
                  <p
                    dir="auto"
                    data-testid="file-reveal-text"
                    className={`whitespace-pre-wrap break-words leading-relaxed ${i === 0 ? "text-xl font-semibold" : "text-[15px]"}`}
                  >
                    {line.text}
                  </p>
                ))}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
