import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Camera,
  Code2,
  Cpu,
  Music,
} from 'lucide-react';
import {
  GALLERY_ITEMS,
  HOBBY_STORIES,
  LAB_NOTES,
  PROJECTS,
  TECH_TILES,
} from '../data/portfolio';
import type { GalleryItem, LabNote, ProjectItem } from '../data/portfolio';
import { StudioPiano } from './StudioPiano';
import { GitHubPulse } from './GitHubPulse';

interface ShowcaseSectionProps {
  activeTab: number;
  setActiveTab: (idx: number) => void;
  onOpenProject: (slug: string) => void;
  onSelectPhoto: (photo: GalleryItem) => void;
  onSelectNote: (note: LabNote) => void;
}

const TABS = [
  { id: 0, label: 'Projects', sub: '6 Karya', icon: Code2 },
  { id: 1, label: 'Galeri Foto', sub: '16 Momen', icon: Camera },
  { id: 2, label: 'Hobi & Piano', sub: 'Interaktif', icon: Music },
  { id: 3, label: 'Stack & Notes', sub: '12+ Tools', icon: Cpu },
];

export function ProjectVisualCover({ project }: { project: ProjectItem }) {
  return (
    <div
      className={`h-44 rounded-2xl bg-gradient-to-br ${project.accentTint} border border-[var(--border)] p-4 flex flex-col justify-between overflow-hidden relative`}
    >
      <div className="flex items-center justify-between text-[11px] font-mono-code">
        <span className={`font-bold ${project.accentText}`}>{project.category}</span>
        <span className="px-2 py-0.5 rounded-full bg-white/80 dark:bg-slate-900/70 text-slate-600 dark:text-slate-300">
          {project.year}
        </span>
      </div>

      {project.coverKind === 'tools' && (
        <div className="grid grid-cols-3 gap-1.5 text-[10px] font-semibold">
          {['📡 NimiDrop', '✂️ Audio', '🖼️ Image', '📄 PDF', '🛡️ KTP', '📱 QR & WA'].map((t) => (
            <div
              key={t}
              className="rounded-xl bg-white/85 dark:bg-slate-900/75 border border-white/60 dark:border-white/10 px-2 py-2 text-center text-slate-700 dark:text-slate-200 truncate shadow-2xs"
            >
              {t}
            </div>
          ))}
        </div>
      )}

      {project.coverKind === 'elearniz' && (
        <div className="flex items-center gap-2 text-[11px] font-semibold">
          <div className="flex-1 rounded-xl bg-white/85 dark:bg-slate-900/75 py-3 text-center text-slate-700 dark:text-slate-200 shadow-2xs">
            PWA Siswa
          </div>
          <span className="text-emerald-500 font-bold">→</span>
          <div className="flex-1 rounded-xl bg-emerald-500 text-white py-3 text-center shadow-xs">
            CF Workers
          </div>
          <span className="text-emerald-500 font-bold">→</span>
          <div className="flex-1 rounded-xl bg-white/85 dark:bg-slate-900/75 py-3 text-center text-slate-700 dark:text-slate-200 shadow-2xs">
            D1 SQLite
          </div>
        </div>
      )}

      {project.coverKind === 'osis' && (
        <div className="grid grid-cols-2 gap-2 text-[11px] font-semibold">
          <div className="rounded-xl bg-white/85 dark:bg-slate-900/75 p-3 space-y-1 shadow-2xs">
            <div className="text-rose-600 dark:text-rose-300 font-bold">PWA Sekolah</div>
            <div className="text-[10px] text-slate-500">Aspirasi, Prestasi &amp; Agenda</div>
          </div>
          <div className="rounded-xl bg-white/85 dark:bg-slate-900/75 p-3 space-y-1 shadow-2xs">
            <div className="text-orange-600 dark:text-orange-300 font-bold">Panel OSIS</div>
            <div className="text-[10px] text-slate-500">Absensi QR, Kas &amp; Proker</div>
          </div>
        </div>
      )}

      {project.coverKind === 'terasmbun' && (
        <div className="flex items-center justify-between gap-2 text-[11px] font-semibold">
          <div className="flex-1 rounded-xl bg-white/85 dark:bg-slate-900/75 p-3 text-center shadow-2xs">
            🍜 Meja Tamu
          </div>
          <span className="text-amber-500 font-bold">→</span>
          <div className="flex-1 rounded-xl bg-white/85 dark:bg-slate-900/75 p-3 text-center shadow-2xs">
            🔥 Layar Dapur
          </div>
          <span className="text-amber-500 font-bold">→</span>
          <div className="flex-1 rounded-xl bg-white/85 dark:bg-slate-900/75 p-3 text-center shadow-2xs">
            💳 Kasir
          </div>
        </div>
      )}

      {project.coverKind === 'wabot' && (
        <div className="rounded-xl bg-white/85 dark:bg-slate-900/75 p-3 space-y-1.5 text-xs shadow-2xs">
          <div className="flex items-center justify-between text-[10px] font-mono-code text-violet-600 dark:text-violet-300">
            <span>@nizamai • Baileys MD</span>
            <span>● Online</span>
          </div>
          <div className="text-[11px] text-slate-600 dark:text-slate-300">
            &ldquo;!jadwal besok&rdquo; → Otomatis kirim jadwal &amp; pengingat PR kelas.
          </div>
        </div>
      )}

      {project.coverKind === 'students' && (
        <div className="grid grid-cols-4 gap-1.5 text-[10px] font-semibold">
          {['Zim', 'Alena', 'Bintang', 'Revan', 'Almira', '+25 lagi', 'Magic Pill', 'Quiz App'].map(
            (n) => (
              <div
                key={n}
                className="rounded-lg bg-white/85 dark:bg-slate-900/75 py-1.5 px-1 text-center text-slate-700 dark:text-slate-200 truncate shadow-2xs"
              >
                {n}
              </div>
            )
          )}
        </div>
      )}
    </div>
  );
}

