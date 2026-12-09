import { forwardRef, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight, Search, X } from "lucide-react";
import { Button, type ButtonProps } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { haptic } from "@/lib/phoneSettings";
import type { PhoneLaunchTarget } from "@/types/iphone";
import type { EventTone } from "@/data/phoneContent";

/** Shared props every built-in app receives from the phone shell. */
export interface SystemAppProps {
  focus?: string | undefined;
  onOpenApp?: ((target: PhoneLaunchTarget) => void) | undefined;
}

/** iOS-styled pressable with no default chrome. */
export const Tap = forwardRef<HTMLButtonElement, ButtonProps>(function Tap(
  { className, onClick, ...props },
  ref,
) {
  return (
    <Button
      ref={ref}
      variant="ios"
      size="unstyled"
      type="button"
      onClick={(event) => {
        haptic(6);
        onClick?.(event);
      }}
      className={cn("rounded-none", className)}
      {...props}
    />
  );
});

export function AppScreen({
  children,
  className,
  testId,
}: {
  children: ReactNode;
  className?: string | undefined;
  testId?: string | undefined;
}) {
  return (
    <div
      dir="rtl"
      data-testid={testId}
      className={cn(
        "phone-safe-screen relative flex h-full w-full flex-col overflow-hidden bg-ios-surface text-foreground",
        className,
      )}
    >
      {children}
    </div>
  );
}

/** Push-style sub page header: «‹ back» on the right (RTL), centered title, optional trailing action. */
export function NavBar({
  title,
  back,
  onBack,
  trailing,
  tone = "text-ios-blue",
}: {
  title?: ReactNode | undefined;
  back?: string | undefined;
  onBack?: (() => void) | undefined;
  trailing?: ReactNode | undefined;
  tone?: string | undefined;
}) {
  return (
    <header className="grid min-h-11 shrink-0 grid-cols-[1fr_auto_1fr] items-center px-3">
      <div className="justify-self-start">
        {onBack && (
          <Tap onClick={onBack} aria-label={back ? `رجوع: ${back}` : "رجوع"} className={`gap-0.5 text-[16px] ${tone}`}>
            <ChevronRight className="h-6 w-6" />
            {back}
          </Tap>
        )}
      </div>
      <h2 dir="auto" className="max-w-[190px] truncate text-[16px] font-semibold">
        {title}
      </h2>
      <div className={`justify-self-end ${tone}`}>{trailing}</div>
    </header>
  );
}

export function LargeTitle({ children, trailing }: { children: ReactNode; trailing?: ReactNode | undefined }) {
  return (
    <div className="flex shrink-0 items-end justify-between px-4 pt-2 pb-2">
      <h1 className="text-[30px] font-bold leading-tight">{children}</h1>
      {trailing}
    </div>
  );
}

export function SearchField({
  value,
  onChange,
  placeholder = "بحث",
  autoFocus,
  className,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string | undefined;
  autoFocus?: boolean | undefined;
  className?: string | undefined;
}) {
  return (
    <label className={cn("flex items-center gap-2 rounded-[10px] bg-ios-surface-elevated px-3 py-2", className)}>
      <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
      <input
        dir="auto"
        type="search"
        aria-label={placeholder}
        placeholder={placeholder}
        value={value}
        autoFocus={autoFocus}
        onChange={(event) => onChange(event.target.value)}
        className="min-w-0 flex-1 bg-transparent text-[15px] outline-none placeholder:text-muted-foreground"
      />
      {value && (
        <Tap aria-label="مسح" onClick={() => onChange("")} className="rounded-full text-muted-foreground">
          <X className="h-4 w-4" />
        </Tap>
      )}
    </label>
  );
}

export function TabBar<T extends string>({
  tabs,
  value,
  onChange,
  active = "text-ios-blue",
}: {
  tabs: readonly { id: T; label: string; icon: typeof Search }[];
  value: T;
  onChange: (id: T) => void;
  active?: string | undefined;
}) {
  return (
    <nav
      className="grid shrink-0 border-t border-border bg-ios-surface/95 px-1 pt-2 pb-1 backdrop-blur"
      style={{ gridTemplateColumns: `repeat(${tabs.length}, minmax(0, 1fr))` }}
    >
      {tabs.map(({ id, label, icon: Icon }) => (
        <Tap
          key={id}
          aria-pressed={value === id}
          onClick={() => onChange(id)}
          className={`flex flex-col items-center gap-1 py-1 text-[10px] ${value === id ? active : "text-muted-foreground"}`}
        >
          <Icon className="h-[22px] w-[22px]" />
          <span>{label}</span>
        </Tap>
      ))}
    </nav>
  );
}

export function Group({ children, header, footer }: { children: ReactNode; header?: ReactNode | undefined; footer?: ReactNode | undefined }) {
  return (
    <section className="mb-6">
      {header && <h3 className="mb-1.5 px-4 text-[13px] text-muted-foreground">{header}</h3>}
      <div className="mx-4 overflow-hidden rounded-[12px] bg-ios-surface-elevated">{children}</div>
      {footer && <p className="mt-1.5 px-4 text-[12px] leading-5 text-muted-foreground">{footer}</p>}
    </section>
  );
}

