import { useState } from 'react';
import {
  Activity,
  ArrowUpRight,
  BookOpen,
  Cpu,
  GitBranch,
  Layers,
  Send,
  Users,
  Wrench,
} from 'lucide-react';
import {
  CURATED_PHOTOS,
  EDITORIAL_PROJECTS,
  GEAR_GROUPS,
  JOURNEY_TIMELINE,
  LAB_NOTES,
} from '../data/portfolio';
import type { EditorialProject, LabNote } from '../data/portfolio';
import { StudioPiano } from '../components/StudioPiano';
import { GitHubPulse, useGitHubStats } from '../components/GitHubPulse';
import { MiniConsole } from '../components/MiniConsole';

type GearTab = keyof typeof GEAR_GROUPS;

/* =========================================================================
   ABOUT & GEAR SETUP VIEW
   ========================================================================= */
export function AboutView() {
  const [gearTab, setGearTab] = useState<GearTab>('software');

  return (
    <div className="space-y-6">
      <div className="bento-card rounded-3xl p-6 sm:p-7 space-y-3">
        <span className="text-xs font-mono-code uppercase tracking-widest text-amber-600 dark:text-amber-400">
          About Me
        </span>
        <h1 className="font-editorial text-4xl text-zinc-900 dark:text-zinc-100">
          Sedikit cerita di balik <span className="italic text-zinc-500">layar &amp; solder</span>.
        </h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed max-w-2xl">
          Nama gw Nizam Fhamer Arafli (@zammanzim), pelajar XI RPL di SMK Taruna Harapan 1 Cipatat, Bandung Barat. Awalnya nggak kenal koding sama sekali sebelum masuk SMK—tapi karena penasaran gimana sistem bekerja dari dalam, akhirnya keterusan bangun LMS sekolah, POS kedai, bot WA kelas, sampai ekosistem tools pribadi.
        </p>
      </div>

      {/* Timeline */}
      <div className="bento-card rounded-2xl p-6 space-y-5">
        <div className="flex items-center gap-2 text-xs font-mono-code uppercase tracking-wider text-zinc-500">
          <Layers className="w-3.5 h-3.5 text-amber-500" />
          <span>Perjalanan (2024 → 2026)</span>
        </div>

        <div className="space-y-5 border-l border-[var(--border-strong)] ml-1.5 pl-5">
          {JOURNEY_TIMELINE.map((step) => (
            <div key={step.year} className="relative space-y-1">
              <span className="absolute -left-[25px] top-1.5 w-2.5 h-2.5 rounded-full bg-amber-500 ring-4 ring-[var(--surface)]" />
              <div className="flex items-center gap-2.5">
                <span className="text-xs font-mono-code font-bold text-amber-600 dark:text-amber-400">
                  {step.year}
                </span>
                <span className="text-sm font-semibold">{step.title}</span>
              </div>
              <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                {step.desc}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Uses / Daily Workbench */}
      <div className="bento-card rounded-2xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-mono-code uppercase tracking-wider text-zinc-500">
            <Cpu className="w-3.5 h-3.5 text-amber-500" />
            <span>Uses &amp; Daily Workbench</span>
          </div>

          <div className="flex gap-1 bento-subtle p-1 rounded-xl">
            {(Object.keys(GEAR_GROUPS) as GearTab[]).map((key) => (
              <button
                key={key}
                onClick={() => setGearTab(key)}
                className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  gearTab === key
                    ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950'
                    : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
                }`}
              >
                {GEAR_GROUPS[key].label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {GEAR_GROUPS[gearTab].items.map((item) => (
            <div key={item.name} className="bento-subtle rounded-xl p-4 space-y-1">
              <div className="text-xs font-semibold">{item.name}</div>
              <div className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                {item.detail}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* =========================================================================
   PROJECTS SHOWCASE VIEW
   ========================================================================= */
export function ProjectsView({
  onSelectProject,
}: {
  onSelectProject: (p: EditorialProject) => void;
}) {
  const [filter, setFilter] = useState<'all' | 'featured' | 'other'>('all');

  const list = EDITORIAL_PROJECTS.filter((p) => {
    if (filter === 'featured') return p.featured;
    if (filter === 'other') return !p.featured;
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="bento-card rounded-3xl p-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <span className="text-xs font-mono-code uppercase tracking-widest text-amber-600 dark:text-amber-400">
            Selected Works
          </span>
          <h1 className="font-editorial text-4xl">Karya &amp; Sistem Nyata</h1>
          <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400">
            Klik kartu mana pun buat ngintip detail fitur &amp; arsitekturnya.
          </p>
        </div>

        <div className="flex gap-1 bento-subtle p-1 rounded-xl self-start sm:self-auto">
          {(
            [
              { id: 'all', label: 'Semua' },
              { id: 'featured', label: 'Flagship' },
              { id: 'other', label: 'Lainnya' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              onClick={() => setFilter(t.id)}
              className={`px-3 py-1 rounded-lg text-xs font-medium cursor-pointer ${
                filter === t.id
                  ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950'
                  : 'text-zinc-600 dark:text-zinc-400'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {list.map((project) => (
          <div
            key={project.id}
            onClick={() => onSelectProject(project)}
            className="bento-card-interactive rounded-2xl p-5 flex flex-col justify-between gap-4 cursor-pointer group"
          >
            <div className="space-y-3.5">
              <div className="flex items-center justify-between text-[11px] font-mono-code">
                <span className="px-2.5 py-0.5 rounded-full bento-subtle text-amber-700 dark:text-amber-300">
                  {project.status}
                </span>
                <span className="text-zinc-500">{project.year}</span>
              </div>

              {project.previewType === 'tools' && (
                <div className="rounded-xl bg-zinc-950 border border-zinc-800 p-3.5 space-y-2 text-zinc-200">
                  <div className="flex items-center justify-between text-[10px] font-mono-code text-zinc-400">
                    <span>tools.nimi.my.id</span>
                    <span className="text-emerald-400">Zero-Server</span>
                  </div>
                  <div className="grid grid-cols-3 gap-1.5 text-[10px]">
                    {['NimiDrop', 'Audio Cutter', 'Image Studio', 'PDF Toolkit', 'Watermark KTP', 'QR & WA'].map(
                      (x) => (
                        <div
                          key={x}
                          className="rounded bg-zinc-900 border border-white/5 px-2 py-1.5 truncate"
                        >
                          {x}
                        </div>
                      )
                    )}
                  </div>
                </div>
              )}

              {project.previewType === 'edge' && (
                <div className="rounded-xl bg-zinc-950 border border-zinc-800 p-3.5 space-y-2 text-zinc-200">
                  <div className="flex items-center justify-between text-[10px] font-mono-code text-zinc-400">
                    <span>Cloudflare Edge Stack</span>
                    <span className="text-amber-300">~20ms TTFB</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-[10px] font-mono-code">
                    <div className="flex-1 rounded bg-zinc-900 py-2 text-center">PWA</div>
                    <span className="text-zinc-600">→</span>
                    <div className="flex-1 rounded bg-zinc-900 border border-amber-500/30 text-amber-300 py-2 text-center">
                      Workers
                    </div>
                    <span className="text-zinc-600">→</span>
                    <div className="flex-1 rounded bg-zinc-900 py-2 text-center">D1 SQLite</div>
                  </div>
                </div>
              )}

              <div className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-lg font-bold group-hover:text-amber-600 dark:group-hover:text-amber-300 transition-colors">
                    {project.name}
                  </h2>
                  <ArrowUpRight className="w-4 h-4 text-zinc-400" />
                </div>
                <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                  {project.summary}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[var(--border)]">
              <div className="flex flex-wrap gap-1.5">
                {project.stack.slice(0, 4).map((tech) => (
                  <span
                    key={tech}
                    className="text-[10px] font-mono-code px-2 py-0.5 rounded bento-subtle text-zinc-600 dark:text-zinc-400"
                  >
                    {tech}
                  </span>
                ))}
              </div>
              {project.href && (
                <a
                  href={project.href}
                  onClick={(e) => e.stopPropagation()}
                  className="text-xs font-semibold text-amber-600 dark:text-amber-300 hover:underline"
                >
                  Buka ↗
                </a>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* =========================================================================
   DASHBOARD VIEW (Aulianza Signature — Live GitHub Metrics + Console)
   ========================================================================= */
export function DashboardView() {
  const { data, loadedLive } = useGitHubStats();

  return (
    <div className="space-y-6">
      <div className="bento-card rounded-3xl p-6 flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1">
          <span className="text-xs font-mono-code uppercase tracking-widest text-amber-600 dark:text-amber-400">
            Personal Telemetry
          </span>
          <h1 className="font-editorial text-4xl">Dashboard &amp; GitHub Stats</h1>
          <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400">
            Ringkasan aktivitas publik GitHub, distribusi bahasa, dan *console* interaktif.
          </p>
        </div>
        <span className="px-3 py-1 rounded-full text-[11px] font-mono-code bg-emerald-500/10 border border-emerald-500/25 text-emerald-700 dark:text-emerald-300">
          {loadedLive ? 'Live GitHub API' : 'Cached Snapshot'}
        </span>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Public Repos', val: data.publicRepos, icon: GitBranch },
          { label: 'Followers', val: data.followers, icon: Users },
          { label: 'Shipped Tools', val: '6+', icon: Wrench },
          { label: 'Class Sites Hosted', val: '30+', icon: Activity },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="bento-card rounded-2xl p-4 space-y-2">
              <div className="flex items-center justify-between text-zinc-500">
                <span className="text-[11px] font-mono-code">{stat.label}</span>
                <Icon className="w-3.5 h-3.5 text-amber-500" />
              </div>
              <div className="text-2xl font-bold font-mono-code">{stat.val}</div>
            </div>
          );
        })}
      </div>

      {/* Top Languages Bar Card */}
      <div className="bento-card rounded-2xl p-5 space-y-4">
        <div className="text-xs font-mono-code uppercase tracking-wider text-zinc-500">
          Distribusi Bahasa di Repo Terbaru
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {data.languages.map((lang) => (
            <div key={lang.name} className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="font-medium">{lang.name}</span>
                <span className="font-mono-code text-zinc-500">{lang.pct}%</span>
              </div>
              <div className="h-2 rounded-full bento-subtle overflow-hidden">
                <div
                  className="h-full rounded-full bg-amber-500"
                  style={{ width: `${lang.pct}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <GitHubPulse limit={5} />
        <MiniConsole />
      </div>
    </div>
  );
}

/* =========================================================================
   LAB & PIANO VIEW
   ========================================================================= */
export function LabView({
  onSelectPhoto,
}: {
  onSelectPhoto: (p: (typeof CURATED_PHOTOS)[number]) => void;
}) {
  return (
    <div className="space-y-6">
      <div className="bento-card rounded-3xl p-6 space-y-1.5">
        <span className="text-xs font-mono-code uppercase tracking-widest text-amber-600 dark:text-amber-400">
          Playground &amp; Archive
        </span>
        <h1 className="font-editorial text-4xl">Lab, Piano &amp; Dokumentasi</h1>
        <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400">
          Mainkan tuts piano elektrik Web Audio atau intip potongan foto meja kerja, sirkuit, dan tuts.
        </p>
      </div>

      <StudioPiano />

      <div className="space-y-3">
        <div className="text-xs font-mono-code uppercase tracking-wider text-zinc-500 px-1">
          Behind The Scenes ({CURATED_PHOTOS.length} Foto)
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
          {CURATED_PHOTOS.map((photo) => (
            <button
              key={photo.src}
              onClick={() => onSelectPhoto(photo)}
              className="group bento-card-interactive rounded-2xl overflow-hidden text-left cursor-pointer"
            >
              <div className="aspect-[4/3] overflow-hidden bg-zinc-900">
                <img
                  src={photo.src}
                  alt={photo.caption}
                  loading="lazy"
                  className="w-full h-full object-cover grayscale-[30%] group-hover:grayscale-0 group-hover:scale-105 transition-all duration-500"
                />
              </div>
              <div className="p-3 space-y-0.5">
                <div className="text-[10px] font-mono-code text-amber-600 dark:text-amber-400">
                  {photo.tag}
                </div>
                <div className="text-xs font-medium truncate">{photo.caption}</div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/* =========================================================================
   NOTES / MINI BLOG VIEW
   ========================================================================= */
export function NotesView({ onSelectNote }: { onSelectNote: (n: LabNote) => void }) {
  return (
    <div className="space-y-6">
      <div className="bento-card rounded-3xl p-6 space-y-1.5">
        <span className="text-xs font-mono-code uppercase tracking-widest text-amber-600 dark:text-amber-400">
          Writing &amp; Logs
        </span>
        <h1 className="font-editorial text-4xl">Lab Notes</h1>
        <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400">
          Catatan pendek seputar rekayasa web ringan, eksperimen hardware, dan latihan musik.
        </p>
      </div>

      <div className="space-y-3">
        {LAB_NOTES.map((note) => (
          <button
            key={note.id}
            onClick={() => onSelectNote(note)}
            className="w-full text-left bento-card-interactive rounded-2xl p-5 sm:p-6 space-y-2.5 group cursor-pointer"
          >
            <div className="flex items-center justify-between text-xs font-mono-code text-zinc-500">
              <span className="text-amber-600 dark:text-amber-400">{note.tag}</span>
              <span>
                {note.date} • {note.readTime}
              </span>
            </div>
            <h2 className="text-lg sm:text-xl font-semibold group-hover:text-amber-600 dark:group-hover:text-amber-300 transition-colors">
              {note.title}
            </h2>
            <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
              {note.excerpt}
            </p>
            <div className="pt-1 text-xs font-medium inline-flex items-center gap-1.5 text-zinc-700 dark:text-zinc-300">
              <BookOpen className="w-3.5 h-3.5 text-amber-500" />
              <span>Baca selengkapnya →</span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

/* =========================================================================
   CONTACT VIEW
   ========================================================================= */
export function ContactView() {
  const [name, setName] = useState('');
  const [msg, setMsg] = useState('');

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !msg.trim()) return;
    const text = encodeURIComponent(`Halo Nizam! Saya ${name.trim()}.\n\n${msg.trim()}`);
    window.open(`https://wa.me/6283851088843?text=${text}`, '_blank');
    setName('');
    setMsg('');
  };

  return (
    <div className="space-y-6">
      <div className="bento-card rounded-3xl p-6 space-y-1.5">
        <span className="text-xs font-mono-code uppercase tracking-widest text-amber-600 dark:text-amber-400">
          Get in Touch
        </span>
        <h1 className="font-editorial text-4xl">Terhubung &amp; Kolaborasi</h1>
        <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400">
          Mau ngobrolin project web, konsultasi oprek hardware, atau sekadar nyapa — langsung klik salah satu saluran di bawah.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
        <div className="md:col-span-5 space-y-3">
          {[
            { label: 'WHATSAPP', val: '+62 838-5108-8843', href: 'https://wa.me/6283851088843' },
            { label: 'EMAIL', val: 'nizzcuy@gmail.com', href: 'mailto:nizzcuy@gmail.com' },
            { label: 'GITHUB', val: 'github.com/zammanzim', href: 'https://github.com/zammanzim' },
            { label: 'INSTAGRAM', val: '@zammanzim', href: 'https://instagram.com/zammanzim' },
          ].map((c) => (
            <a
              key={c.label}
              href={c.href}
              target="_blank"
              rel="noreferrer"
              className="bento-card-interactive rounded-2xl p-4 flex items-center justify-between gap-2"
            >
              <div className="min-w-0">
                <div className="text-[10px] font-mono-code text-zinc-500">{c.label}</div>
                <div className="text-sm font-medium truncate mt-0.5">{c.val}</div>
              </div>
              <ArrowUpRight className="w-4 h-4 text-zinc-400 shrink-0" />
            </a>
          ))}
        </div>

        <form onSubmit={handleSend} className="md:col-span-7 bento-card rounded-2xl p-6 space-y-4">
          <div>
            <h2 className="text-base font-bold">Kirim Pesan Cepat ke WhatsApp</h2>
            <p className="text-xs text-zinc-500 mt-0.5">
              Pesan akan langsung diteruskan ke chat pribadi Nizam.
            </p>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-zinc-600 dark:text-zinc-400">Nama</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Contoh: Raka"
              className="w-full bento-subtle rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-amber-500/60"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-zinc-600 dark:text-zinc-400">Pesan</label>
            <textarea
              rows={4}
              required
              value={msg}
              onChange={(e) => setMsg(e.target.value)}
              placeholder="Tulis pesan atau ide kolaborasi..."
              className="w-full bento-subtle rounded-xl px-3.5 py-2.5 text-sm resize-none focus:outline-none focus:border-amber-500/60"
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 py-3 text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 hover:opacity-90 transition-opacity cursor-pointer"
          >
            <Send className="w-4 h-4" />
            <span>Kirim via WhatsApp</span>
          </button>
        </form>
      </div>
    </div>
  );
}
