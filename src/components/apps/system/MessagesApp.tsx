import { useEffect, useRef, useState } from "react";
import { ArrowUp, SquarePen } from "lucide-react";
import { SMS_THREADS, type SmsThread } from "@/data/phoneContent";
import { arabicDigits } from "@/lib/messageTime";
import { createPhoneStore } from "@/lib/phoneStore";
import { AppScreen, LargeTitle, NavBar, SearchField, Sheet, Tap, type SystemAppProps } from "./kit";
import { CONTACTS } from "@/data/phoneContent";

export const smsStore = createPhoneStore<{ threads: SmsThread[] }>({ threads: SMS_THREADS }, "serb.sms");

export function MessagesApp({ focus }: SystemAppProps) {
  const { threads } = smsStore.use();
  const [openId, setOpenId] = useState<string | null>(() => (SMS_THREADS.some((t) => t.id === focus) ? focus ?? null : null));
  const [draft, setDraft] = useState("");
  const [query, setQuery] = useState("");
  const [picking, setPicking] = useState(false);
  const scroller = useRef<HTMLDivElement>(null);
  const thread = threads.find((t) => t.id === openId) ?? null;
  useEffect(() => {
    if (scroller.current) scroller.current.scrollTop = scroller.current.scrollHeight;
  }, [thread?.messages.length, openId]);

  if (thread)
    return (
      <AppScreen testId="messages-thread" className="rtl-push-view">
        <NavBar
          back="الرسائل"
          onBack={() => setOpenId(null)}
          title={
            <span className="flex flex-col items-center">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-icon-steel text-[13px]">{Array.from(thread.name)[0]}</span>
              <span className="text-[11px] font-normal">{thread.name}</span>
            </span>
          }
        />
        <div ref={scroller} className="no-scrollbar min-h-0 flex-1 space-y-1.5 overflow-y-auto px-3 py-3">
          <p className="pb-1 text-center text-[11px] text-muted-foreground">{thread.imessage ? "iMessage" : "رسالة نصية"}</p>
          {thread.messages.map((m, i) => (
            <div key={i} className={`flex ${m.from === "me" ? "justify-start" : "justify-end"}`}>
              <div className="max-w-[78%]">
                {(i === 0 || thread.messages[i - 1]?.t !== m.t) && <p className="mb-1 text-center text-[10px] text-muted-foreground">{arabicDigits(m.t)}</p>}
                <p dir="auto" data-testid="sms-bubble" className={`rounded-[18px] px-3.5 py-2 text-[15px] leading-6 ${m.from === "me" ? (thread.imessage ? "bg-ios-blue text-icon-paper" : "bg-ios-green text-icon-paper") : "bg-ios-surface-elevated"}`}>
                  {m.text}
                </p>
              </div>
            </div>
          ))}
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const text = draft.trim();
            if (!text) return;
            smsStore.set((s) => ({ threads: s.threads.map((t) => (t.id === thread.id ? { ...t, messages: [...t.messages, { from: "me", text, t: "الآن" }] } : t)) }));
            setDraft("");
          }}
          className="flex shrink-0 items-center gap-2 px-3 py-2"
        >
          <input dir="auto" aria-label="رسالة" data-testid="sms-input" value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={thread.imessage ? "iMessage" : "رسالة نصية"} className="min-w-0 flex-1 rounded-full border border-border bg-transparent px-4 py-2 text-[15px] outline-none" />
          <Tap type="submit" aria-label="إرسال" data-testid="sms-send" disabled={!draft.trim()} className="h-8 w-8 rounded-full bg-ios-blue text-icon-paper disabled:opacity-30">
            <ArrowUp className="h-5 w-5" />
          </Tap>
        </form>
      </AppScreen>
    );

  const q = query.trim();
  return (
    <AppScreen testId="messages-app">
      <div className="flex shrink-0 justify-end px-4 pt-1 text-ios-blue">
        <Tap aria-label="رسالة جديدة" onClick={() => setPicking(true)}><SquarePen className="h-6 w-6" /></Tap>
      </div>
      <LargeTitle>الرسائل</LargeTitle>
      <div className="px-4 pb-2"><SearchField value={query} onChange={setQuery} /></div>
      <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto">
        {threads
          .filter((t) => !q || t.name.includes(q) || t.messages.some((m) => m.text.includes(q)))
          .map((t) => {
            const last = t.messages.at(-1);
            return (
              <Tap key={t.id} data-testid={`sms-thread-${t.id}`} onClick={() => setOpenId(t.id)} className="flex w-full items-center gap-3 px-4 py-0 text-right">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-icon-steel text-[17px]">{Array.from(t.name)[0]}</span>
                <span className="min-w-0 flex-1 border-b border-border py-3">
                  <span className="flex justify-between gap-2">
                    <span className="truncate text-[16px] font-semibold">{t.name}</span>
                    <span className="shrink-0 text-[12px] text-muted-foreground">{arabicDigits(last?.t ?? "")}</span>
                  </span>
                  <span dir="auto" className="line-clamp-2 text-[13px] leading-5 text-muted-foreground">{last?.text}</span>
                </span>
              </Tap>
            );
          })}
      </div>
      <Sheet open={picking} onClose={() => setPicking(false)} title="رسالة جديدة إلى…">
        <div className="px-2 pb-3">
          {CONTACTS.map((c) => (
            <Tap
              key={c.id}
              onClick={() => {
                const existing = smsStore.get().threads.find((t) => t.name === c.name);
                const id = existing?.id ?? `contact-${c.id}`;
                if (!existing) smsStore.set((s) => ({ threads: [{ id, name: c.name, imessage: true, messages: [] }, ...s.threads] }));
                setPicking(false);
                setOpenId(id);
              }}
              className="flex w-full justify-between px-3 py-2.5 text-[15px]"
            >
              <span>{c.name}</span>
              <span className="text-[12px] text-muted-foreground">{c.subtitle}</span>
            </Tap>
          ))}
        </div>
      </Sheet>
    </AppScreen>
  );
}
