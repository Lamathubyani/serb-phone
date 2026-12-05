import { useEffect, useState } from "react";
import { Pause, Play, SkipBack, SkipForward } from "lucide-react";
import sarabCube from "@/assets/sarab-cube.png.asset.json";

interface MusicAppProps {
  isPlaying: boolean;
  onTogglePlay: (trackTitle?: string) => void;
}

const TRACKS = [
  { id: "t1", title: "سهرة تجهيز دفعة 8", artist: "قائمة تركيز سعود · Lo-Fi", duration: "3:42" },
  { id: "t2", title: "ليل الرياض — AI Lab", artist: "Ambient Synth Mix", duration: "4:15" },
  { id: "t3", title: "طريق أكاديمية طويق", artist: "Calm Instrumental", duration: "2:58" },
  { id: "t4", title: "هدوء بعد الاجتماع", artist: "Late Night Piano", duration: "3:26" },
];

export function MusicApp({ isPlaying, onTogglePlay }: MusicAppProps) {
  const [trackIndex, setTrackIndex] = useState(0);
  const [progress, setProgress] = useState(34);

  const track = TRACKS[trackIndex] ?? TRACKS[0]!;

  useEffect(() => {
    if (!isPlaying) return;
    const id = setInterval(() => {
      setProgress((p) => (p >= 100 ? 0 : p + 1));
    }, 500);
    return () => clearInterval(id);
  }, [isPlaying]);

  const switchTrack = (nextIdx: number) => {
    const wrapped = (nextIdx + TRACKS.length) % TRACKS.length;
    setTrackIndex(wrapped);
    setProgress(0);
    if (isPlaying) {
      onTogglePlay(TRACKS[wrapped]?.title);
    }
  };

  return (
    <div className="flex h-full w-full flex-col bg-gradient-to-b from-[#2A1021] via-[#17111B] to-[#0B0B0E] pt-12 pb-6 text-white">
      <div className="px-5 pt-2">
        <p className="text-[11px] font-semibold text-sarab-coral">يُستمع إليه الآن · Apple Music</p>
      </div>

      {/* Album Artwork */}
      <div className="mx-auto mt-4 flex h-44 w-44 items-center justify-center rounded-3xl bg-gradient-to-br from-sarab-violet/50 via-[#1E1930] to-sarab-coral/40 p-6 shadow-[0_20px_50px_rgba(0,0,0,0.65)] ring-1 ring-white/15">
        <img
          src={sarabCube.url}
          alt="غلاف قائمة تشغيل سرب"
          className={`h-28 w-28 object-contain transition-transform duration-500 ${
            isPlaying ? "scale-105" : "scale-95 opacity-85"
          }`}
        />
      </div>

      {/* Track Title & Scrubber */}
      <div className="mt-5 px-6">
        <h2 className="text-[18px] font-bold">{track.title}</h2>
        <p className="text-[12.5px] text-white/60">{track.artist}</p>

        <div className="mt-4">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/15">
            <div
              className="h-full rounded-full bg-white transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="font-display mt-1 flex justify-between text-[10.5px] text-white/45 tabular-nums">
            <span>1:12</span>
            <span>{track.duration}</span>
          </div>
        </div>

        {/* Controls */}
        <div className="mt-3 flex items-center justify-center gap-8">
          <button
            type="button"
            onClick={() => switchTrack(trackIndex - 1)}
            aria-label="المقطع السابق"
            className="text-white/85 hover:text-white"
          >
            <SkipForward className="h-6 w-6 fill-current" />
          </button>
          <button
            type="button"
            onClick={() => onTogglePlay(track.title)}
            aria-label={isPlaying ? "إيقاف مؤقت" : "تشغيل"}
            className="flex h-14 w-14 items-center justify-center rounded-full bg-white text-black shadow-lg transition active:scale-95"
          >
            {isPlaying ? (
              <Pause className="h-6 w-6 fill-current" />
            ) : (
              <Play className="h-6 w-6 fill-current" />
            )}
          </button>
          <button
            type="button"
            onClick={() => switchTrack(trackIndex + 1)}
            aria-label="المقطع التالي"
            className="text-white/85 hover:text-white"
          >
            <SkipBack className="h-6 w-6 fill-current" />
          </button>
        </div>
      </div>

      {/* Up Next List */}
      <div className="no-scrollbar mt-5 flex-1 space-y-1.5 overflow-y-auto px-4">
        <p className="px-2 text-[11px] font-semibold text-white/45">التالي في القائمة</p>
        {TRACKS.map((t, idx) => (
          <button
            key={t.id}
            type="button"
            onClick={() => {
              setTrackIndex(idx);
              setProgress(0);
              if (!isPlaying) onTogglePlay(t.title);
            }}
            className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-right transition ${
              idx === trackIndex ? "bg-white/12 text-white" : "text-white/65 hover:bg-white/6"
            }`}
          >
            <div className="min-w-0">
              <p className="truncate text-[12.5px] font-semibold">{t.title}</p>
              <p className="truncate text-[10.5px] text-white/50">{t.artist}</p>
            </div>
            <span className="font-display text-[11px] text-white/45 tabular-nums">{t.duration}</span>
          </button>
        ))}
      </div>
    </div>
  );
}