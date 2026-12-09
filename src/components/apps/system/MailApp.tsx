import { useMemo, useState } from "react";
import { Archive, Flag, Inbox, Paperclip, Reply, Send, SquarePen, Trash2 } from "lucide-react";
import { MAIL, SIGNATURE, type MailBox, type MailItem } from "@/data/phoneContent";
import { LOCK_OWNER } from "@/data/serbData";
import { createPhoneStore, uid } from "@/lib/phoneStore";
import { arabicDigits } from "@/lib/messageTime";
import { AppScreen, EmptyState, Group, LargeTitle, NavBar, Row, SearchField, Tap, useToast, type SystemAppProps } from "./kit";

/** Mail state survives closing the app: read/flag/move changes and sent drafts. */
export const mailStore = createPhoneStore<{ items: MailItem[] }>({ items: MAIL }, "serb.mail");
const BOXES: { id: MailBox | "flagged"; label: string; icon: typeof Inbox }[] = [
  { id: "inbox", label: "الوارد", icon: Inbox },
  { id: "flagged", label: "مع علامة", icon: Flag },
  { id: "sent", label: "المُرسل", icon: Send },
  { id: "trash", label: "المهملات", icon: Trash2 },
];

export function MailApp({ focus, onOpenApp }: SystemAppProps) {
  const { items } = mailStore.use();
  const [box, setBox] = useState<MailBox | "flagged" | null>("inbox");
  const [openId, setOpenId] = useState<string | null>(() => (MAIL.some((m) => m.id === focus) ? focus ?? null : null));
  const [query, setQuery] = useState("");
  const [compose, setCompose] = useState<{ to: string; subject: string; body: string } | null>(null);
  const [toast, showToast] = useToast();
  const update = (id: string, patch: Partial<MailItem>) =>
    mailStore.set((s) => ({ items: s.items.map((m) => (m.id === id ? { ...m, ...patch } : m)) }));
  const list = useMemo(() => {
    const q = query.trim();
    return items
      .filter((m) => (box === "flagged" ? m.flagged && m.box !== "trash" : m.box === box))
      .filter((m) => !q || [m.from, m.subject, m.body, m.to].some((f) => f.includes(q)))
      .sort((a, b) => b.order - a.order);
  }, [items, box, query]);
  const open = items.find((m) => m.id === openId) ?? null;
  const unread = items.filter((m) => m.box === "inbox" && m.unread).length;

  if (compose)
    return (
      <AppScreen testId="mail-compose" className="bg-ios-surface-elevated">
        <header className="flex min-h-12 shrink-0 items-center justify-between border-b border-border px-4">
          <Tap onClick={() => setCompose(null)} className="text-[16px] text-ios-blue">إلغاء</Tap>
          <p className="text-[16px] font-semibold">رسالة جديدة</p>
          <Tap
            aria-label="إرسال"
            data-testid="mail-send"
            disabled={!compose.to.trim()}
            onClick={() => {
              mailStore.set((s) => ({
                items: [
                  ...s.items,
                  { id: uid("mail"), box: "sent", from: LOCK_OWNER, to: compose.to, subject: compose.subject || "(بدون موضوع)", body: compose.body, date: "الآن", order: 1000 + s.items.length },
                ],
              }));
              setCompose(null);
              setBox("sent");
              setOpenId(null);
              showToast("تم الإرسال");
            }}
            className="h-8 w-8 rounded-full bg-ios-blue text-icon-paper disabled:opacity-40"
          >
            <Send className="h-4 w-4" />
          </Tap>
        </header>
        {(["to", "subject"] as const).map((field) => (
          <label key={field} className="flex items-center gap-2 border-b border-border px-4 py-2.5 text-[15px]">
            <span className="text-muted-foreground">{field === "to" ? "إلى:" : "الموضوع:"}</span>
            <input dir="auto" aria-label={field === "to" ? "إلى" : "الموضوع"} value={compose[field]} onChange={(e) => setCompose({ ...compose, [field]: e.target.value })} className="min-w-0 flex-1 bg-transparent outline-none" />
          </label>
        ))}
        <textarea dir="auto" aria-label="نص الرسالة" value={compose.body} onChange={(e) => setCompose({ ...compose, body: e.target.value })} className="min-h-0 flex-1 resize-none bg-transparent px-4 py-3 text-[15px] leading-7 outline-none" />
      </AppScreen>
    );

  if (open)
    return (
      <AppScreen testId="mail-detail" className="rtl-push-view">
        <NavBar
          back={BOXES.find((b) => b.id === box)?.label}
          onBack={() => setOpenId(null)}
          trailing={
            <Tap aria-label={open.flagged ? "إزالة العلامة" : "وضع علامة"} aria-pressed={Boolean(open.flagged)} onClick={() => update(open.id, { flagged: !open.flagged })}>
              <Flag className={`h-5 w-5 ${open.flagged ? "fill-ios-amber text-ios-amber" : ""}`} />
            </Tap>
          }
        />
        <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto px-4 pb-6">
          <div className="flex items-start gap-3 border-b border-border py-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-icon-steel text-[16px] font-semibold">{Array.from(open.from)[0]}</span>
            <div className="min-w-0 flex-1">
              <div className="flex justify-between gap-2">
                <p dir="auto" className="truncate text-[16px] font-semibold">{open.from}</p>
                <span className="shrink-0 text-[12px] text-muted-foreground">{arabicDigits(open.date)}</span>
              </div>
              <p className="text-[12px] text-muted-foreground">إلى: {open.to}</p>
            </div>
          </div>
          <h1 dir="auto" className="mt-4 text-[20px] font-bold leading-snug">{open.subject}</h1>
          <p dir="auto" data-testid="mail-body" className="mt-4 whitespace-pre-line text-[15px] leading-7">{open.body}</p>
          {open.attachment && (
            <Tap onClick={() => open.attachment && onOpenApp?.(open.attachment.target)} className="mt-5 flex w-full items-center gap-3 rounded-[12px] bg-ios-surface-elevated p-3 text-right">
              <Paperclip className="h-5 w-5 text-ios-blue" />
              <span dir="auto" className="min-w-0 flex-1 truncate text-[14px]">{open.attachment.name}</span>
            </Tap>
          )}
          {open.action && (
            <Tap onClick={() => open.action && onOpenApp?.(open.action.target)} className="mt-3 w-full rounded-[12px] bg-ios-blue/15 py-3 text-[15px] font-semibold text-ios-blue">
              {open.action.label}
            </Tap>
          )}
        </div>
        <footer className="flex shrink-0 items-center justify-around border-t border-border py-2 text-ios-blue">
          <Tap
            aria-label={open.box === "trash" ? "استرجاع" : "حذف"}
            onClick={() => {
              update(open.id, { box: open.box === "trash" ? "inbox" : "trash" });
              setOpenId(null);
              showToast(open.box === "trash" ? "تم الاسترجاع للوارد" : "نُقلت للمهملات");
            }}
          >
            {open.box === "trash" ? <Archive className="h-6 w-6" /> : <Trash2 className="h-6 w-6" />}
          </Tap>
          <Tap
            aria-label="رد"
            onClick={() => setCompose({ to: open.box === "sent" ? open.to : open.from, subject: open.subject.startsWith("رد:") ? open.subject : `رد: ${open.subject}`, body: `\n\n${SIGNATURE}` })}
          >
            <Reply className="h-6 w-6" />
          </Tap>
          <Tap aria-label="رسالة جديدة" onClick={() => setCompose({ to: "", subject: "", body: `\n\n${SIGNATURE}` })}>
            <SquarePen className="h-6 w-6" />
          </Tap>
        </footer>
        {toast}
      </AppScreen>
    );

  if (box === null)
    return (
      <AppScreen testId="mail-boxes">
        <LargeTitle>صناديق البريد</LargeTitle>
        <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto pt-2">
          <Group header="iCloud">
            {BOXES.map(({ id, label, icon: Icon }) => (
              <Row
                key={id}
                testId={`mailbox-${id}`}
                icon={<Icon className="h-5 w-5 text-ios-blue" />}
                label={label}
                detail={arabicDigits(id === "inbox" ? unread || "" : id === "flagged" ? items.filter((m) => m.flagged && m.box !== "trash").length : items.filter((m) => m.box === id).length)}
                onClick={() => setBox(id)}
              />
            ))}
          </Group>
        </div>
        {toast}
      </AppScreen>
    );

  return (
    <AppScreen testId="mail-app">
      <NavBar back="صناديق البريد" onBack={() => setBox(null)} />
      <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto">
        <LargeTitle>{BOXES.find((b) => b.id === box)?.label}</LargeTitle>
        <div className="px-4 pb-2">
          <SearchField value={query} onChange={setQuery} />
        </div>
        {list.length === 0 ? (
          <EmptyState icon={<Inbox className="h-10 w-10" />} title="لا يوجد بريد" body={query ? `لا نتائج لـ «${query}»` : undefined} />
        ) : (
          list.map((m) => (
            <Tap
              key={m.id}
              data-testid={`mail-row-${m.id}`}
              onClick={() => {
                setOpenId(m.id);
                if (m.unread) update(m.id, { unread: false });
              }}
              className="flex w-full items-start gap-2 px-4 py-0 text-right active:bg-foreground/5"
            >
              <span className={`mt-4 h-2.5 w-2.5 shrink-0 rounded-full ${m.unread ? "bg-ios-blue" : ""}`} />
              <span className="min-w-0 flex-1 border-b border-border py-2.5">
                <span className="flex items-center justify-between gap-2">
                  <span dir="auto" className="truncate text-[16px] font-semibold">{box === "sent" ? m.to : m.from}</span>
                  <span className="flex shrink-0 items-center gap-1 text-[12px] text-muted-foreground">
                    {m.flagged && <Flag className="h-3 w-3 fill-ios-amber text-ios-amber" />}
                    {m.attachment && <Paperclip className="h-3 w-3" />}
                    {arabicDigits(m.date)}
                  </span>
                </span>
                <span dir="auto" className="block truncate text-[14px]">{m.subject}</span>
                <span dir="auto" className="line-clamp-2 block text-[13px] leading-5 text-muted-foreground">{m.body.replace(/\n+/g, " ")}</span>
              </span>
            </Tap>
          ))
        )}
      </div>
      <footer className="relative flex min-h-11 shrink-0 items-center justify-center px-5">
        <span className="text-[11px] text-muted-foreground">{unread ? `${arabicDigits(unread)} غير مقروءة` : "تم التحديث الآن"}</span>
        <Tap aria-label="رسالة جديدة" data-testid="mail-compose-button" onClick={() => setCompose({ to: "", subject: "", body: `\n\n${SIGNATURE}` })} className="absolute left-5 text-ios-blue">
          <SquarePen className="h-6 w-6" />
        </Tap>
      </footer>
      {toast}
    </AppScreen>
  );
}
