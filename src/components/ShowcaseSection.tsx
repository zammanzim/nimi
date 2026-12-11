import { useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Camera,
  CheckCircle2,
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
  WORKBENCH_GEAR,
} from '../data/portfolio';
import type { GalleryItem, LabNote, ProjectItem } from '../data/portfolio';
import { StudioPiano } from './StudioPiano';
import { GitHubPulse } from './GitHubPulse';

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

/* -------------------------------------------------------------------------- */
/* 1. HOBBIES, INTERACTIVE PIANO & WORKBENCH SECTION (#hobbies)               */
/* -------------------------------------------------------------------------- */
export function HobbiesSection() {
  return (
    <section
      id="hobbies"
      className="max-w-6xl mx-auto px-5 sm:px-8 py-16 sm:py-24 border-t border-[var(--border)] space-y-10"
    >
      <div className="text-center max-w-2xl mx-auto space-y-2.5">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-rose-50 dark:bg-rose-500/15 text-rose-600 dark:text-rose-300 border border-rose-200/70 dark:border-rose-400/20">
          <Music className="w-3.5 h-3.5" />
          <span>Hobi &amp; Keseharian</span>
        </div>
        <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight bg-gradient-to-r from-indigo-600 via-sky-500 to-teal-500 dark:from-indigo-400 dark:via-sky-400 dark:to-teal-300 bg-clip-text text-transparent">
          Hobi, Piano &amp; Meja Kerja
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
          Nggak melulu soal layar kode — ini tiga hal yang paling sering ngisi waktu luang gw,
          lengkap sama piano mini yang bisa langsung lu mainin di bawah.
        </p>
      </div>

      {/* 3 Story Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {HOBBY_STORIES.map((story) => (
          <div key={story.title} className={`rounded-[28px] p-6 border space-y-3 ${story.tint}`}>
            <div className="w-12 h-12 rounded-2xl bg-white dark:bg-slate-900/80 flex items-center justify-center text-2xl shadow-xs">
              {story.emoji}
            </div>
            <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">{story.title}</h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {story.body}
            </p>
          </div>
        ))}
      </div>

      {/* Interactive Piano Directly Open */}
      <StudioPiano />

      {/* 3-Column Workbench & Daily Gear */}
      <div className="space-y-4 pt-2">
        <div className="flex flex-wrap items-center justify-between gap-2 px-1">
          <div>
            <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">
              Isi Meja Kerja &amp; Setup Harian
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Peralatan software, oprek hardware, sampai kebiasaan musik yang dipakai sehari-hari.
            </p>
          </div>
          <span className="font-hand text-lg font-bold text-indigo-600 dark:text-indigo-400">
            daily workbench ✦
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {WORKBENCH_GEAR.map((col) => (
            <div key={col.title} className={`rounded-[28px] p-6 border space-y-4 ${col.tint}`}>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white dark:bg-slate-900/80 flex items-center justify-center text-xl shadow-xs">
                  {col.emoji}
                </div>
                <h4 className="text-base font-extrabold text-slate-900 dark:text-white">
                  {col.title}
                </h4>
              </div>
              <ul className="space-y-2.5">
                {col.items.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2 text-xs sm:text-[13px] text-slate-700 dark:text-slate-300 leading-snug"
                  >
                    <CheckCircle2 className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. PROJECTS SECTION (#projects)                                            */
/* -------------------------------------------------------------------------- */
export function ProjectsSection({ onOpenProject }: { onOpenProject: (slug: string) => void }) {
  return (
    <section
      id="projects"
      className="max-w-6xl mx-auto px-5 sm:px-8 py-16 sm:py-24 border-t border-[var(--border)] space-y-10"
    >
      <div className="text-center max-w-2xl mx-auto space-y-2.5">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 border border-indigo-200/70 dark:border-indigo-400/20">
          <Code2 className="w-3.5 h-3.5" />
          <span>6 Karya Pilihan</span>
        </div>
        <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight bg-gradient-to-r from-indigo-600 via-sky-500 to-teal-500 dark:from-indigo-400 dark:via-sky-400 dark:to-teal-300 bg-clip-text text-transparent">
          Projects &amp; Karya Nyata
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
          Project yang beneran gw rakit dan dipakai di sekolah, kedai, grup kelas, sampai utilitas
          harian. Klik <strong>Details</strong> buat baca arsitektur &amp; fitur lengkapnya.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {PROJECTS.map((project) => (
          <div
            key={project.slug}
            className="gp-card-hover rounded-[28px] p-4 flex flex-col justify-between gap-4"
          >
            <div className="space-y-4">
              <ProjectVisualCover project={project} />
              <div className="px-1 space-y-2">
                <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                  {project.name}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
                  {project.summary}
                </p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {project.stack.slice(0, 3).map((tech) => (
                    <span
                      key={tech}
                      className="px-2.5 py-0.5 rounded-lg gp-soft text-[11px] font-semibold text-slate-600 dark:text-slate-300"
                    >
                      {tech}
                    </span>
                  ))}
                  {project.stack.length > 3 && (
                    <span className="px-2 py-0.5 rounded-lg text-[11px] font-semibold text-slate-400">
                      +{project.stack.length - 3}
                    </span>
                  )}
                </div>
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
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. TECH STACK, LIVE GITHUB & LAB NOTES SECTION (#skills)                   */
/* -------------------------------------------------------------------------- */
export function SkillsNotesSection({ onSelectNote }: { onSelectNote: (note: LabNote) => void }) {
  return (
    <section
      id="skills"
      className="max-w-6xl mx-auto px-5 sm:px-8 py-16 sm:py-24 border-t border-[var(--border)] space-y-10"
    >
      <div className="text-center max-w-2xl mx-auto space-y-2.5">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-200/70 dark:border-emerald-400/20">
          <Cpu className="w-3.5 h-3.5" />
          <span>Stack, GitHub &amp; Catatan</span>
        </div>
        <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight bg-gradient-to-r from-indigo-600 via-sky-500 to-teal-500 dark:from-indigo-400 dark:via-sky-400 dark:to-teal-300 bg-clip-text text-transparent">
          Tech Stack &amp; Aktivitas
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
          Teknologi yang gw pakai buat ngoding tiap hari, aktivitas repo terbaru langsung dari
          GitHub, plus catatan singkat soal eksperimen software &amp; hardware.
        </p>
      </div>

      {/* 6-Column Clean Tech Stack Icon Grid */}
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
          <div className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white inline-flex items-center gap-2">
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
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* 4. FULL 16-PHOTO POLAROID GALLERY SECTION (#gallery)                       */
/* -------------------------------------------------------------------------- */
export function GallerySection({ onSelectPhoto }: { onSelectPhoto: (photo: GalleryItem) => void }) {
  const [galleryCat, setGalleryCat] = useState<'all' | GalleryItem['cat']>('all');

  const filteredPhotos = GALLERY_ITEMS.filter(
    (g) => galleryCat === 'all' || g.cat === galleryCat
  );

  return (
    <section
      id="gallery"
      className="max-w-6xl mx-auto px-5 sm:px-8 py-16 sm:py-24 border-t border-[var(--border)] space-y-8"
    >
      <div className="text-center max-w-2xl mx-auto space-y-2.5">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-50 dark:bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-200/70 dark:border-amber-400/20">
          <Camera className="w-3.5 h-3.5" />
          <span>16 Dokumentasi Asli</span>
        </div>
        <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight bg-gradient-to-r from-indigo-600 via-sky-500 to-teal-500 dark:from-indigo-400 dark:via-sky-400 dark:to-teal-300 bg-clip-text text-transparent">
          Album Momen &amp; Oprek
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
          Kumpulan foto beneran waktu ngoding, latihan &amp; bongkar piano, oprek laptop/HP/speaker,
          sampai momen random. Klik foto buat lihat ukuran penuh.
        </p>
      </div>

      {/* Category Filter Pills */}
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

      {/* 4-Column Polaroid Wall */}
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
    </section>
  );
}
