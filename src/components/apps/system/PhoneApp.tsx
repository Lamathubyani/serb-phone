import { useEffect, useRef, useState } from "react";
import { Clock, Delete, Grid3x3, Info, MessageCircle, Mic, MicOff, Pause, Phone, PhoneIncoming, PhoneMissed, PhoneOff, PhoneOutgoing, Play, Star, UserRound, Voicemail, Volume2 } from "lucide-react";
import { CONTACTS, RECENT_CALLS, VOICEMAILS, type Contact } from "@/data/phoneContent";
import { arabicDigits, formatMessageTime } from "@/lib/messageTime";
import { INCOMING_CALL, useWhatsAppSession } from "@/lib/whatsappSession";
import { AppScreen, LargeTitle, NavBar, SearchField, TabBar, Tap, pad2, type SystemAppProps } from "./kit";

type Tab = "favorites" | "recents" | "contacts" | "keypad" | "voicemail";
const TABS = [
  { id: "favorites", label: "المفضلة", icon: Star },
  { id: "recents", label: "الأخيرة", icon: Clock },
  { id: "contacts", label: "جهات الاتصال", icon: UserRound },
  { id: "keypad", label: "لوحة المفاتيح", icon: Grid3x3 },
  { id: "voicemail", label: "البريد الصوتي", icon: Voicemail },
] as const;
const KEYS = [
  ["1", ""], ["2", "ABC"], ["3", "DEF"], ["4", "GHI"], ["5", "JKL"], ["6", "MNO"], ["7", "PQRS"], ["8", "TUV"], ["9", "WXYZ"], ["*", ""], ["0", "+"], ["#", ""],
] as const;
const byId = (id: string) => CONTACTS.find((c) => c.id === id);

/** Full-screen outgoing call that rings, then ends unanswered (nobody picks up a lost phone's calls). */
export function CallScreen({ name, onEnd }: { name: string; onEnd: () => void }) {
  const [phase, setPhase] = useState<"calling" | "noanswer">("calling");
  const [muted, setMuted] = useState(false);
  const [speaker, setSpeaker] = useState(false);
  const end = useRef(onEnd);
  end.current = onEnd;
  useEffect(() => {
    const a = setTimeout(() => setPhase("noanswer"), 4500);
    const b = setTimeout(() => end.current(), 6500);
    return () => {
      clearTimeout(a);
      clearTimeout(b);
    };
  }, []);
  return (
    <div dir="rtl" data-testid="call-screen" className="phone-safe-screen absolute inset-0 z-50 flex flex-col items-center bg-gradient-to-b from-icon-graphite to-hardware text-icon-paper">
      <p className="mt-16 text-[14px] opacity-75">{phase === "calling" ? "جاري الاتصال…" : "لا يوجد رد"}</p>
      <p dir="auto" className="mt-1 text-[32px]">{name}</p>
      <div className="mt-auto mb-10 grid grid-cols-2 gap-x-10 gap-y-6">
        <Tap aria-label="كتم" aria-pressed={muted} onClick={() => setMuted((m) => !m)} className={`h-[72px] w-[72px] rounded-full ${muted ? "bg-icon-paper text-hardware" : "bg-icon-paper/20"}`}>
          {muted ? <MicOff className="h-7 w-7" /> : <Mic className="h-7 w-7" />}
        </Tap>
        <Tap aria-label="مكبر الصوت" aria-pressed={speaker} onClick={() => setSpeaker((s) => !s)} className={`h-[72px] w-[72px] rounded-full ${speaker ? "bg-icon-paper text-hardware" : "bg-icon-paper/20"}`}><Volume2 className="h-7 w-7" /></Tap>
        <Tap aria-label="إنهاء المكالمة" data-testid="call-end" onClick={onEnd} className="col-span-2 mx-auto h-[72px] w-[72px] rounded-full bg-ios-red"><PhoneOff className="h-8 w-8" /></Tap>
      </div>
    </div>
  );
}