export function Row({
  icon,
  label,
  detail,
  onClick,
  chevron = Boolean(onClick),
  trailing,
  testId,
  destructive,
}: {
  icon?: ReactNode | undefined;
  label: ReactNode;
  detail?: ReactNode | undefined;
  onClick?: (() => void) | undefined;
  chevron?: boolean | undefined;
  trailing?: ReactNode | undefined;
  testId?: string | undefined;
  destructive?: boolean | undefined;
}) {
  const body = (
    <>
      {icon}
      <span dir="auto" className={`min-w-0 flex-1 truncate text-start text-[15px] ${destructive ? "text-ios-red" : ""}`}>
        {label}
      </span>
      {detail !== undefined && (
        <span dir="auto" className="max-w-[45%] shrink-0 truncate text-[14px] text-muted-foreground">
          {detail}
        </span>
      )}
      {trailing}
      {chevron && <ChevronLeft className="h-4 w-4 shrink-0 text-muted-foreground/60" />}
    </>
  );
  const cls =
    "flex min-h-11 w-full items-center gap-3 border-b border-border/70 px-4 py-2 text-right last:border-b-0";
  return onClick ? (
    <Tap data-testid={testId} onClick={onClick} className={`${cls} active:bg-foreground/5`}>
      {body}
    </Tap>
  ) : (
    <div data-testid={testId} className={cls}>
      {body}
    </div>
  );
}

export function Toggle({
  checked,
  onChange,
  label,
  testId,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  testId?: string | undefined;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      data-testid={testId}
      onClick={() => {
        haptic(10);
        onChange(!checked);
      }}
      className={`relative h-[31px] w-[51px] shrink-0 rounded-full transition-colors ${checked ? "bg-ios-green" : "bg-foreground/20"}`}
    >
      <span
        className={`absolute top-[2px] h-[27px] w-[27px] rounded-full bg-icon-paper shadow transition-all ${checked ? "left-[2px]" : "left-[22px]"}`}
      />
    </button>
  );
}

export function SettingIcon({ children, className }: { children: ReactNode; className: string }) {
  return (
    <span className={cn("flex h-[29px] w-[29px] shrink-0 items-center justify-center rounded-[7px] text-icon-paper", className)}>
      {children}
    </span>
  );
}

export const TONE_BG: Record<EventTone, string> = {
  violet: "bg-serb-violet",
  cyan: "bg-serb-cyan",
  amber: "bg-ios-amber",
  green: "bg-ios-green",
  coral: "bg-serb-coral",
};
export const TONE_TEXT: Record<EventTone, string> = {
  violet: "text-serb-violet",
  cyan: "text-serb-cyan",
  amber: "text-ios-amber",
  green: "text-ios-green",
  coral: "text-serb-coral",
};

export function EmptyState({ icon, title, body }: { icon?: ReactNode | undefined; title: string; body?: string | undefined }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-2 px-8 py-12 text-center">
      {icon && <div className="text-muted-foreground">{icon}</div>}
      <p className="text-[17px] font-semibold">{title}</p>
      {body && <p className="text-[13px] leading-6 text-muted-foreground">{body}</p>}
    </div>
  );
}

/** Small transient HUD message ("تم النسخ") rendered inside the current app. */
export function useToast(): [ReactNode, (message: string) => void] {
  const [message, setMessage] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const show = useCallback((next: string) => {
    clearTimeout(timer.current);
    setMessage(next);
    timer.current = setTimeout(() => setMessage(null), 1800);
  }, []);
  const node = message ? (
    <div
      role="status"
      data-testid="app-toast"
      className="animate-in fade-in zoom-in-95 pointer-events-none absolute inset-x-0 top-1/2 z-50 mx-auto w-fit max-w-[80%] -translate-y-1/2 rounded-2xl bg-hardware/85 px-5 py-3 text-center text-[14px] font-medium backdrop-blur-xl"
    >
      {message}
    </div>
  ) : null;
  return [node, show];
}

/** Bottom sheet used for composers and pickers. */
export function Sheet({
  open,
  onClose,
  children,
  title,
  testId,
}: {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  title?: ReactNode | undefined;
  testId?: string | undefined;
}) {
  if (!open) return null;
  return (
    <div className="absolute inset-0 z-40 flex flex-col justify-end bg-hardware/50" onClick={onClose}>
      <div
        data-testid={testId}
        role="dialog"
        aria-label={typeof title === "string" ? title : undefined}
        onClick={(event) => event.stopPropagation()}
        className="animate-in slide-in-from-bottom-8 flex max-h-[88%] flex-col rounded-t-[14px] bg-ios-surface-elevated pb-[var(--phone-bottom-inset)]"
      >
        <div className="mx-auto mt-2 h-1.5 w-10 rounded-full bg-foreground/25" />
        {title && <div className="px-4 pt-2 pb-1 text-center text-[15px] font-semibold">{title}</div>}
        <div className="no-scrollbar min-h-0 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}

/** Open a URL outside the phone (a real new tab). */
export function openExternal(url: string) {
  try {
    window.open(url, "_blank", "noopener,noreferrer");
  } catch {
    /* Popup blocked. */
  }
}

export const pad2 = (n: number) => String(n).padStart(2, "0");
