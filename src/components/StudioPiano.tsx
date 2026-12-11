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

export function StudioPiano() {
  const ctxRef = useRef<AudioContext | null>(null);
  const [activeNotes, setActiveNotes] = useState<string[]>([]);
  const [lastLabel, setLastLabel] = useState<string>('Siap dimainkan');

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
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 1.3);

      osc1.connect(gain);
      osc2.connect(harmGain);
      harmGain.connect(gain);
      gain.connect(ctx.destination);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 1.35);
      osc2.stop(now + 1.35);
    } catch {
      // ignore if audio autoplay blocked
    }
  }, []);

  const playSingle = useCallback(
    (item: KeyNote) => {
      triggerTone(item.freq, 0.24);
      setLastLabel(`♪ ${item.note}`);
      setActiveNotes([item.note]);
      setTimeout(() => {
        setActiveNotes((prev) => prev.filter((n) => n !== item.note));
      }, 220);
    },
    [triggerTone]
  );

  const playChord = (preset: (typeof CHORD_PRESETS)[number]) => {
    setLastLabel(`♫ ${preset.name}`);
    setActiveNotes(preset.notes);
    preset.notes.forEach((n, idx) => {
      const found = ALL_NOTES.find((k) => k.note === n);
      if (found) setTimeout(() => triggerTone(found.freq, 0.13), idx * 35);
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
    <div className="gp-card rounded-[28px] p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="font-hand text-base font-bold text-rose-500 dark:text-rose-400 leading-none">
            iseng cobain pencet tutsnya ↓
          </div>
          <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2 mt-1">
            <span>Mini Studio Piano Nizam</span>
            <Volume2 className="w-4 h-4 text-indigo-500" />
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {CHORD_PRESETS.map((c) => (
            <button
              key={c.name}
              onClick={() => playChord(c)}
              className="gp-btn px-3 py-1.5 rounded-xl text-xs font-bold gp-soft text-slate-700 dark:text-slate-200 hover:text-indigo-600 dark:hover:text-indigo-300 cursor-pointer"
            >
              {c.name}
            </button>
          ))}
          <span className="px-3 py-1.5 rounded-xl bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 text-xs font-bold min-w-[92px] text-center">
            {lastLabel}
          </span>
        </div>
      </div>

      {/* Cushioned Soft Keyboard Bed */}
      <div className="relative h-36 sm:h-40 select-none bg-slate-100 dark:bg-slate-900/90 p-2.5 rounded-2xl border border-[var(--border)]">
        <div className="grid grid-cols-8 gap-1.5 h-full">
          {WHITE_KEYS.map((k) => {
            const active = activeNotes.includes(k.note);
            return (
              <button
                key={k.note}
                onMouseDown={() => playSingle(k)}
                className={`h-full rounded-xl border flex flex-col items-center justify-end pb-2.5 transition-all duration-100 cursor-pointer ${
                  active
                    ? 'bg-indigo-100 dark:bg-indigo-500/40 border-indigo-400 text-indigo-900 dark:text-white translate-y-[2px]'
                    : 'bg-white dark:bg-slate-800 hover:bg-indigo-50/40 dark:hover:bg-slate-700 border-slate-200 dark:border-slate-700 border-b-[3px] border-b-slate-300 dark:border-b-slate-950 text-slate-700 dark:text-slate-200'
                }`}
              >
                <span className="text-[11px] font-bold">{k.note}</span>
                <span className="text-[9px] font-mono-code text-slate-400 hidden sm:inline">
                  {k.keyHint}
                </span>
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
              className={`absolute top-2.5 w-[7.2%] h-[56%] rounded-b-xl z-10 transition-all duration-100 cursor-pointer ${
                active
                  ? 'bg-indigo-500 translate-y-[2px]'
                  : 'bg-slate-800 dark:bg-slate-950 hover:bg-slate-700 shadow-md'
              }`}
              title={bk.note}
            />
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
        <span>Bisa pakai klik mouse, sentuh layar HP, atau keyboard huruf A–K.</span>
        <span className="font-mono-code text-[11px]">Web Audio Synth</span>
      </div>
    </div>
  );
}
