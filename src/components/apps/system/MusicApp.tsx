import { useState } from "react";
import { ChevronDown, Library, ListMusic, Pause, Play, Radio, Search as SearchIcon, SkipBack, SkipForward, Volume1, Volume2 } from "lucide-react";
import { PLAYLISTS, type Playlist, type Track } from "@/data/phoneContent";
import { arabicDigits } from "@/lib/messageTime";
import { createPhoneStore } from "@/lib/phoneStore";
import { AppScreen, LargeTitle, NavBar, SearchField, TONE_BG, TabBar, Tap, pad2, type SystemAppProps } from "./kit";

type Tab = "library" | "playlists" | "radio" | "search";
const TABS = [
  { id: "library", label: "المكتبة", icon: Library },
  { id: "playlists", label: "القوائم", icon: ListMusic },
  { id: "radio", label: "الراديو", icon: Radio },
  { id: "search", label: "بحث", icon: SearchIcon },
] as const;

/* ── Tiny ambient synth: each track loops its chord progression with soft sine pads. ── */
let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let loop: ReturnType<typeof setInterval> | undefined;
let clock: ReturnType<typeof setInterval> | undefined;
function audio() {
  if (typeof window === "undefined") return null;
  const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!ctx) {
    ctx = new Ctx();
    master = ctx.createGain();
    master.connect(ctx.destination);
  }
  return ctx;
}
function stopSynth() {
  clearInterval(loop);
  clearInterval(clock);
  loop = undefined;
  clock = undefined;
}
function startSynth(track: Track, volume: number) {
  const c = audio();
  if (!c || !master) return;
  void c.resume();
  master.gain.value = volume * 0.18;
  stopSynth();
  const bar = (60 / track.bpm) * 4;
  let step = 0;
  const playBar = () => {
    if (!master) return;
    const chord = track.chords[step % track.chords.length] ?? [];
    step += 1;
    const t = c.currentTime + 0.02;
    chord.forEach((freq, i) => {
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = i === 0 ? "triangle" : "sine";
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.5 / chord.length, t + 0.4);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + bar);
      osc.connect(gain).connect(master as GainNode);
      osc.start(t);
      osc.stop(t + bar + 0.05);
    });
  };
  playBar();
  loop = setInterval(playBar, bar * 1000);
  // Playback position advances with the audio, even while the app is closed.
  clock = setInterval(() => {
    const s = player.get();
    if (s.position + 1 >= track.seconds) skip(1);
    else player.set({ position: s.position + 1 });
  }, 1000);
}

interface PlayerState {
  playlistId: string;
  trackId: string | null;
  playing: boolean;
  position: number;
  volume: number;
}
export const player = createPhoneStore<PlayerState>({ playlistId: PLAYLISTS[0]!.id, trackId: null, playing: false, position: 0, volume: 0.7 });
/** The phone's media volume (0–1), shared by the Music slider and the side volume buttons. */
export function setMediaVolume(value: number) {
  const volume = Math.round(Math.min(1, Math.max(0, value)) * 16) / 16;
  player.set({ volume });
  if (master) master.gain.value = volume * 0.18;
  return volume;
}
const findTrack = (id: string | null) => PLAYLISTS.flatMap((p) => p.tracks).find((t) => t.id === id) ?? null;
const listOf = (id: string) => PLAYLISTS.find((p) => p.id === id) ?? PLAYLISTS[0]!;
function play(playlistId: string, trackId: string) {
  player.set({ playlistId, trackId, playing: true, position: 0 });
  const t = findTrack(trackId);
  if (t) startSynth(t, player.get().volume);
}
function toggle() {
  const s = player.get();
  const t = findTrack(s.trackId);
  if (!t) {
    const first = listOf(s.playlistId).tracks[0];
    if (first) play(s.playlistId, first.id);
    return;
  }
  if (s.playing) stopSynth();
  else startSynth(t, s.volume);
  player.set({ playing: !s.playing });
}
function skip(dir: 1 | -1) {
  const s = player.get();
  const list = listOf(s.playlistId).tracks;
  const i = list.findIndex((t) => t.id === s.trackId);
  const next = list[(i + dir + list.length) % list.length];
  if (next) play(s.playlistId, next.id);
}
const fmt = (sec: number) => arabicDigits(`${Math.floor(sec / 60)}:${pad2(Math.floor(sec % 60))}`);

