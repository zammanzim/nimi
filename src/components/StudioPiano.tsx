import { useCallback, useEffect, useRef, useState } from 'react';
import { Volume2 } from 'lucide-react';

interface KeyNote {
  note: string;
  freq: number;
  keyHint?: string;
}

const WHITE_KEYS: KeyNote[] = [
  { note: 'C4', freq: 261.63, keyHint: 'A' },
  { note: 'D4', freq: 293.66, keyHint: 'S' },
  { note: 'E4', freq: 329.63, keyHint: 'D' },
  { note: 'F4', freq: 349.23, keyHint: 'F' },
  { note: 'G4', freq: 392.0, keyHint: 'G' },
  { note: 'A4', freq: 440.0, keyHint: 'H' },
  { note: 'B4', freq: 493.88, keyHint: 'J' },
  { note: 'C5', freq: 523.25, keyHint: 'K' },
];

const BLACK_KEYS: (KeyNote & { leftPct: number })[] = [
  { note: 'C#4', freq: 277.18, leftPct: 9.2 },
  { note: 'D#4', freq: 311.13, leftPct: 21.7 },
  { note: 'F#4', freq: 369.99, leftPct: 46.7 },
  { note: 'G#4', freq: 415.3, leftPct: 59.2 },
  { note: 'A#4', freq: 466.16, leftPct: 71.7 },
];

const CHORD_PRESETS = [
  { name: 'Cmaj7', notes: ['C4', 'E4', 'G4', 'B4'] },
  { name: 'Am7', notes: ['A4', 'C5', 'E4', 'G4'] },
  { name: 'Fmaj7', notes: ['F4', 'A4', 'C5', 'E4'] },
  { name: 'G6', notes: ['G4', 'B4', 'D4', 'E4'] },
];

const ALL_NOTES = [...WHITE_KEYS, ...BLACK_KEYS];

export function StudioPiano({ compact = false }: { compact?: boolean }) {
  const ctxRef = useRef<AudioContext | null>(null);
  const [activeNotes, setActiveNotes] = useState<string[]>([]);
  const [lastLabel, setLastLabel] = useState<string>('READY');

  const triggerTone = useCallback((freq: number, volume = 0.22) => {
    try {
      if (!ctxRef.current) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        ctxRef.current = new AudioCtx();
      }
      const ctx = ctxRef.current;
      if (ctx.state === 'suspended') ctx.resume();

      const now = ctx.currentTime;
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();
      const harmGain = ctx.createGain();

      osc1.type = 'triangle';
      osc1.frequency.setValueAtTime(freq, now);

      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(freq * 2, now);
      harmGain.gain.setValueAtTime(0.06, now);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(volume, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 1.35);

      osc1.connect(gain);
      osc2.connect(harmGain);
      harmGain.connect(gain);
      gain.connect(ctx.destination);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 1.4);
      osc2.stop(now + 1.4);
    } catch {
      // ignore if audio autoplay blocked
    }
  }, []);

  const playSingle = useCallback(
    (item: KeyNote) => {
      triggerTone(item.freq, 0.24);
      setLastLabel(item.note);
      setActiveNotes([item.note]);
      setTimeout(() => {
        setActiveNotes((prev) => prev.filter((n) => n !== item.note));
      }, 220);
    },
    [triggerTone]
  );

  const playChord = (preset: (typeof CHORD_PRESETS)[number]) => {
    setLastLabel(preset.name);
    setActiveNotes(preset.notes);
    preset.notes.forEach((n, idx) => {
      const found = ALL_NOTES.find((k) => k.note === n);
      if (found) {
        setTimeout(() => triggerTone(found.freq, 0.13), idx * 35);
      }
    });
    setTimeout(() => setActiveNotes([]), 450);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        document.activeElement?.tagName === 'INPUT' ||
        document.activeElement?.tagName === 'TEXTAREA'
      ) {
        return;
      }
      const match = WHITE_KEYS.find((k) => k.keyHint?.toLowerCase() === e.key.toLowerCase());
      if (match && !e.repeat) playSingle(match);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [playSingle]);

  return (
    <div className="bento-card rounded-2xl p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-amber-500" />
            <span className="text-[11px] font-mono-code uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
              NIMI-01 // STUDIO SYNTH
            </span>
          </div>
          <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
            <span>Piano Sandbox</span>
            <Volume2 className="w-4 h-4 text-zinc-400" />
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 bento-subtle rounded-xl p-1">
            {CHORD_PRESETS.map((c) => (
              <button
                key={c.name}
                onClick={() => playChord(c)}
                className="px-2.5 py-1 rounded-lg text-[11px] font-mono-code text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-800 hover:text-amber-600 dark:hover:text-amber-300 active:scale-95 transition-all cursor-pointer"
              >
                {c.name}
              </button>
            ))}
          </div>

          <div className="px-3 py-1.5 rounded-xl bg-zinc-900 text-amber-400 border border-zinc-800 font-mono-code text-xs min-w-[66px] text-center">
            {lastLabel}
          </div>
        </div>
      </div>

      {/* Physical Keyboard Bed */}
      <div
        className={`relative ${
          compact ? 'h-28' : 'h-36 sm:h-40'
        } select-none bg-zinc-950 p-2 rounded-xl border border-zinc-800`}
      >
        <div className="grid grid-cols-8 gap-1.5 h-full">
          {WHITE_KEYS.map((k) => {
            const active = activeNotes.includes(k.note);
            return (
              <button
                key={k.note}
                onMouseDown={() => playSingle(k)}
                className={`h-full rounded-lg border flex flex-col items-center justify-end pb-2 transition-all duration-100 cursor-pointer ${
                  active
                    ? 'bg-amber-200 border-amber-300 text-zinc-950 translate-y-[2px]'
                    : 'bg-zinc-100 hover:bg-white border-zinc-300 text-zinc-800'
                }`}
              >
                <span className="text-[10px] font-mono-code font-semibold">{k.note}</span>
                {!compact && (
                  <span className="text-[9px] font-mono-code text-zinc-500 hidden sm:inline">
                    [{k.keyHint}]
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {BLACK_KEYS.map((bk) => {
          const active = activeNotes.includes(bk.note);
          return (
            <button
              key={bk.note}
              onMouseDown={(e) => {
                e.stopPropagation();
                playSingle(bk);
              }}
              style={{ left: `${bk.leftPct}%` }}
              className={`absolute top-2 w-[7.2%] h-[58%] rounded-b-lg border border-zinc-700 z-10 transition-all duration-100 cursor-pointer ${
                active
                  ? 'bg-amber-500 border-amber-400 translate-y-[2px]'
                  : 'bg-zinc-900 hover:bg-zinc-800 shadow-md'
              }`}
              title={bk.note}
            />
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono-code text-zinc-500">
        <span>Klik tuts, pencet chord di atas, atau tekan tombol keyboard A–K.</span>
        <span>Web Audio API</span>
      </div>
    </div>
  );
}
