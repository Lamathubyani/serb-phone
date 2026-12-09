import { useEffect, useMemo, useState } from "react";
import { Delete, FileSearch, Lightbulb, Radio, RotateCcw, X } from "lucide-react";
import { arabicDigits } from "@/lib/messageTime";
import { haptic } from "@/lib/phoneSettings";
import {
  CIPHER_KEY,
  CIPHER_TEXT,
  CLUE_TEXT,
  LOCK_CODE,
  PHRASE,
  SIGNAL_MAX,
  SIGNAL_MIN,
  SYMBOL,
  WORD_TILES,
  addClues,
  advance,
  checkPhrase,
  checkSymbol,
  decode,
  glitchGame,
  isTuned,
  restartGame,
  scramble,
  signalDistance,
  startGame,
  takeHint,
  type Stage,
} from "@/lib/glitchGame";
import { Tap, type SystemAppProps } from "./kit";

const STAGE_NAMES = ["", "الإشارة المجهولة", "رسائل مخفية", "اربط الأدلة", "الخلل الأخير"];
const HINTS: Record<number, string[]> = {
  1: ["حرّك المؤشر ببطء، وراقب أعمدة الإشارة: كل ما زادت، كنت أقرب.", "الإشارة أقوى قريب من ١٠٠."],
  2: ["المفتاح كان في الإشارة الأولى: عدد حروف «سرب».", "«سرب» ثلاثة حروف… رجّع كل حرف ٣ خطوات."],
  3: ["الجملة تبدأ بالجزء الأول، وبعدها الرسالة المفكوكة بالضبط.", "كل كلمة = عدد حروفها: BEYOND ستة."],
  4: ["الرمز ظهر لك بعد ما فتحت القفل، وتلقاه في «الأدلة».", "علامة زائد في نص الشبكة: الوسط وفوق وتحت ويمين ويسار."],
};
const TRANSMISSION = "إشارة من داخل الجوال 🐝\nالجزء الأول: BEYOND\nالمفتاح: عدد حروف «سرب»\nاحفظ اللي لقيته… بتحتاجه.";

function Glitchy({ children, className = "" }: { children: string; className?: string }) {
  return (
    <span data-text={children} className={`glitch-text ${className}`}>
      {children}
    </span>
  );
}

function SymbolGrid({ cells, size = "h-6 w-6", onToggle }: { cells: readonly number[]; size?: string; onToggle?: (i: number) => void }) {
  return (
    <div dir="ltr" className="grid w-fit grid-cols-3 gap-1.5">
      {Array.from({ length: 9 }, (_, i) => {
        const on = cells.includes(i);
        const cls = `${size} rounded-[6px] border transition-colors ${on ? "border-serb-cyan bg-serb-cyan/80 shadow-[0_0_12px] shadow-serb-cyan/60" : "border-foreground/15 bg-foreground/5"}`;
        return onToggle ? (
          <button key={i} type="button" aria-label={`خلية ${arabicDigits(i + 1)}`} aria-pressed={on} data-testid={`glitch-cell-${i}`} onClick={() => onToggle(i)} className={cls} />
        ) : (
          <span key={i} className={cls} />
        );
      })}
    </div>
  );
}

function Feedback({ tone, children }: { tone: "bad" | "good" | "info"; children: React.ReactNode }) {
  const color = tone === "bad" ? "text-serb-coral" : tone === "good" ? "text-ios-green" : "text-foreground/70";
  return (
    <p role="status" data-testid="glitch-feedback" className={`glitch-in min-h-6 text-center text-[13px] leading-6 ${color}`}>
      {children}
    </p>
  );
}

