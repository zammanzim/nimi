import { useRef, useState } from 'react';
import { Terminal as TerminalIcon } from 'lucide-react';

interface Entry {
  id: number;
  cmd?: string;
  out: string;
}

const CHIPS = ['whoami', 'hardware', 'music', 'easteregg', 'tools', 'clear'];

export function MiniConsole() {
  const [input, setInput] = useState('');
  const [entries, setEntries] = useState<Entry[]>([
    {
      id: 1,
      out: 'nizam-shell v3 ready. Klik chip di atas atau ketik "help".',
    },
  ]);
  const scrollRef = useRef<HTMLDivElement>(null);

  const exec = (raw: string) => {
    const cmd = raw.trim();
    if (!cmd) return;
    const key = cmd.toLowerCase();

    if (key === 'clear' || key === 'cls') {
      setEntries([]);
      return;
    }

    let out = '';
    switch (key) {
      case 'help':
        out = 'Perintah: whoami | hardware | music | easteregg | tools | contact | clear';
        break;
      case 'whoami':
        out =
          'Nizam Fhamer Arafli (@zammanzim) — XI RPL SMK Taruna Harapan 1 Cipatat. Web & Edge dev, hardware tinkerer, self-taught pianist.';
        break;
      case 'hardware':
        out =
          'Lab notes: bongkar laptop & repaste thermal, flashing HP mode EDL, nyolder modul audio/PSU, dan otomasi kamar berbasis ESP32 C++.';
        break;
      case 'music':
        out =
          'Berawal dari nekat beli piano 1 jutaan, latihan rutin tiap hari sampai dua tangan sinkron.';
        break;
      case 'easteregg':
        out =
          'Commit asli di repo lokal: "asliasliasliasli" (terasmbun), "nilaifiz" (exam), "ctxmenu" & "swipe" (osistarpanone).';
        break;
      case 'tools':
        out = 'Membuka https://tools.nimi.my.id di tab baru...';
        window.open('https://tools.nimi.my.id', '_blank');
        break;
      case 'contact':
        out = 'WA: +62 838-5108-8843 | Email: nizzcuy@gmail.com | IG & GitHub: @zammanzim';
        break;
      default:
        out = `Perintah "${cmd}" tidak ditemukan. Coba ketik "help".`;
    }

    setEntries((prev) => [...prev, { id: Date.now(), cmd, out }]);
    setTimeout(() => {
      if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }, 20);
  };

  return (
    <div className="bento-card rounded-2xl overflow-hidden flex flex-col justify-between">
      <div className="px-4 py-3 border-b border-zinc-200 dark:border-white/[0.07] bento-subtle flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-mono-code text-zinc-600 dark:text-zinc-400">
          <TerminalIcon className="w-3.5 h-3.5 text-amber-500" />
          <span>nizam@cipatat:~</span>
        </div>

        <div className="flex flex-wrap gap-1">
          {CHIPS.map((c) => (
            <button
              key={c}
              onClick={() => exec(c)}
              className="px-2 py-0.5 rounded-md bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-white/[0.08] text-[11px] font-mono-code text-zinc-700 dark:text-zinc-300 hover:border-amber-500/50 hover:text-amber-600 dark:hover:text-amber-300 transition-colors cursor-pointer"
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <div
        ref={scrollRef}
        className="p-4 h-44 overflow-y-auto font-mono-code text-xs space-y-2.5 bg-zinc-950 text-zinc-300"
      >
        {entries.map((e) => (
          <div key={e.id} className="space-y-0.5">
            {e.cmd && (
              <div className="text-zinc-100">
                <span className="text-amber-400">$</span> {e.cmd}
              </div>
            )}
            <div className="text-zinc-400 leading-relaxed">{e.out}</div>
          </div>
        ))}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          exec(input);
          setInput('');
        }}
        className="px-4 py-2.5 border-t border-zinc-800 bg-zinc-950 flex items-center gap-2 font-mono-code text-xs"
      >
        <span className="text-amber-400">$</span>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="ketik perintah (misal: easteregg)..."
          className="w-full bg-transparent text-zinc-100 placeholder:text-zinc-600 focus:outline-none"
        />
      </form>
    </div>
  );
}