export function PhoneApp({ onOpenApp, focus }: SystemAppProps) {
  const [tab, setTab] = useState<Tab>(focus === "voicemail" || focus === "keypad" || focus === "contacts" ? focus : "recents");
  const [calling, setCalling] = useState<string | null>(null);
  const [contact, setContact] = useState<Contact | null>(null);
  const [digits, setDigits] = useState("");
  const [query, setQuery] = useState("");
  const [playing, setPlaying] = useState<string | null>(null);
  const [played, setPlayed] = useState(0);
  const session = useWhatsAppSession();
  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => setPlayed((p) => p + 1), 1000);
    return () => clearInterval(id);
  }, [playing]);
  useEffect(() => {
    const vm = VOICEMAILS.find((v) => v.id === playing);
    if (vm && played >= vm.duration) {
      setPlaying(null);
      setPlayed(0);
    }
  }, [played, playing]);

  const recents = [
    ...(session.callEvent && INCOMING_CALL
      ? [{ id: "lama-call", contact: "lama", kind: "missed" as const, when: formatMessageTime(session.callEvent.callTime), via: "WhatsApp صوتي" }]
      : []),
    ...RECENT_CALLS,
  ];
  const call = (name: string) => setCalling(name);

  let body: React.ReactNode;
  if (contact)
    body = (
      <AppScreen testId="contact-card" className="rtl-push-view">
        <NavBar back="جهات الاتصال" onBack={() => setContact(null)} />
        <div className="flex flex-col items-center px-4 pt-4">
          <span className="flex h-24 w-24 items-center justify-center rounded-full bg-icon-steel text-[40px]">{Array.from(contact.name)[0]}</span>
          <p className="mt-3 text-[28px]">{contact.name}</p>
          <p className="text-[13px] text-muted-foreground">{contact.subtitle}</p>
          <div className="mt-5 flex gap-3">
            <Tap onClick={() => call(contact.name)} className="flex h-14 w-20 flex-col gap-1 rounded-[12px] bg-ios-surface-elevated text-[11px] text-ios-blue"><Phone className="h-5 w-5" />اتصال</Tap>
            {contact.chat && (
              <Tap onClick={() => contact.chat && onOpenApp?.({ appId: "whatsapp", whatsappChatId: contact.chat })} className="flex h-14 w-20 flex-col gap-1 rounded-[12px] bg-ios-surface-elevated text-[11px] text-ios-blue"><MessageCircle className="h-5 w-5" />WhatsApp</Tap>
            )}
          </div>
          <div className="mt-5 w-full rounded-[12px] bg-ios-surface-elevated px-4 py-3">
            <p className="text-[12px] text-muted-foreground">جوال</p>
            <p dir="ltr" className="text-right text-[16px] text-ios-blue">{contact.phone}</p>
          </div>
        </div>
      </AppScreen>
    );
  else
    body = (
      <AppScreen testId="phone-app">
        <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto">
          {tab === "favorites" && (
            <>
              <LargeTitle>المفضلة</LargeTitle>
              {CONTACTS.filter((c) => c.favorite).map((c) => (
                <div key={c.id} className="mx-4 flex items-center gap-3 border-b border-border py-2">
                  <Tap onClick={() => call(c.name)} className="flex min-w-0 flex-1 items-center gap-3 text-right">
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-icon-steel">{Array.from(c.name)[0]}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[16px]">{c.name}</span>
                      <span className="block text-[12px] text-muted-foreground">جوال</span>
                    </span>
                  </Tap>
                  <Tap aria-label={`معلومات ${c.name}`} onClick={() => setContact(c)} className="text-ios-blue"><Info className="h-5 w-5" /></Tap>
                </div>
              ))}
            </>
          )}
          {tab === "recents" && (
            <>
              <LargeTitle>الأخيرة</LargeTitle>
              {recents.map((r) => {
                const c = byId(r.contact);
                if (!c) return null;
                const Icon = r.kind === "missed" ? PhoneMissed : r.kind === "incoming" ? PhoneIncoming : PhoneOutgoing;
                return (
                  <div key={r.id} data-testid={`recent-${r.id}`} className="mx-4 flex items-center gap-3 border-b border-border py-2">
                    <Tap onClick={() => call(c.name)} className="flex min-w-0 flex-1 items-center gap-3 text-right">
                      <Icon className="h-4 w-4 shrink-0 text-muted-foreground" />
                      <span className="min-w-0 flex-1">
                        <span className={`block text-[16px] ${r.kind === "missed" ? "text-ios-red" : ""}`}>
                          {c.name}
                          {"count" in r && r.count ? ` (${arabicDigits(r.count)})` : ""}
                        </span>
                        <span className="block text-[12px] text-muted-foreground">{r.via}</span>
                      </span>
                      <span className="text-[13px] text-muted-foreground">{arabicDigits(r.when)}</span>
                    </Tap>
                    <Tap aria-label={`معلومات ${c.name}`} onClick={() => setContact(c)} className="text-ios-blue"><Info className="h-5 w-5" /></Tap>
                  </div>
                );
              })}
            </>
          )}
          {tab === "contacts" && (
            <>
              <LargeTitle>جهات الاتصال</LargeTitle>
              <div className="px-4 pb-2"><SearchField value={query} onChange={setQuery} /></div>
              {CONTACTS.filter((c) => !query.trim() || c.name.includes(query.trim()) || c.subtitle.includes(query.trim())).sort((a, b) => a.name.localeCompare(b.name, "ar")).map((c) => (
                <Tap key={c.id} data-testid={`contact-${c.id}`} onClick={() => setContact(c)} className="mx-4 flex w-[calc(100%-2rem)] items-center justify-between border-b border-border py-2.5 text-right">
                  <span className="text-[16px]">{c.name}</span>
                  <span className="text-[12px] text-muted-foreground">{c.subtitle}</span>
                </Tap>
              ))}
            </>
          )}
          {tab === "keypad" && (
            <div className="flex flex-col items-center pt-10">
              <p data-testid="dial-display" dir="ltr" className="h-12 text-[34px] tracking-wide">{digits}</p>
              <div dir="ltr" className="mt-6 grid grid-cols-3 gap-x-6 gap-y-4">
                {KEYS.map(([k, sub]) => (
                  <Tap key={k} aria-label={k} onClick={() => setDigits((d) => (d + k).slice(0, 15))} className="flex h-[76px] w-[76px] flex-col rounded-full bg-foreground/15 active:bg-foreground/30">
                    <span className="text-[32px] leading-9">{k}</span>
                    <span className="text-[9px] tracking-widest">{sub}</span>
                  </Tap>
                ))}
                <span />
                <Tap aria-label="اتصال" data-testid="dial-call" onClick={() => digits && call(digits)} className="h-[76px] w-[76px] rounded-full bg-ios-green"><Phone className="h-8 w-8 fill-current" /></Tap>
                {digits ? (
                  <Tap aria-label="حذف" onClick={() => setDigits((d) => d.slice(0, -1))} className="h-[76px] w-[76px]"><Delete className="h-7 w-7" /></Tap>
                ) : (
                  <span />
                )}
              </div>
            </div>
          )}
          {tab === "voicemail" && (
            <>
              <LargeTitle>البريد الصوتي</LargeTitle>
              {VOICEMAILS.map((vm) => {
                const c = byId(vm.contact);
                const active = playing === vm.id;
                return (
                  <div key={vm.id} className="mx-4 border-b border-border py-3">
                    <div className="flex items-center justify-between">
                      <p className="text-[16px] font-semibold">{c?.name}</p>
                      <p className="text-[12px] text-muted-foreground">{arabicDigits(vm.when)}</p>
                    </div>
                    <div className="mt-2 flex items-center gap-3">
                      <Tap aria-label={active ? "إيقاف" : "تشغيل"} data-testid="voicemail-play" onClick={() => { setPlaying(active ? null : vm.id); setPlayed(0); }} className="h-9 w-9 rounded-full bg-ios-blue text-icon-paper">
                        {active ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                      </Tap>
                      <div className="h-1 flex-1 overflow-hidden rounded-full bg-foreground/15"><div className="h-full bg-ios-blue transition-all" style={{ width: `${active ? (played / vm.duration) * 100 : 0}%` }} /></div>
                      <span className="text-[12px] tabular-nums text-muted-foreground">{arabicDigits(`0:${pad2(active ? played : vm.duration)}`)}</span>
                    </div>
                    <p className="mt-3 rounded-[10px] bg-ios-surface-elevated p-3 text-[14px] leading-6">
                      <span className="block text-[11px] text-muted-foreground">نص البريد الصوتي</span>
                      {vm.transcript}
                    </p>
                  </div>
                );
              })}
            </>
          )}
        </div>
        <TabBar tabs={TABS} value={tab} onChange={setTab} />
      </AppScreen>
    );
  return (
    <div className="relative h-full w-full">
      {body}
      {calling && <CallScreen name={calling} onEnd={() => setCalling(null)} />}
    </div>
  );
}