/* ───────── Stage 1: tune the unknown signal ───────── */
function SignalStage() {
  const [opened, setOpened] = useState(false);
  const [freq, setFreq] = useState(91.3);
  const [tick, setTick] = useState(0);
  const [caught, setCaught] = useState(false);
  const distance = signalDistance(freq);
  const tuned = isTuned(freq);
  useEffect(() => {
    if (caught) return;
    const id = setInterval(() => setTick((t) => t + 1), 140);
    return () => clearInterval(id);
  }, [caught]);
  const bars = Math.max(0, Math.round((1 - distance) * 5));
  if (!opened)
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-6 px-6">
        <p className="text-center text-[14px] leading-7 text-foreground/70">شي غريب وصل للجوال… اضغط على الإشعار.</p>
        <Tap data-testid="glitch-signal-notice" onClick={() => setOpened(true)} className="glitch-notice w-full flex-col items-stretch gap-1 rounded-[22px] px-4 py-3 text-right">
          <span className="flex items-center justify-between text-[12px] text-foreground/55">
            <span className="flex items-center gap-1.5"><Radio className="h-3.5 w-3.5 text-serb-cyan" /> ؟؟؟</span>
            <span>الآن</span>
          </span>
          <span className="text-[15px] font-semibold"><Glitchy>إشارة غير معروفة</Glitchy></span>
          <span dir="ltr" className="text-right font-mono text-[13px] text-foreground/70">{scramble("SIGNAL ▸ FM ~100 ▸ ارجع اسمعني", 0.35, tick)}</span>
        </Tap>
      </div>
    );
  return (
    <div className="flex flex-1 flex-col gap-5 px-6 pt-2">
      <p className="text-[14px] leading-7 text-foreground/75">الإشارة مشوّشة. حرّك مؤشر التردد لين يختفي التشويش وتتضح الرسالة.</p>
      <div className="relative overflow-hidden rounded-[18px] border border-foreground/10 bg-hardware/70 p-4">
        <div className="glitch-noise pointer-events-none absolute inset-0" style={{ opacity: caught ? 0 : 0.15 + distance * 0.6 }} />
        <div className="relative flex items-center justify-between">
          <span dir="ltr" data-testid="glitch-frequency" className="font-mono text-[28px] tabular-nums text-serb-cyan">{freq.toFixed(1)}<span className="ms-1 text-[13px]">MHz</span></span>
          <span aria-label={`قوة الإشارة ${arabicDigits(bars)} من ٥`} className="flex h-6 items-end gap-1" dir="ltr">
            {[1, 2, 3, 4, 5].map((b) => (
              <span key={b} className={`w-1.5 rounded-sm ${b <= bars ? "bg-serb-cyan" : "bg-foreground/15"}`} style={{ height: `${b * 20}%` }} />
            ))}
          </span>
        </div>
        <p dir="auto" data-testid="glitch-transmission" className="relative mt-4 min-h-[112px] whitespace-pre-line font-mono text-[14px] leading-7">
          {caught ? TRANSMISSION : scramble(TRANSMISSION, Math.min(0.95, distance * 1.4 + 0.08), tick)}
        </p>
      </div>
      {!caught && (
        <>
          <input
            type="range"
            dir="ltr"
            min={SIGNAL_MIN}
            max={SIGNAL_MAX}
            step={0.1}
            value={freq}
            aria-label="التردد"
            data-testid="glitch-tuner"
            onChange={(e) => {
              setFreq(Number(e.target.value));
              haptic(3);
            }}
            className="w-full accent-serb-cyan"
          />
          <Feedback tone={tuned ? "good" : "info"}>
            {tuned ? "تم التقاط الإشارة 📡" : distance < 0.15 ? "قريب جدًا… بشويش" : distance < 0.4 ? "الإشارة تقوى" : "تشويش… جرّب ترددًا ثانيًا"}
          </Feedback>
          <Tap
            data-testid="glitch-catch"
            disabled={!tuned}
            onClick={() => {
              setCaught(true);
              addClues("first-word", "key");
              haptic(30);
            }}
            className="rounded-[14px] bg-serb-cyan py-3 text-[16px] font-semibold text-hardware disabled:opacity-30"
          >
            التقط الإشارة
          </Tap>
        </>
      )}
      {caught && (
        <>
          <Feedback tone="good">انضاف دليلين لـ «الأدلة» ✦</Feedback>
          <Tap data-testid="glitch-next" onClick={() => advance(2)} className="rounded-[14px] bg-foreground py-3 text-[16px] font-semibold text-hardware">
            تابع الإشارة ←
          </Tap>
        </>
      )}
    </div>
  );
}

