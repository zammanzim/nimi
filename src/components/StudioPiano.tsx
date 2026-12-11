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
      // ignore audio autoplay block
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
    <div className="w-full space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-[11px] font-mono-code text-slate-500 dark:text-slate-400">
          <Volume2 className="w-3.5 h-3.5 text-teal-400" />
          <span>Coba mainin (klik / A–K):</span>
        </div>

        <div className="flex items-center gap-1.5">
          {CHORD_PRESETS.map((c) => (
            <button
              key={c.name}
              onClick={() => playChord(c)}
              className="px-2 py-1 rounded text-[10px] font-mono-code v2-subtle text-slate-700 dark:text-slate-300 hover:border-teal-400/60 hover:text-teal-500 dark:hover:text-teal-300 transition-colors cursor-pointer"
            >
              {c.name}
            </button>
          ))}
          <span className="px-2 py-1 rounded bg-slate-950 border border-slate-800 text-[10px] font-mono-code text-teal-400 min-w-[52px] text-center">
            {lastLabel}
          </span>
        </div>
      </div>

      {/* Physical Matte Keyboard Bed */}
      <div className="relative h-32 select-none bg-[#070a10] p-2 rounded-xl border border-slate-800">
        <div className="grid grid-cols-8 gap-1.5 h-full">
          {WHITE_KEYS.map((k) => {
            const active = activeNotes.includes(k.note);
            return (
              <button
                key={k.note}
                onMouseDown={() => playSingle(k)}
                className={`h-full rounded-md border flex flex-col items-center justify-end pb-2 transition-all duration-100 cursor-pointer ${
                  active
                    ? 'bg-teal-300 border-teal-200 text-slate-950 translate-y-[2px]'
                    : 'bg-slate-100 hover:bg-white border-slate-300 text-slate-800'
                }`}
              >
                <span className="text-[10px] font-mono-code font-bold">{k.note}</span>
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
              className={`absolute top-2 w-[7.2%] h-[58%] rounded-b-md border border-slate-700 z-10 transition-all duration-100 cursor-pointer ${
                active
                  ? 'bg-teal-500 border-teal-300 translate-y-[2px]'
                  : 'bg-slate-900 hover:bg-slate-800 shadow-md'
              }`}
              title={bk.note}
            />
          );
        })}
      </div>
    </div>
  );
}
