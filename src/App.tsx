import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpRight,
  BookOpen,
  Check,
  Clock,
  Cpu,
  Layers,
  MapPin,
  Wrench,
  X,
} from 'lucide-react';
import {
  CURATED_PHOTOS,
  EDITORIAL_PROJECTS,
  GEAR_GROUPS,
  JOURNEY_TIMELINE,
  LAB_NOTES,
  NOW_ITEMS,
} from './data/portfolio';
import type { EditorialProject, LabNote } from './data/portfolio';
import { StudioPiano } from './components/StudioPiano';
import { GitHubPulse } from './components/GitHubPulse';
import { MiniConsole } from './components/MiniConsole';

type GearTab = keyof typeof GEAR_GROUPS;

export default function App() {
  const [clock, setClock] = useState('');
  const [gearTab, setGearTab] = useState<GearTab>('software');
  const [selectedProject, setSelectedProject] = useState<EditorialProject | null>(null);
  const [selectedNote, setSelectedNote] = useState<LabNote | null>(null);
  const [activePhoto, setActivePhoto] = useState<(typeof CURATED_PHOTOS)[number] | null>(null);

  useEffect(() => {
    const tick = () => {
      setClock(
        new Date().toLocaleTimeString('id-ID', {
          hour: '2-digit',
          minute: '2-digit',
          timeZone: 'Asia/Jakarta',
        })
      );
    };
    tick();
    const id = setInterval(tick, 15000);
    return () => clearInterval(id);
  }, []);

  const featuredProjects = EDITORIAL_PROJECTS.filter((p) => p.featured);
  const otherProjects = EDITORIAL_PROJECTS.filter((p) => !p.featured);

  return (
    <div className="min-h-screen editorial-bg text-zinc-100">
      {/* Sticky Minimal Top Bar */}
      <header className="sticky top-0 z-30 bg-[#09090b]/85 backdrop-blur-md border-b border-white/[0.07]">
        <div className="max-w-5xl mx-auto px-5 sm:px-6 h-14 flex items-center justify-between gap-4">
          <a
            href="#top"
            className="text-sm font-medium tracking-tight text-zinc-100 flex items-center gap-2"
          >
            <span className="w-2 h-2 rounded-full bg-amber-400" />
            <span>Nizam F. Arafli</span>
          </a>

          <nav className="flex items-center gap-4 sm:gap-6 text-xs text-zinc-400">
            <a href="#works" className="hover:text-zinc-100 transition-colors">
              Karya
            </a>
            <a href="#journey" className="hidden sm:inline hover:text-zinc-100 transition-colors">
              Perjalanan
            </a>
            <a href="#lab" className="hidden md:inline hover:text-zinc-100 transition-colors">
              Lab & Piano
            </a>
            <a href="#notes" className="hidden sm:inline hover:text-zinc-100 transition-colors">
              Catatan
            </a>
            <a href="#contact" className="hover:text-zinc-100 transition-colors">
              Kontak
            </a>
            <a
              href="https://tools.nimi.my.id"
              className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/30 bg-amber-500/10 px-3 py-1 text-xs font-medium text-amber-200 hover:bg-amber-500/20 hover:border-amber-300/50 transition-colors"
            >
              <Wrench className="w-3 h-3" />
              <span>Tools</span>
              <ArrowUpRight className="w-3 h-3" />
            </a>
          </nav>
        </div>
      </header>

      <main id="top" className="max-w-5xl mx-auto px-5 sm:px-6 pt-10 sm:pt-14 pb-24 space-y-20">
        {/* ===================================================================
            1. HERO EDITORIAL BENTO (12-COL ASYMMETRIC)
           =================================================================== */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-4"
        >
          {/* Main Editorial Statement Card (7 cols) */}
          <div className="lg:col-span-7 ed-card rounded-3xl p-6 sm:p-8 flex flex-col justify-between space-y-8">
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono-code text-zinc-500">
                <span className="inline-flex items-center gap-2 text-zinc-300">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  SMK TARUNA HARAPAN 1 CIPATAT • XI RPL
                </span>
                <span>@zammanzim</span>
              </div>

              <h1 className="font-editorial text-4xl sm:text-6xl leading-[1.04] tracking-tight text-zinc-100">
                Merakit web yang cepat,{' '}
                <span className="italic text-amber-200/90">membongkar hardware</span>, dan bermain
                piano.
              </h1>

              <p className="text-sm sm:text-base text-zinc-400 leading-relaxed max-w-xl">
                Santai, to the point, dan suka menelusuri hal rumit sampai paham cara kerjanya—dari
                baris kode di Cloudflare Workers & Supabase, jalur sirkuit elektronika, sampai
                membangun utilitas harian sendiri.
              </p>

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <a
                  href="#works"
                  className="rounded-xl bg-zinc-100 text-zinc-950 px-4 py-2.5 text-xs sm:text-sm font-semibold hover:bg-white transition-colors"
                >
                  Lihat Karya Pilihan
                </a>
                <a
                  href="https://tools.nimi.my.id"
                  className="rounded-xl border border-amber-400/35 bg-amber-500/10 text-amber-200 px-4 py-2.5 text-xs sm:text-sm font-medium hover:bg-amber-500/20 transition-colors inline-flex items-center gap-1.5"
                >
                  <span>tools.nimi.my.id</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
                <a
                  href="https://wa.me/6283851088843"
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-xl border border-white/10 bg-zinc-900 text-zinc-300 px-4 py-2.5 text-xs sm:text-sm font-medium hover:border-white/25 hover:text-white transition-colors"
                >
                  WhatsApp
                </a>
              </div>
            </div>

            {/* Quiet Fact Metrics Strip */}
            <div className="grid grid-cols-3 gap-3 pt-6 border-t border-white/[0.07]">
              <div>
                <div className="text-xl sm:text-2xl font-semibold text-zinc-100 font-mono-code">
                  30<span className="text-amber-400">+</span>
                </div>
                <div className="text-[11px] text-zinc-500 mt-0.5">Web Kelas Dihosting</div>
              </div>
              <div>
                <div className="text-xl sm:text-2xl font-semibold text-zinc-100 font-mono-code">
                  v3<span className="text-amber-400">.0</span>
                </div>
                <div className="text-[11px] text-zinc-500 mt-0.5">E-Learniz Edge LMS</div>
              </div>
              <div>
                <div className="text-xl sm:text-2xl font-semibold text-zinc-100 font-mono-code">
                  6<span className="text-amber-400">+</span>
                </div>
                <div className="text-[11px] text-zinc-500 mt-0.5">Client-Side Tools</div>
              </div>
            </div>
          </div>

          {/* Right Side Stacked Editorial Bento (5 cols) */}
          <div className="lg:col-span-5 flex flex-col gap-4">
            {/* Portrait + Live Local Status */}
            <div className="ed-card rounded-3xl p-5 flex items-center gap-4">
              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden border border-white/15 shrink-0 bg-zinc-900">
                <img
                  src="/img/a1.jpg"
                  alt="Nizam Fhamer Arafli"
                  className="w-full h-full object-cover grayscale-[20%] hover:grayscale-0 transition-all duration-500"
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src = '/img/random4.jpg';
                  }}
                />
              </div>

              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="text-base font-semibold text-zinc-100 truncate">
                  Nizam Fhamer Arafli
                </div>
                <div className="text-xs text-zinc-400 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                  <span className="truncate">Cipatat, Bandung Barat</span>
                </div>
                <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] font-mono-code">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-zinc-900 border border-white/[0.08] text-zinc-300">
                    <Clock className="w-3 h-3 text-amber-400" />
                    {clock || '--:--'} WIB
                  </span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-500/10 border border-emerald-500/20 text-emerald-300">
                    Active
                  </span>
                </div>
              </div>
            </div>

            {/* NOW / Sedang Ngulik Apa Card */}
            <div className="ed-card rounded-3xl p-5 flex-1 flex flex-col justify-between space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono-code uppercase tracking-wider text-zinc-400">
                  Lagi Ngulik Apa
                </span>
                <span className="text-[11px] font-mono-code text-amber-300/90">NOW // 2026</span>
              </div>

              <div className="space-y-3">
                {NOW_ITEMS.map((item) => (
                  <div
                    key={item.label}
                    className="flex items-baseline justify-between gap-3 text-xs border-b border-white/[0.05] pb-2.5 last:border-b-0 last:pb-0"
                  >
                    <span className="font-mono-code text-zinc-500 shrink-0">{item.label}</span>
                    <span className="text-zinc-200 text-right leading-snug">{item.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </motion.section>

        {/* ===================================================================
            2. FEATURED WORKS BENTO (Visual Showcase + Secondary Grid)
           =================================================================== */}
        <section id="works" className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="space-y-1">
              <span className="text-xs font-mono-code uppercase tracking-[0.18em] text-amber-400/90">
                01 // Selected Works
              </span>
              <h2 className="font-editorial text-3xl sm:text-4xl text-zinc-100">
                Karya & Sistem yang Beneran Dipakai
              </h2>
            </div>
            <span className="text-xs text-zinc-500">Klik kartu mana pun untuk detail arsitektur</span>
          </div>

          {/* Top 2 Large Visual Showcase Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {featuredProjects.map((project) => (
              <div
                key={project.id}
                onClick={() => setSelectedProject(project)}
                className="ed-card ed-card-hover rounded-3xl p-6 flex flex-col justify-between gap-5 cursor-pointer group"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-mono-code px-2.5 py-1 rounded-full bg-zinc-900 border border-white/[0.08] text-amber-300">
                      {project.status}
                    </span>
                    <span className="text-xs font-mono-code text-zinc-500">{project.year}</span>
                  </div>

                  {/* Clean Miniature Schematic Preview */}
                  {project.previewType === 'tools' ? (
                    <div className="rounded-2xl bg-zinc-950 border border-white/[0.07] p-4 space-y-2.5">
                      <div className="flex items-center justify-between text-[11px] font-mono-code text-zinc-500">
                        <span>tools.nimi.my.id</span>
                        <span className="text-emerald-400">100% Client-Side</span>
                      </div>
                      <div className="grid grid-cols-3 gap-1.5 text-[11px]">
                        {['NimiDrop P2P', 'Audio Cutter', 'Image Studio', 'PDF Toolkit', 'KTP Watermark', 'QR & WA'].map(
                          (t) => (
                            <div
                              key={t}
                              className="rounded-lg bg-zinc-900/90 border border-white/[0.06] px-2.5 py-2 text-zinc-300 truncate"
                            >
                              {t}
                            </div>
                          )
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="rounded-2xl bg-zinc-950 border border-white/[0.07] p-4 space-y-2.5">
                      <div className="flex items-center justify-between text-[11px] font-mono-code text-zinc-500">
                        <span>Edge Architecture</span>
                        <span className="text-amber-300">~20ms TTFB</span>
                      </div>
                      <div className="flex items-center justify-between gap-2 text-[11px] font-mono-code pt-1">
                        <div className="flex-1 rounded-lg bg-zinc-900 border border-white/[0.06] py-2.5 text-center text-zinc-300">
                          PWA Client
                        </div>
                        <span className="text-zinc-600">→</span>
                        <div className="flex-1 rounded-lg bg-zinc-900 border border-amber-400/25 py-2.5 text-center text-amber-200">
                          CF Workers
                        </div>
                        <span className="text-zinc-600">→</span>
                        <div className="flex-1 rounded-lg bg-zinc-900 border border-white/[0.06] py-2.5 text-center text-zinc-300">
                          D1 SQLite
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-xl font-semibold text-zinc-100 group-hover:text-amber-200 transition-colors">
                        {project.name}
                      </h3>
                      <ArrowUpRight className="w-4 h-4 text-zinc-500 group-hover:text-zinc-100 transition-colors" />
                    </div>
                    <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
                      {project.summary}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-white/[0.06]">
                  <div className="flex flex-wrap gap-1.5">
                    {project.stack.slice(0, 4).map((tech) => (
                      <span
                        key={tech}
                        className="text-[11px] font-mono-code px-2 py-0.5 rounded-md bg-zinc-900 border border-white/[0.06] text-zinc-400"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                  {project.href && (
                    <a
                      href={project.href}
                      onClick={(e) => e.stopPropagation()}
                      className="text-xs font-medium text-amber-300 hover:underline underline-offset-4"
                    >
                      Buka ↗
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Bottom 3 Compact Editorial Project Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {otherProjects.map((project) => (
              <div
                key={project.id}
                onClick={() => setSelectedProject(project)}
                className="ed-card ed-card-hover rounded-2xl p-5 flex flex-col justify-between gap-4 cursor-pointer group"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-[11px] font-mono-code text-zinc-500">
                    <span>{project.role}</span>
                    <span>{project.year}</span>
                  </div>
                  <h3 className="text-base font-semibold text-zinc-100 group-hover:text-amber-200 transition-colors">
                    {project.name}
                  </h3>
                  <p className="text-xs text-zinc-400 leading-relaxed">{project.summary}</p>
                </div>

                <div className="flex flex-wrap gap-1.5 pt-2 border-t border-white/[0.06]">
                  {project.stack.map((t) => (
                    <span
                      key={t}
                      className="text-[10px] font-mono-code px-2 py-0.5 rounded bg-zinc-900 text-zinc-400"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ===================================================================
            3. JOURNEY TIMELINE + WORKBENCH GEAR + GITHUB PULSE & CONSOLE
           =================================================================== */}
        <section id="journey" className="space-y-6">
          <div className="space-y-1">
            <span className="text-xs font-mono-code uppercase tracking-[0.18em] text-amber-400/90">
              02 // Story, Setup & Code Pulse
            </span>
            <h2 className="font-editorial text-3xl sm:text-4xl text-zinc-100">
              Perjalanan, Meja Kerja & Aktivitas
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            {/* Left 7 Cols: Timeline + Gear Setup */}
            <div className="lg:col-span-7 space-y-4">
              {/* Timeline Card */}
              <div className="ed-card rounded-2xl p-6 space-y-5">
                <div className="flex items-center gap-2 text-xs font-mono-code uppercase tracking-wider text-zinc-400">
                  <Layers className="w-3.5 h-3.5 text-amber-400" />
                  <span>Timeline (2024 → 2026)</span>
                </div>

                <div className="space-y-5 border-l border-white/[0.1] ml-1.5 pl-5">
                  {JOURNEY_TIMELINE.map((step) => (
                    <div key={step.year} className="relative space-y-1">
                      <span className="absolute -left-[25px] top-1.5 w-2 h-2 rounded-full bg-amber-400 ring-4 ring-[#111114]" />
                      <div className="flex items-center gap-2.5">
                        <span className="text-xs font-mono-code font-semibold text-amber-300">
                          {step.year}
                        </span>
                        <span className="text-sm font-semibold text-zinc-100">{step.title}</span>
                      </div>
                      <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">{step.desc}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Workbench & Gear Switcher */}
              <div className="ed-card rounded-2xl p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-mono-code uppercase tracking-wider text-zinc-400">
                    <Cpu className="w-3.5 h-3.5 text-amber-400" />
                    <span>Uses & Daily Workbench</span>
                  </div>

                  <div className="flex gap-1 bg-zinc-950 p-1 rounded-xl border border-white/[0.07]">
                    {(Object.keys(GEAR_GROUPS) as GearTab[]).map((key) => (
                      <button
                        key={key}
                        onClick={() => setGearTab(key)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors cursor-pointer ${
                          gearTab === key
                            ? 'bg-zinc-800 text-zinc-100'
                            : 'text-zinc-500 hover:text-zinc-300'
                        }`}
                      >
                        {GEAR_GROUPS[key].label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {GEAR_GROUPS[gearTab].items.map((item) => (
                    <div
                      key={item.name}
                      className="rounded-xl bg-zinc-950/80 border border-white/[0.06] p-3.5 space-y-1"
                    >
                      <div className="text-xs font-semibold text-zinc-200">{item.name}</div>
                      <div className="text-xs text-zinc-400 leading-relaxed">{item.detail}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right 5 Cols: Live GitHub Pulse + Mini Console */}
            <div className="lg:col-span-5 space-y-4">
              <GitHubPulse />
              <MiniConsole />
            </div>
          </div>
        </section>

        {/* ===================================================================
            4. INTERACTIVE LAB — STUDIO PIANO SYNTH
           =================================================================== */}
        <section id="lab" className="space-y-5">
          <div className="space-y-1">
            <span className="text-xs font-mono-code uppercase tracking-[0.18em] text-amber-400/90">
              03 // Interactive Sound Bench
            </span>
            <h2 className="font-editorial text-3xl sm:text-4xl text-zinc-100">
              Harmoni Logika & <span className="italic text-zinc-400">Rasa</span>
            </h2>
          </div>

          <StudioPiano />
        </section>

        {/* ===================================================================
            5. LAB NOTES (READABLE MINI ESSAYS)
           =================================================================== */}
        <section id="notes" className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="space-y-1">
              <span className="text-xs font-mono-code uppercase tracking-[0.18em] text-amber-400/90">
                04 // Lab Notes
              </span>
              <h2 className="font-editorial text-3xl sm:text-4xl text-zinc-100">
                Catatan Singkat & Eksperimen
              </h2>
            </div>
            <span className="text-xs text-zinc-500 inline-flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5" />
              Klik catatan untuk membaca penuh
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {LAB_NOTES.map((note) => (
              <button
                key={note.id}
                onClick={() => setSelectedNote(note)}
                className="ed-card ed-card-hover rounded-2xl p-5 text-left flex flex-col justify-between gap-4 cursor-pointer group"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-[11px] font-mono-code text-zinc-500">
                    <span className="text-amber-300/90">{note.tag}</span>
                    <span>{note.date}</span>
                  </div>
                  <h3 className="text-base font-semibold text-zinc-100 group-hover:text-amber-200 transition-colors leading-snug">
                    {note.title}
                  </h3>
                  <p className="text-xs text-zinc-400 leading-relaxed">{note.excerpt}</p>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-white/[0.06] text-xs font-medium text-zinc-300 group-hover:text-white">
                  <span>Baca catatan</span>
                  <span className="text-[11px] font-mono-code text-zinc-500">{note.readTime}</span>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* ===================================================================
            6. CURATED PHOTO ARCHIVE
           =================================================================== */}
        <section id="archive" className="space-y-6">
          <div className="flex items-end justify-between">
            <div className="space-y-1">
              <span className="text-xs font-mono-code uppercase tracking-[0.18em] text-amber-400/90">
                05 // Behind The Scenes
              </span>
              <h2 className="font-editorial text-3xl sm:text-4xl text-zinc-100">
                Dokumentasi Meja Kerja, Solder & Tuts
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {CURATED_PHOTOS.map((photo) => (
              <button
                key={photo.src}
                onClick={() => setActivePhoto(photo)}
                className="group ed-card ed-card-hover rounded-2xl overflow-hidden text-left cursor-pointer"
              >
                <div className="aspect-[4/3] overflow-hidden bg-zinc-950">
                  <img
                    src={photo.src}
                    alt={photo.caption}
                    loading="lazy"
                    className="w-full h-full object-cover grayscale-[35%] group-hover:grayscale-0 group-hover:scale-[1.04] transition-all duration-500"
                  />
                </div>
                <div className="px-4 py-3 flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-zinc-200 truncate">{photo.caption}</span>
                  <span className="text-[10px] font-mono-code text-zinc-500 shrink-0">
                    {photo.tag}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* ===================================================================
            7. CONTACT & COLOPHON FOOTER
           =================================================================== */}
        <footer id="contact" className="ed-card rounded-3xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2">
              <span className="text-xs font-mono-code uppercase tracking-[0.18em] text-amber-400/90">
                Get in Touch
              </span>
              <h2 className="font-editorial text-3xl sm:text-4xl text-zinc-100">
                Punya ide project, diskusi hardware, atau sekadar{' '}
                <span className="italic text-zinc-400">mau nyapa?</span>
              </h2>
            </div>

            <a
              href="https://tools.nimi.my.id"
              className="self-start md:self-auto inline-flex items-center gap-2 rounded-xl border border-amber-400/30 bg-amber-500/10 px-4 py-2.5 text-xs font-medium text-amber-200 hover:bg-amber-500/20 transition-colors"
            >
              <Wrench className="w-3.5 h-3.5" />
              <span>Coba tools.nimi.my.id</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs sm:text-sm">
            {[
              { label: 'WHATSAPP', val: '+62 838-5108-8843', href: 'https://wa.me/6283851088843' },
              { label: 'EMAIL', val: 'nizzcuy@gmail.com', href: 'mailto:nizzcuy@gmail.com' },
              { label: 'GITHUB', val: 'github.com/zammanzim', href: 'https://github.com/zammanzim' },
              { label: 'INSTAGRAM', val: '@zammanzim', href: 'https://instagram.com/zammanzim' },
            ].map((ch) => (
              <a
                key={ch.label}
                href={ch.href}
                target="_blank"
                rel="noreferrer"
                className="rounded-xl bg-zinc-950 border border-white/[0.07] px-4 py-3.5 flex items-center justify-between gap-2 hover:border-amber-400/35 transition-colors"
              >
                <div className="min-w-0">
                  <div className="text-[10px] font-mono-code text-zinc-500">{ch.label}</div>
                  <div className="text-zinc-200 truncate mt-0.5">{ch.val}</div>
                </div>
                <ArrowUpRight className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
              </a>
            ))}
          </div>

          <div className="pt-5 border-t border-white/[0.06] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-zinc-500">
            <span>© 2026 Nizam Fhamer Arafli — Cipatat, Bandung Barat</span>
            <span className="font-mono-code text-[11px]">
              &ldquo;Koding melatih logika, piano mengasah rasa, solder menghidupkan mesin.&rdquo;
            </span>
          </div>
        </footer>
      </main>

      {/* =====================================================================
          MODAL 1: PROJECT ARCHITECTURE DETAIL
         ===================================================================== */}
      <AnimatePresence>
        {selectedProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={() => setSelectedProject(null)}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 6 }}
              transition={{ duration: 0.18 }}
              onClick={(e) => e.stopPropagation()}
              className="max-w-lg w-full ed-card rounded-3xl p-6 sm:p-7 space-y-5"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="text-xs font-mono-code text-amber-300">
                    {selectedProject.year} • {selectedProject.role}
                  </div>
                  <h3 className="text-2xl font-semibold text-zinc-100 mt-1">
                    {selectedProject.name}
                  </h3>
                </div>
                <button
                  onClick={() => setSelectedProject(null)}
                  className="p-2 rounded-full border border-white/10 text-zinc-400 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <p className="text-sm text-zinc-300 leading-relaxed">{selectedProject.details}</p>

              <div className="space-y-2">
                <div className="text-[11px] font-mono-code uppercase tracking-wider text-zinc-500">
                  Poin Utama
                </div>
                <ul className="space-y-2">
                  {selectedProject.highlights.map((h) => (
                    <li key={h} className="flex items-start gap-2.5 text-xs sm:text-sm text-zinc-300">
                      <Check className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-white/[0.07]">
                <div className="flex flex-wrap gap-1.5">
                  {selectedProject.stack.map((t) => (
                    <span
                      key={t}
                      className="text-[11px] font-mono-code px-2.5 py-0.5 rounded-full bg-zinc-900 border border-white/[0.08] text-zinc-300"
                    >
                      {t}
                    </span>
                  ))}
                </div>

                {selectedProject.href && (
                  <a
                    href={selectedProject.href}
                    className="inline-flex items-center gap-1 rounded-xl bg-zinc-100 text-zinc-950 px-4 py-2 text-xs font-semibold hover:bg-white transition-colors"
                  >
                    <span>Buka {selectedProject.hrefLabel}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* =====================================================================
          MODAL 2: LAB NOTE READER
         ===================================================================== */}
      <AnimatePresence>
        {selectedNote && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={() => setSelectedNote(null)}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.article
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 6 }}
              transition={{ duration: 0.18 }}
              onClick={(e) => e.stopPropagation()}
              className="max-w-xl w-full max-h-[82vh] overflow-y-auto ed-card rounded-3xl p-6 sm:p-8 space-y-5"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="text-xs font-mono-code text-amber-300">
                    {selectedNote.tag} • {selectedNote.date} • {selectedNote.readTime}
                  </div>
                  <h3 className="font-editorial text-2xl sm:text-3xl text-zinc-100 leading-tight">
                    {selectedNote.title}
                  </h3>
                </div>
                <button
                  onClick={() => setSelectedNote(null)}
                  className="p-2 rounded-full border border-white/10 text-zinc-400 hover:text-white shrink-0 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-4 text-sm text-zinc-300 leading-relaxed pt-2 border-t border-white/[0.08]">
                {selectedNote.paragraphs.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
            </motion.article>
          </motion.div>
        )}
      </AnimatePresence>

      {/* =====================================================================
          MODAL 3: PHOTO LIGHTBOX
         ===================================================================== */}
      <AnimatePresence>
        {activePhoto && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={() => setActivePhoto(null)}
            className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.18 }}
              onClick={(e) => e.stopPropagation()}
              className="max-w-2xl w-full ed-card rounded-2xl overflow-hidden"
            >
              <img
                src={activePhoto.src}
                alt={activePhoto.caption}
                className="w-full max-h-[72vh] object-cover"
              />
              <div className="px-5 py-4 flex items-center justify-between gap-4">
                <div>
                  <div className="text-xs font-mono-code text-amber-300">{activePhoto.tag}</div>
                  <div className="text-sm text-zinc-200 mt-0.5">{activePhoto.caption}</div>
                </div>
                <button
                  onClick={() => setActivePhoto(null)}
                  className="p-2 rounded-full border border-white/10 text-zinc-400 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