/* ───────── Stage 2: decode the hidden message ───────── */
function CipherStage() {
  const [key, setKey] = useState(0);
  const [result, setResult] = useState<{ text: string; ok: boolean } | null>(null);
  const [tries, setTries] = useState(0);
  return (
    <div className="flex flex-1 flex-col gap-5 px-6 pt-2">
      <p className="text-[14px] leading-7 text-foreground/75">انلقطت رسالة مشفّرة. كل حرف فيها تقدّم خطوات بعدد المفتاح. اختر المفتاح وفك الرسالة.</p>
      <div className="flex justify-start">
        <div className="max-w-[85%] rounded-[18px] rounded-tr-[5px] bg-foreground/8 px-3.5 py-2.5">
          <p className="text-[12px] font-semibold text-serb-coral">؟؟؟</p>
          <p dir="ltr" data-testid="glitch-cipher" className="font-mono text-[22px] tracking-[0.2em] text-foreground">{CIPHER_TEXT}</p>
        </div>
      </div>
      <div className="flex items-center justify-center gap-6" dir="ltr">
        <Tap aria-label="أنقص المفتاح" onClick={() => { setKey((k) => (k + 25) % 26); setResult(null); }} className="h-12 w-12 rounded-full bg-foreground/10 text-[24px]">−</Tap>
        <div className="text-center">
          <p className="text-[11px] text-foreground/50" dir="rtl">المفتاح</p>
          <p data-testid="glitch-key" className="font-mono text-[40px] leading-none tabular-nums text-serb-violet">{key}</p>
        </div>
        <Tap aria-label="زد المفتاح" onClick={() => { setKey((k) => (k + 1) % 26); setResult(null); }} className="h-12 w-12 rounded-full bg-foreground/10 text-[24px]">+</Tap>
      </div>
      <Tap
        data-testid="glitch-decode"
        onClick={() => {
          const ok = key === CIPHER_KEY;
          setResult({ text: decode(CIPHER_TEXT, key), ok });
          setTries((t) => t + 1);
          haptic(ok ? 30 : 12);
          if (ok) addClues("decoded");
        }}
        className="rounded-[14px] bg-serb-violet py-3 text-[16px] font-semibold text-foreground"
      >
        فك التشفير
      </Tap>
      {result && (
        <div className="glitch-in rounded-[14px] border border-foreground/10 p-3 text-center">
          <p dir="ltr" data-testid="glitch-decoded" className={`font-mono text-[22px] tracking-[0.15em] ${result.ok ? "text-ios-green" : "text-foreground/40 line-through"}`}>{result.text}</p>
        </div>
      )}
      <Feedback tone={result?.ok ? "good" : result ? "bad" : "info"}>
        {result?.ok
          ? "الرسالة واضحة. انضافت لـ «الأدلة» ✦"
          : result
            ? tries > 1 ? "ما زالت مشوّشة… المفتاح مكتوب في الإشارة الأولى." : "النتيجة كلام ما له معنى. جرّب مفتاحًا ثانيًا."
            : "اختر المفتاح ثم اضغط «فك التشفير»."}
      </Feedback>
      {result?.ok && (
        <Tap data-testid="glitch-next" onClick={() => advance(3)} className="rounded-[14px] bg-foreground py-3 text-[16px] font-semibold text-hardware">
          اربط الأدلة ←
        </Tap>
      )}
    </div>
  );
}

