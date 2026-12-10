import { ArrowRight, ArrowUpRight, BookOpen, MapPin, Sparkles, Wrench } from 'lucide-react';
import type { HubRoute } from '../hooks/useHubRouter';
import { EDITORIAL_PROJECTS, LAB_NOTES, NOW_ITEMS } from '../data/portfolio';
import type { EditorialProject, LabNote } from '../data/portfolio';
import { StudioPiano } from '../components/StudioPiano';
import { GitHubPulse } from '../components/GitHubPulse';

interface HomeViewProps {
  navigate: (to: HubRoute) => void;
  onSelectProject: (p: EditorialProject) => void;
  onSelectNote: (n: LabNote) => void;
}

function getWibGreeting() {
  const hourStr = new Date().toLocaleTimeString('en-GB', {
    hour: '2-digit',
    hour12: false,
    timeZone: 'Asia/Jakarta',
  });
  const h = parseInt(hourStr, 10);
  if (h < 11) return 'Selamat pagi';
  if (h < 15) return 'Selamat siang';
  if (h < 18) return 'Selamat sore';
  return 'Selamat malam';
}

export function HomeView({ navigate, onSelectProject, onSelectNote }: HomeViewProps) {
  const greeting = getWibGreeting();

  return (
    <div className="space-y-6">
      {/* =====================================================================
          1. HERO EDITORIAL BANNER + SCRAPBOOK PHOTO BENTO (Braydon Coyer vibe)
         ===================================================================== */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        {/* Main Editorial Intro Card */}
        <div className="xl:col-span-7 bento-card rounded-3xl p-6 sm:p-7 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono-code">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-700 dark:text-emerald-300">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                {greeting}
              </span>
              <span className="text-zinc-500 inline-flex items-center gap-1">
                <MapPin className="w-3 h-3" /> Bandung Barat • XI RPL
              </span>
            </div>

            <h1 className="font-editorial text-4xl sm:text-5xl leading-[1.06] tracking-tight text-zinc-900 dark:text-zinc-100">
              Gw Nizam — merakit <span className="italic text-amber-600 dark:text-amber-300">web cepat</span>, oprek hardware, dan main piano.
            </h1>

            <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
              Selamat datang di ruang pribadi gw. Tempat nyimpen karya web berbasis Cloudflare Edge &amp; React, catatan bongkar pasang elektronika, eksperimen kecil, sampai koleksi tools buatan sendiri.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <button
              onClick={() => navigate('/projects')}
              className="rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 px-4 py-2.5 text-xs sm:text-sm font-semibold hover:opacity-90 transition-opacity cursor-pointer"
            >
              Eksplor Karya
            </button>
            <a
              href="https://tools.nimi.my.id"
              className="rounded-xl border border-amber-500/40 bg-amber-500/10 text-amber-800 dark:text-amber-200 px-4 py-2.5 text-xs sm:text-sm font-medium hover:bg-amber-500/20 transition-colors inline-flex items-center gap-1.5"
            >
              <Wrench className="w-3.5 h-3.5" />
              <span>tools.nimi.my.id</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
            <button
              onClick={() => navigate('/contact')}
              className="rounded-xl bento-subtle px-4 py-2.5 text-xs sm:text-sm font-medium text-zinc-700 dark:text-zinc-300 hover:border-[var(--border-strong)] transition-colors cursor-pointer"
            >
              Kontak
            </button>
          </div>
        </div>

        {/* Right: Warm Visual Scrapbook Bento (Braydon Coyer signature!) */}
        <div className="xl:col-span-5 bento-card rounded-3xl p-5 flex flex-col justify-between gap-4 overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono-code uppercase tracking-wider text-zinc-500">
              Life &amp; Workbench
            </span>
            <button
              onClick={() => navigate('/lab')}
              className="text-xs font-medium text-amber-600 dark:text-amber-300 hover:underline cursor-pointer"
            >
              Galeri →
            </button>
          </div>

          {/* 3 Tilted Layered Editorial Frames */}
          <div className="grid grid-cols-3 gap-2.5 py-2 items-center">
            {[
              { src: '/img/random4.jpg', label: 'Code', rot: '-rotate-3' },
              { src: '/img/music.jpeg', label: 'Piano', rot: 'rotate-2 -translate-y-1.5' },
              { src: '/img/tech1.jpg', label: 'Solder', rot: '-rotate-2' },
            ].map((item) => (
              <button
                key={item.src}
                onClick={() => navigate('/lab')}
                className={`group relative aspect-[3/4] rounded-2xl overflow-hidden border-2 border-white dark:border-zinc-800 shadow-md ${item.rot} hover:rotate-0 hover:scale-105 transition-all duration-300 cursor-pointer`}
              >
                <img
                  src={item.src}
                  alt={item.label}
                  className="w-full h-full object-cover grayscale-[20%] group-hover:grayscale-0 transition-all"
                />
                <span className="absolute bottom-1.5 left-1.5 px-2 py-0.5 rounded-md bg-black/70 text-[10px] font-mono-code text-white">
                  {item.label}
                </span>
              </button>
            ))}
          </div>

          <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[var(--border)] text-center">
            <div>
              <div className="text-base font-bold font-mono-code">30+</div>
              <div className="text-[10px] text-zinc-500">Web Kelas</div>
            </div>
            <div>
              <div className="text-base font-bold font-mono-code text-amber-600 dark:text-amber-400">
                v3.0
              </div>
              <div className="text-[10px] text-zinc-500">E-Learniz</div>
            </div>
            <div>
              <div className="text-base font-bold font-mono-code">6+</div>
              <div className="text-[10px] text-zinc-500">Web Tools</div>
            </div>
          </div>
        </div>
      </div>

      {/* =====================================================================
          2. BENTO ROW 2: NOW STATUS + NIMI TOOLS SHOWCASE + FEATURED WORKS
         ===================================================================== */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
        {/* NOW Card (5 cols) */}
        <div className="md:col-span-5 bento-card rounded-2xl p-5 flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono-code uppercase tracking-wider text-zinc-500 inline-flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              Sedang Dikerjakan
            </span>
            <span className="text-[11px] font-mono-code text-amber-600 dark:text-amber-400">NOW</span>
          </div>

          <div className="space-y-2.5">
            {NOW_ITEMS.map((item) => (
              <div
                key={item.label}
                className="flex items-baseline justify-between gap-3 text-xs border-b border-[var(--border)] pb-2 last:border-b-0 last:pb-0"
              >
                <span className="font-mono-code text-zinc-500 shrink-0">{item.label}</span>
                <span className="text-zinc-800 dark:text-zinc-200 text-right">{item.value}</span>
              </div>
            ))}
          </div>

          <button
            onClick={() => navigate('/about')}
            className="text-xs font-medium text-zinc-600 dark:text-zinc-400 hover:text-amber-600 dark:hover:text-amber-300 inline-flex items-center gap-1 cursor-pointer"
          >
            <span>Lihat perjalanan &amp; gear setup</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Featured Works Quick Bento (7 cols) */}
        <div className="md:col-span-7 bento-card rounded-2xl p-5 flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono-code uppercase tracking-wider text-zinc-500">
              Karya Unggulan
            </span>
            <button
              onClick={() => navigate('/projects')}
              className="text-xs font-medium text-amber-600 dark:text-amber-300 hover:underline inline-flex items-center gap-1 cursor-pointer"
            >
              <span>Semua ({EDITORIAL_PROJECTS.length})</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {EDITORIAL_PROJECTS.slice(0, 4).map((proj) => (
              <button
                key={proj.id}
                onClick={() => onSelectProject(proj)}
                className="text-left bento-subtle rounded-xl p-3.5 hover:border-amber-500/40 transition-colors space-y-1.5 group cursor-pointer"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs sm:text-sm font-semibold text-zinc-900 dark:text-zinc-100 group-hover:text-amber-600 dark:group-hover:text-amber-300 transition-colors truncate">
                    {proj.name}
                  </span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                </div>
                <p className="text-[11px] text-zinc-600 dark:text-zinc-400 line-clamp-2 leading-relaxed">
                  {proj.summary}
                </p>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* =====================================================================
          3. BENTO ROW 3: INTERACTIVE PIANO SANDBOX (Compact on Home)
         ===================================================================== */}
      <StudioPiano compact />

      {/* =====================================================================
          4. BENTO ROW 4: LATEST NOTES + LIVE GITHUB PULSE
         ===================================================================== */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        <div className="xl:col-span-6 bento-card rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono-code uppercase tracking-wider text-zinc-500 inline-flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5 text-amber-500" />
              Catatan Terbaru
            </span>
            <button
              onClick={() => navigate('/notes')}
              className="text-xs font-medium text-amber-600 dark:text-amber-300 hover:underline cursor-pointer"
            >
              Semua catatan →
            </button>
          </div>

          <div className="divide-y divide-[var(--border)]">
            {LAB_NOTES.map((note) => (
              <button
                key={note.id}
                onClick={() => onSelectNote(note)}
                className="w-full text-left py-3 first:pt-0 last:pb-0 group cursor-pointer"
              >
                <div className="flex items-center justify-between text-[10px] font-mono-code text-zinc-500 mb-0.5">
                  <span className="text-amber-600 dark:text-amber-400">{note.tag}</span>
                  <span>{note.date}</span>
                </div>
                <div className="text-xs sm:text-sm font-medium text-zinc-900 dark:text-zinc-100 group-hover:text-amber-600 dark:group-hover:text-amber-300 transition-colors">
                  {note.title}
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="xl:col-span-6">
          <GitHubPulse limit={3} />
        </div>
      </div>
    </div>
  );
}
