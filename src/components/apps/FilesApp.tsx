import { useEffect, useRef, useState } from "react";
import { ChevronRight, Delete, LockKeyhole } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  LOCKED_FILE,
  checkFileCode,
  isFileOpened,
  markFileOpened,
  type FileLink,
  type LockedFile,
} from "@/lib/fileExperience";
export { isFileOpened } from "@/lib/fileExperience";

interface FilesAppProps {
  file?: LockedFile | null;
  initialOpen?: boolean;
  onOpenHint?: (chat: string) => void;
  onOpenDiscord?: (link: FileLink) => void;
}
export function FilesApp({
  file = LOCKED_FILE,
  initialOpen = false,
  onOpenHint,
  onOpenDiscord,
}: FilesAppProps) {
  const [screen, setScreen] = useState<"list" | "code" | "feedback" | "reveal">(() => {
    if (!initialOpen || !file) return "list";
    return isFileOpened() ? "reveal" : "code";
  });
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
  return (
    <div
      dir="rtl"
      className="phone-safe-screen flex h-full w-full flex-col bg-ios-surface text-foreground"
    >
      {screen !== "list" && (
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
      {screen === "list" && file && (
        <div className="px-4 pt-5">
          <Button
            variant="ios"
            size="unstyled"
            data-testid="locked-file-item"
            onClick={() => {
              setFeedback("");
              setDigits("");
              if (isFileOpened()) reveal();
              else setScreen("code");
            }}
            className="flex min-h-16 w-full justify-start gap-4 rounded-lg border border-border bg-ios-surface-elevated p-4 text-right"
          >
            <LockKeyhole className="h-6 w-6 shrink-0 text-ios-blue" />
            <span dir="auto" className="whitespace-pre-wrap break-words">
              {file.name}
            </span>
          </Button>
        </div>
      )}
      {(screen === "code" || screen === "feedback") && file && (
        <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-5 overflow-y-auto px-6 pb-4">
          <LockKeyhole className="h-8 w-8 text-muted-foreground" />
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
                onClick={() => enter(n)}
                className="h-16 w-16 rounded-full bg-ios-surface-elevated text-[28px] tabular-nums hover:bg-secondary"
              >
                {n}
              </Button>
            ))}
            <span />
            <Button
              variant="ios"
              size="unstyled"
              disabled={screen !== "code" || shake}
              onClick={() => enter("0")}
              className="h-16 w-16 rounded-full bg-ios-surface-elevated text-[28px]"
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