/* ───────── Stage 3: build the phrase, then open the lock ───────── */
function ConnectStage({ cluesHave }: { cluesHave: boolean }) {
  const [words, setWords] = useState<string[]>([]);
  const [phase, setPhase] = useState<"phrase" | "lock" | "open">(cluesHave ? "lock" : "phrase");
  const [message, setMessage] = useState<{ tone: "bad" | "good" | "info"; text: string } | null>(null);
  const [shake, setShake] = useState(false);
  const [code, setCode] = useState("");
  const bad = (text: string) => {
    setMessage({ tone: "bad", text });
    setShake(true);
    haptic(60);
    setTimeout(() => setShake(false), 400);
  };
  if (phase === "phrase")
    return (
      <div className="flex flex-1 flex-col gap-5 px-6 pt-2">
        <p className="text-[14px] leading-7 text-foreground/75">الأجزاء اللي لقيتها تكوّن جملة وحدة. رتّبها في الخانات، وانتبه للكلمات الدخيلة.</p>
        <div dir="ltr" data-testid="glitch-slots" className={`flex justify-center gap-2 ${shake ? "file-code-shake" : ""}`}>
          {[0, 1, 2].map((i) => (
            <Tap key={i} aria-label={words[i] ? `أزل ${words[i]}` : `خانة ${arabicDigits(i + 1)}`} onClick={() => setWords((w) => w.filter((_, j) => j !== i))} className="h-12 min-w-[92px] rounded-[12px] border border-dashed border-serb-cyan/50 px-2 font-mono text-[14px] font-semibold text-serb-cyan">
              {words[i] ?? "____"}
            </Tap>
          ))}
        </div>
        <div dir="ltr" className="flex flex-wrap justify-center gap-2">
          {WORD_TILES.map((tile) => (
            <Tap key={tile} data-testid={`glitch-tile-${tile}`} disabled={words.includes(tile) || words.length >= 3} onClick={() => { setWords((w) => [...w, tile]); setMessage(null); }} className="rounded-[10px] bg-foreground/10 px-3 py-2 font-mono text-[14px] disabled:opacity-25">
              {tile}
            </Tap>
          ))}
        </div>
        <Tap
          data-testid="glitch-check-phrase"
          onClick={() => {
            const verdict = checkPhrase(words);
            if (verdict === "ok") {
              addClues("phrase");
              setMessage(null);
              setPhase("lock");
              haptic(30);
            } else if (verdict === "incomplete") bad("الجملة ناقصة: تحتاج ثلاث كلمات.");
            else if (verdict === "first") bad("البداية غلط. وش كان الجزء الأول في الإشارة؟");
            else if (verdict === "plural") bad("فيه كلمة دخيلة. الرسالة المفكوكة كانت كلمتين بالضبط.");
            else bad("الكلمات صح، بس الترتيب لا.");
          }}
          className="rounded-[14px] bg-serb-cyan py-3 text-[16px] font-semibold text-hardware"
        >
          تحقق من الجملة
        </Tap>
        {message && <Feedback tone={message.tone}>{message.text}</Feedback>}
      </div>
    );
  if (phase === "lock")
    return (
      <div className="flex flex-1 flex-col items-center gap-4 px-6 pt-2">
        <p dir="ltr" className="font-mono text-[18px] tracking-[0.15em] text-serb-cyan">{PHRASE.join(" ")}</p>
        <p className="text-center text-[14px] leading-7 text-foreground/75">ظهر قفل من ٣ أرقام. على شاشته: «كل كلمة في الجملة تحمل رقم».</p>
        <div dir="ltr" data-testid="glitch-code" className={`flex gap-3 ${shake ? "file-code-shake" : ""}`}>
          {[0, 1, 2].map((i) => (
            <span key={i} className="flex h-14 w-11 items-center justify-center rounded-[10px] border border-foreground/20 font-mono text-[26px]">{code[i] ?? ""}</span>
          ))}
        </div>
        <div dir="ltr" className="grid grid-cols-3 gap-2.5">
          {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((d) => (
            <Tap key={d} aria-label={d} onClick={() => { setCode((c) => (c.length < 3 ? c + d : c)); setMessage(null); }} className="h-12 w-16 rounded-[12px] bg-foreground/10 font-mono text-[20px]">{d}</Tap>
          ))}
          <span />
          <Tap aria-label="0" onClick={() => setCode((c) => (c.length < 3 ? `${c}0` : c))} className="h-12 w-16 rounded-[12px] bg-foreground/10 font-mono text-[20px]">0</Tap>
          <Tap aria-label="حذف" onClick={() => setCode((c) => c.slice(0, -1))} className="h-12 w-16 rounded-[12px]"><Delete className="h-5 w-5" /></Tap>
        </div>
        <Tap
          data-testid="glitch-unlock"
          disabled={code.length < 3}
          onClick={() => {
            if (code === LOCK_CODE) {
              addClues("symbol");
              setPhase("open");
              haptic(40);
            } else {
              setCode("");
              bad("القفل رفض. عدّ حروف كل كلمة في الجملة.");
            }
          }}
          className="w-full rounded-[14px] bg-serb-cyan py-3 text-[16px] font-semibold text-hardware disabled:opacity-30"
        >
          افتح القفل
        </Tap>
        {message && <Feedback tone={message.tone}>{message.text}</Feedback>}
      </div>
    );
  return (
    <div className="glitch-in flex flex-1 flex-col items-center gap-5 px-6 pt-4">
      <p className="text-center text-[14px] leading-7 text-foreground/75">انفتح القفل وظهر رمز. احفظه… الخلل الأخير يحتاجه.</p>
      <SymbolGrid cells={SYMBOL} size="h-12 w-12" />
      <p className="text-[13px] text-foreground/55">رمز الاستعادة ✦ (انحفظ في «الأدلة»)</p>
      <Tap data-testid="glitch-next" onClick={() => advance(4)} className="w-full rounded-[14px] bg-foreground py-3 text-[16px] font-semibold text-hardware">
        ادخل للخلل ←
      </Tap>
    </div>
  );
}