export function MusicApp(_: SystemAppProps) {
  const state = player.use();
  const [tab, setTab] = useState<Tab>("playlists");
  const [openList, setOpenList] = useState<Playlist | null>(null);
  const [full, setFull] = useState(false);
  const [query, setQuery] = useState("");
  const track = findTrack(state.trackId);

  const trackRow = (list: Playlist, t: Track, i: number) => (
    <Tap key={t.id} data-testid={`track-${t.id}`} onClick={() => play(list.id, t.id)} className="flex w-full items-center gap-3 border-b border-border px-4 py-2.5 text-right">
      <span className={`w-5 text-center text-[13px] ${state.trackId === t.id ? "text-serb-coral" : "text-muted-foreground"}`}>{state.trackId === t.id && state.playing ? "♪" : arabicDigits(i + 1)}</span>
      <span className="min-w-0 flex-1">
        <span className={`block truncate text-[15px] ${state.trackId === t.id ? "text-serb-coral" : ""}`}>{t.title}</span>
        <span className="block truncate text-[12px] text-muted-foreground">{t.artist}</span>
      </span>
      <span className="text-[12px] text-muted-foreground">{fmt(t.seconds)}</span>
    </Tap>
  );
  const cover = (p: Playlist, size: string) => (
    <span className={`flex shrink-0 items-center justify-center rounded-[10px] bg-gradient-to-br from-hardware ${TONE_BG[p.tone]} ${size}`}>
      <ListMusic className="h-1/3 w-1/3 opacity-80" />
    </span>
  );

  let content: React.ReactNode;
  if (openList)
    content = (
      <div className="rtl-push-view flex min-h-0 flex-1 flex-col">
        <NavBar back="القوائم" onBack={() => setOpenList(null)} tone="text-serb-coral" />
        <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto">
          <div className="flex flex-col items-center px-6 pb-4">
            {cover(openList, "h-48 w-48")}
            <p className="mt-3 text-[20px] font-bold">{openList.title}</p>
            <p className="text-[13px] text-muted-foreground">{openList.subtitle}</p>
            <Tap onClick={() => openList.tracks[0] && play(openList.id, openList.tracks[0].id)} className="mt-3 gap-2 rounded-[10px] bg-foreground/10 px-8 py-2.5 text-[15px] font-semibold text-serb-coral">
              <Play className="h-4 w-4 fill-current" /> تشغيل
            </Tap>
          </div>
          {openList.tracks.map((t, i) => trackRow(openList, t, i))}
        </div>
      </div>
    );
  else
    content = (
      <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto">
        {tab === "playlists" || tab === "library" ? (
          <>
            <LargeTitle>{tab === "library" ? "المكتبة" : "القوائم"}</LargeTitle>
            {tab === "library" && <p className="px-4 pb-2 text-[13px] text-muted-foreground">أُضيفت مؤخرًا</p>}
            <div className="grid grid-cols-2 gap-4 px-4">
              {PLAYLISTS.map((p) => (
                <Tap key={p.id} data-testid={`playlist-${p.id}`} onClick={() => setOpenList(p)} className="flex flex-col items-start gap-1 text-right">
                  {cover(p, "aspect-square w-full")}
                  <span className="mt-1 text-[14px]">{p.title}</span>
                  <span className="text-[12px] text-muted-foreground">{p.subtitle}</span>
                </Tap>
              ))}
            </div>
          </>
        ) : tab === "radio" ? (
          <>
            <LargeTitle>الراديو</LargeTitle>
            <Tap onClick={() => { const p = PLAYLISTS[1]!; play(p.id, p.tracks[0]!.id); }} className="mx-4 flex h-44 w-[calc(100%-2rem)] flex-col items-start justify-end rounded-[16px] bg-gradient-to-br from-serb-cyan to-serb-violet p-4 text-right">
              <span className="text-[12px] opacity-80">بث مباشر · محلي</span>
              <span className="text-[22px] font-bold">Beyond the Prompt FM</span>
              <span className="text-[13px] opacity-85">موسيقى تركيز لسيشنات سرب</span>
            </Tap>
          </>
        ) : (
          <>
            <LargeTitle>بحث</LargeTitle>
            <div className="px-4 pb-2"><SearchField value={query} onChange={setQuery} placeholder="أغاني، حلقات، قوائم" /></div>
            {PLAYLISTS.flatMap((p) => p.tracks.filter((t) => !query.trim() || `${t.title} ${t.artist}`.includes(query.trim())).map((t, i) => trackRow(p, t, i)))}
          </>
        )}
      </div>
    );

  return (
    <AppScreen testId="music-app">
      {content}
      {track && (
        <div className="mx-2 mb-1 flex shrink-0 items-center gap-3 rounded-[12px] bg-ios-surface-elevated px-3 py-2">
          <Tap data-testid="mini-player" aria-label="عرض قيد التشغيل" onClick={() => setFull(true)} className="flex min-w-0 flex-1 items-center gap-3 text-right">
            {cover(listOf(state.playlistId), "h-9 w-9")}
            <span className="min-w-0 flex-1 truncate text-[14px]">{track.title}</span>
          </Tap>
          <Tap aria-label={state.playing ? "إيقاف مؤقت" : "تشغيل"} onClick={toggle}>
            {state.playing ? <Pause className="h-6 w-6 fill-current" /> : <Play className="h-6 w-6 fill-current" />}
          </Tap>
          <Tap aria-label="التالي" onClick={() => skip(1)}><SkipForward className="h-6 w-6 fill-current" /></Tap>
        </div>
      )}
      {!openList && <TabBar tabs={TABS} value={tab} onChange={setTab} active="text-serb-coral" />}
      {full && track && (
        <div data-testid="now-playing" className="animate-in slide-in-from-bottom-10 phone-safe-screen absolute inset-0 z-30 flex flex-col bg-gradient-to-b from-serb-violet/60 to-hardware px-8">
          <Tap aria-label="إغلاق" onClick={() => setFull(false)} className="mx-auto mt-2"><ChevronDown className="h-7 w-7" /></Tap>
          {cover(listOf(state.playlistId), `mt-8 aspect-square w-full rounded-[14px] shadow-2xl transition-transform ${state.playing ? "scale-100" : "scale-90"}`)}
          <p className="mt-8 text-[22px] font-bold">{track.title}</p>
          <p className="text-[16px] text-muted-foreground">{track.artist}</p>
          <input dir="ltr" type="range" aria-label="الموضع" min={0} max={track.seconds} value={state.position} onChange={(e) => player.set({ position: Number(e.target.value) })} className="mt-6 w-full accent-icon-paper" />
          <div className="flex justify-between text-[11px] text-muted-foreground" dir="ltr">
            <span>{fmt(state.position)}</span>
            <span>-{fmt(track.seconds - state.position)}</span>
          </div>
          <div className="mt-6 flex items-center justify-center gap-10" dir="ltr">
            <Tap aria-label="السابق" onClick={() => skip(-1)}><SkipBack className="h-9 w-9 fill-current" /></Tap>
            <Tap aria-label={state.playing ? "إيقاف مؤقت" : "تشغيل"} data-testid="player-toggle" onClick={toggle}>
              {state.playing ? <Pause className="h-12 w-12 fill-current" /> : <Play className="h-12 w-12 fill-current" />}
            </Tap>
            <Tap aria-label="التالي" onClick={() => skip(1)}><SkipForward className="h-9 w-9 fill-current" /></Tap>
          </div>
          <div className="mt-8 flex items-center gap-3" dir="ltr">
            <Volume1 className="h-4 w-4" />
            <input
              type="range"
              aria-label="الصوت"
              min={0}
              max={1}
              step={0.05}
              value={state.volume}
              onChange={(e) => {
                const volume = Number(e.target.value);
                player.set({ volume });
                if (master) master.gain.value = volume * 0.18;
              }}
              className="flex-1 accent-icon-paper"
            />
            <Volume2 className="h-4 w-4" />
          </div>
          <p className="mt-auto pb-4 text-center text-[10px] text-muted-foreground">الصوت مولّد محليًا على جهازك</p>
        </div>
      )}
    </AppScreen>
  );
}