export function ShowcaseSection({
  activeTab,
  setActiveTab,
  onOpenProject,
  onSelectPhoto,
  onSelectNote,
}: ShowcaseSectionProps) {
  const [galleryCat, setGalleryCat] = useState<'all' | GalleryItem['cat']>('all');

  const filteredPhotos = GALLERY_ITEMS.filter(
    (g) => galleryCat === 'all' || g.cat === galleryCat
  );

  return (
    <section id="showcase" className="max-w-6xl mx-auto px-5 sm:px-8 py-16 sm:py-24 space-y-10">
      {/* Centered Header (ekizr.com pattern) */}
      <div className="text-center max-w-2xl mx-auto space-y-2.5">
        <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight bg-gradient-to-r from-indigo-600 via-sky-500 to-teal-500 dark:from-indigo-400 dark:via-sky-400 dark:to-teal-300 bg-clip-text text-transparent">
          Portfolio Showcase
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
          Eksplorasi karya nyata, album 16 momen dokumentasi, sandbox piano interaktif, hingga
          teknologi &amp; catatan eksperimen dalam satu tempat.
        </p>
      </div>

      {/* Wide Cushioned 4-Tab Pill Bar (ekizr.com signature wrapped in Gentle Playful!) */}
      <div className="gp-card rounded-3xl p-2 grid grid-cols-2 md:grid-cols-4 gap-1.5">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`relative rounded-2xl py-3 px-4 flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
                active
                  ? 'text-indigo-700 dark:text-white'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              {active && (
                <motion.div
                  layoutId="showcase-tab-pill"
                  transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                  className="absolute inset-0 rounded-2xl bg-indigo-50 dark:bg-indigo-500/20 border border-indigo-200/80 dark:border-indigo-400/30"
                />
              )}
              <Icon className="w-4 h-4 relative z-10" />
              <span className="text-xs sm:text-sm font-bold relative z-10">{tab.label}</span>
              <span className="text-[10px] opacity-70 relative z-10 hidden sm:inline">
                {tab.sub}
              </span>
            </button>
          );
        })}
      </div>

      {/* Dynamic Tab Stage */}
      <AnimatePresence mode="wait">
        {/* TAB 0: PROJECTS GRID */}
        {activeTab === 0 && (
          <motion.div
            key="tab-projects"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
          >
            {PROJECTS.map((project) => (
              <div
                key={project.slug}
                className="gp-card-hover rounded-[28px] p-4 flex flex-col justify-between gap-4"
              >
                <div className="space-y-4">
                  <ProjectVisualCover project={project} />
                  <div className="px-1 space-y-1.5">
                    <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                      {project.name}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
                      {project.summary}
                    </p>
                  </div>
                </div>

                <div className="px-1 pt-3 border-t border-[var(--border)] flex items-center justify-between gap-2">
                  {project.liveUrl ? (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs font-bold text-sky-600 dark:text-sky-400 hover:underline inline-flex items-center gap-1"
                    >
                      <span>Live Demo</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  ) : (
                    <span className="text-xs text-slate-400 font-medium">{project.category}</span>
                  )}

                  <button
                    onClick={() => onOpenProject(project.slug)}
                    className="gp-btn inline-flex items-center gap-1 px-3.5 py-1.5 rounded-xl gp-soft text-xs font-bold text-slate-800 dark:text-slate-100 hover:text-indigo-600 dark:hover:text-indigo-300 cursor-pointer"
                  >
                    <span>Details</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </motion.div>
        )}

        {/* TAB 1: GALLERY (ALL 16 AUTHENTIC POLAROIDS) */}
        {activeTab === 1 && (
          <motion.div
            key="tab-gallery"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22 }}
            className="space-y-6"
          >
            <div className="flex flex-wrap items-center justify-center gap-2">
              {(
                [
                  { id: 'all', label: 'Semua (16)' },
                  { id: 'code', label: '💻 Ngoding' },
                  { id: 'music', label: '🎹 Musik' },
                  { id: 'tech', label: '🔧 Oprek Tech' },
                  { id: 'random', label: '🐱 Random' },
                ] as const
              ).map((cat) => {
                const active = galleryCat === cat.id;
                return (
                  <button
                    key={cat.id}
                    onClick={() => setGalleryCat(cat.id)}
                    className={`gp-btn px-4 py-1.5 rounded-full text-xs font-bold cursor-pointer ${
                      active
                        ? 'bg-indigo-600 text-white shadow-sm'
                        : 'gp-card text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
              {filteredPhotos.map((item, idx) => (
                <button
                  key={item.src}
                  onClick={() => onSelectPhoto(item)}
                  className={`group gp-card-hover rounded-2xl p-2.5 pb-4 text-left cursor-pointer ${
                    idx % 2 === 0 ? 'hover:-rotate-1' : 'hover:rotate-1'
                  }`}
                >
                  <div className="aspect-square rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-800 mb-2.5">
                    <img
                      src={item.src}
                      alt={item.caption}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-400"
                    />
                  </div>
                  <div className="px-1 text-center">
                    <div className="font-hand text-lg font-bold text-slate-800 dark:text-slate-100 leading-tight truncate">
                      {item.caption}
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5 truncate">{item.file}</div>
                  </div>
                </button>
              ))}
            </div>
          </motion.div>
        )}

        {/* TAB 2: HOBI & STUDIO PIANO */}
        {activeTab === 2 && (
          <motion.div
            key="tab-hobbies"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22 }}
            className="space-y-6"
          >
            <StudioPiano />

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {HOBBY_STORIES.map((story) => (
                <div
                  key={story.title}
                  className={`rounded-[28px] p-6 border space-y-3 ${story.tint}`}
                >
                  <div className="w-12 h-12 rounded-2xl bg-white dark:bg-slate-900/80 flex items-center justify-center text-2xl shadow-xs">
                    {story.emoji}
                  </div>
                  <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                    {story.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {story.body}
                  </p>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* TAB 3: TECH STACK TILES + GITHUB + LAB NOTES */}
        {activeTab === 3 && (
          <motion.div
            key="tab-stack"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22 }}
            className="space-y-8"
          >
            {/* 6-Column Clean Tech Stack Icon Grid (ekizr.com signature!) */}
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3.5">
              {TECH_TILES.map((tech) => (
                <div
                  key={tech.name}
                  className="gp-card-hover rounded-2xl p-4 flex flex-col items-center justify-center gap-2.5 text-center"
                >
                  <div
                    className={`w-12 h-12 rounded-2xl flex items-center justify-center font-extrabold text-sm ${tech.bg} ${tech.fg}`}
                  >
                    {tech.abbr}
                  </div>
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                    {tech.name}
                  </span>
                </div>
              ))}
            </div>

            {/* Live GitHub Pulse */}
            <GitHubPulse />

            {/* 3 Readable Lab Notes */}
            <div className="space-y-4">
              <div className="flex items-center justify-between px-1">
                <div className="text-sm font-extrabold text-slate-900 dark:text-white inline-flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-indigo-500" />
                  <span>Catatan &amp; Cerita Singkat</span>
                </div>
                <span className="text-xs text-slate-500">Klik buat baca penuh</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {LAB_NOTES.map((note) => (
                  <button
                    key={note.id}
                    onClick={() => onSelectNote(note)}
                    className="gp-card-hover rounded-3xl p-5 text-left flex flex-col justify-between gap-4 cursor-pointer group"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-[11px] font-semibold">
                        <span className="text-indigo-600 dark:text-indigo-400">{note.tag}</span>
                        <span className="text-slate-400">{note.date}</span>
                      </div>
                      <h4 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors leading-snug">
                        {note.title}
                      </h4>
                      <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                        {note.excerpt}
                      </p>
                    </div>
                    <div className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
                      Baca ({note.readTime}) →
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