/* ───────── Stage 4: restore the signal ───────── */
function FinalStage() {
  const [revealed, setRevealed] = useState(false);
  const [cells, setCells] = useState<number[]>([]);
  const [message, setMessage] = useState<string | null>(null);
  const [burst, setBurst] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setRevealed(true), 1600);
    return () => clearTimeout(t);
  }, []);
  return (
    <div className="flex flex-1 flex-col items-center gap-5 px-6 pt-2">
      <p dir="auto" data-testid="glitch-final-reveal" className="min-h-[84px] text-center text-[16px] leading-8 font-semibold">
        {revealed ? "الخلل ما كان عطل… كان رسالة.\nسرب يدوّر على اللي يكمّل بعد البرومبت." : scramble("الخلل ما كان عطل… كان رسالة.\nسرب يدوّر على اللي يكمّل بعد البرومبت.", 0.7, 7)}
      </p>
      <p className="text-center text-[14px] leading-7 text-foreground/75">آخر خطوة: ارسم رمز الاستعادة على الشبكة لترجّع الإشارة.</p>
      <SymbolGrid cells={cells} size="h-16 w-16" onToggle={(i) => { setCells((c) => (c.includes(i) ? c.filter((x) => x !== i) : [...c, i])); setMessage(null); }} />
      <Tap
        data-testid="glitch-restore"
        onClick={() => {
          const result = checkSymbol(cells);
          if (result.ok) {
            setBurst(true);
            haptic(80);
            setTimeout(() => advance(5), 900);
          } else {
            haptic(40);
            setMessage(result.missing && result.extra ? "الرمز مختلف. افتح «الأدلة» وقارن." : result.missing ? `ناقص ${arabicDigits(result.missing)} من الخلايا.` : `فيه ${arabicDigits(result.extra)} خلايا زيادة.`);
          }
        }}
        className="w-full rounded-[14px] bg-serb-coral py-3 text-[16px] font-semibold text-hardware"
      >
        استعادة الإشارة
      </Tap>
      {message && <Feedback tone="bad">{message}</Feedback>}
      {burst && <div aria-hidden="true" className="glitch-burst pointer-events-none absolute inset-0 z-40" />}
    </div>
  );
}

function Completion({ seconds, hints }: { seconds: number; hints: number }) {
  return (
    <div data-testid="glitch-complete" className="relative flex flex-1 flex-col items-center justify-center gap-6 overflow-hidden px-8 text-center">
      <div aria-hidden="true" className="glitch-halo pointer-events-none absolute inset-0" />
      <p className="glitch-line relative text-[26px] leading-tight font-bold" dir="ltr">You found your way beyond the screen.</p>
      <p className="glitch-line glitch-line-2 relative text-[20px] text-serb-cyan" dir="ltr">Beyond the Prompt. ✦</p>
      <div className="glitch-line glitch-line-3 relative flex gap-6 text-[13px] text-foreground/60">
        <span>الوقت: {arabicDigits(Math.floor(seconds / 60))}:{arabicDigits(String(seconds % 60).padStart(2, "0"))}</span>
        <span>التلميحات: {arabicDigits(hints)}</span>
      </div>
      <Tap data-testid="glitch-restart" onClick={restartGame} className="glitch-line glitch-line-3 relative gap-2 rounded-full border border-foreground/20 px-5 py-2.5 text-[15px]">
        <RotateCcw className="h-4 w-4" /> العب من جديد
      </Tap>
    </div>
  );
}

export function GlitchApp(_: SystemAppProps) {
  const state = glitchGame.use();
  const [clueOpen, setClueOpen] = useState(false);
  const [hintShown, setHintShown] = useState<Record<number, number>>({});
  const stage = state.stage;
  const shownHints = hintShown[stage] ?? 0;
  const seconds = useMemo(() => Math.max(0, Math.round(((state.finishedAt || Date.now()) - state.startedAt) / 1000)), [state.finishedAt, state.startedAt]);

  return (
    <div dir="rtl" data-testid="glitch-app" className="glitch-screen phone-safe-screen relative flex h-full w-full flex-col overflow-hidden text-foreground">
      <div aria-hidden="true" className="glitch-scan pointer-events-none absolute inset-0 z-30" />
      {stage > 0 && stage < 5 && (
        <header className="relative z-10 shrink-0 px-5 pt-2">
          <div className="flex items-center justify-between">
            <p className="text-[12px] tracking-wide text-foreground/50">
              المرحلة {arabicDigits(stage)} من ٤ · <span className="text-foreground/80">{STAGE_NAMES[stage]}</span>
            </p>
            <div className="flex gap-2">
              <Tap aria-label="تلميح" data-testid="glitch-hint" disabled={shownHints >= (HINTS[stage]?.length ?? 0)} onClick={() => { takeHint(); setHintShown((h) => ({ ...h, [stage]: shownHints + 1 })); }} className="h-8 w-8 rounded-full bg-foreground/10 disabled:opacity-30">
                <Lightbulb className="h-4 w-4" />
              </Tap>
              <Tap aria-label="الأدلة" data-testid="glitch-clues" onClick={() => setClueOpen(true)} className="relative h-8 w-8 rounded-full bg-foreground/10">
                <FileSearch className="h-4 w-4" />
                {state.clues.length > 0 && <span className="absolute -top-1 -left-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-serb-cyan px-1 text-[10px] font-bold text-hardware">{arabicDigits(state.clues.length)}</span>}
              </Tap>
            </div>
          </div>
          <div data-testid="glitch-progress" className="mt-2.5 grid grid-cols-4 gap-1.5" aria-label={`التقدم: ${arabicDigits(stage - 1)} من ٤ مكتملة`}>
            {[1, 2, 3, 4].map((s) => (
              <span key={s} className={`h-1 rounded-full transition-colors duration-500 ${s < stage ? "bg-serb-cyan" : s === stage ? "glitch-progress-now bg-serb-cyan/60" : "bg-foreground/12"}`} />
            ))}
          </div>
          {shownHints > 0 && (
            <div className="glitch-in mt-3 space-y-1 rounded-[12px] bg-ios-amber/10 p-2.5 text-[12.5px] leading-6 text-ios-amber">
              {HINTS[stage]?.slice(0, shownHints).map((h) => <p key={h}>💡 {h}</p>)}
            </div>
          )}
        </header>
      )}
      <main key={stage} className="glitch-stage relative z-10 flex min-h-0 flex-1 flex-col overflow-y-auto pt-3 pb-4">
        {stage === 0 && (
          <div className="flex flex-1 flex-col items-center justify-center gap-5 px-8 text-center">
            <p className="text-[12px] tracking-[0.3em] text-foreground/40" dir="ltr">SIGNAL · 0x53 · ??</p>
            <h1 className="text-[34px] leading-tight font-bold" dir="ltr"><Glitchy>Glitch in the Phone</Glitchy></h1>
            <p className="text-[15px] leading-8 text-foreground/75">فيه خلل غريب ظهر داخل الجوال.<br />تتبّع الإشارة، فك الرسائل، واربط الأدلة… وكل جواب له دليل.</p>
            <ul className="space-y-1 text-[13px] leading-6 text-foreground/55">
              <li>٤ مراحل · الأدلة تنحفظ تلقائيًا</li>
              <li>💡 تلميح لو علقت</li>
            </ul>
            <Tap data-testid="glitch-start" onClick={startGame} className="mt-2 rounded-full bg-foreground px-8 py-3 text-[16px] font-semibold text-hardware">
              ابدأ التحقيق
            </Tap>
          </div>
        )}
        {stage === 1 && <SignalStage />}
        {stage === 2 && <CipherStage />}
        {stage === 3 && <ConnectStage cluesHave={state.clues.includes("phrase") && !state.clues.includes("symbol")} />}
        {stage === 4 && <FinalStage />}
        {stage === 5 && <Completion seconds={seconds} hints={state.hints} />}
      </main>
      {clueOpen && (
        <div className="absolute inset-0 z-40 flex flex-col justify-end bg-hardware/60" onClick={() => setClueOpen(false)}>
          <div data-testid="glitch-clue-panel" onClick={(e) => e.stopPropagation()} className="glitch-in rounded-t-[18px] border-t border-foreground/10 bg-ios-surface-elevated px-5 pt-4 pb-[calc(var(--phone-bottom-inset)+12px)]">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-[16px] font-semibold">الأدلة</p>
              <Tap aria-label="إغلاق" onClick={() => setClueOpen(false)} className="h-7 w-7 rounded-full bg-foreground/10"><X className="h-4 w-4" /></Tap>
            </div>
            {state.clues.length === 0 ? (
              <p className="py-4 text-[13px] text-foreground/55">ما لقيت أدلة للحين.</p>
            ) : (
              <ul className="space-y-2.5">
                {state.clues.map((c) => (
                  <li key={c} data-testid={`glitch-clue-${c}`} className="rounded-[12px] bg-foreground/5 px-3 py-2.5 text-[14px]">
                    <span dir="auto">{CLUE_TEXT[c]}</span>
                    {c === "symbol" && <div className="mt-2"><SymbolGrid cells={SYMBOL} size="h-5 w-5" /></div>}
                  </li>
                ))}
              </ul>
            )}
            <Tap onClick={() => { restartGame(); setClueOpen(false); setHintShown({}); }} className="mt-4 w-full gap-2 rounded-[12px] py-2.5 text-[14px] text-serb-coral">
              <RotateCcw className="h-4 w-4" /> ابدأ من جديد
            </Tap>
          </div>
        </div>
      )}
    </div>
  );
}

export type { Stage };
