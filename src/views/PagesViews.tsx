import { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  AtSign,
  CheckCircle2,
  ExternalLink,
  GitBranch,
  Mail,
  MessageCircle,
  Send,
  Wrench,
} from 'lucide-react';
import {
  BIODATA_ROWS,
  GALLERY_ITEMS,
  PROFILE_SKILLS,
  PROJECTS,
  SUPABASE_GUESTBOOK,
} from '../data/portfolio';
import type { GalleryItem, ProjectItem } from '../data/portfolio';
import { GitHubPulse } from '../components/GitHubPulse';

/* =========================================================================
   1. PROFILE VIEW (Evolved studentsweb/zim/profil.html)
   ========================================================================= */
export function ProfileView() {
  return (
    <div className="max-w-6xl mx-auto px-5 sm:px-8 py-12 sm:py-16 space-y-16">
      {/* Top Hero: Sticky Corner-Bracket Photo + Biodata Table */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
        {/* Corner-Bracket Portrait */}
        <div className="lg:col-span-4 max-w-xs mx-auto lg:mx-0 w-full lg:sticky lg:top-24">
          <div className="relative">
            <div className="aspect-[3/4] overflow-hidden border border-[var(--border)] bg-[var(--surface-2)]">
              <img
                src="/img/a1.jpg"
                alt="Nizam Fhamer Arafli"
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src = '/img/random4.jpg';
                }}
              />
            </div>

            {/* 4 Signature Corner Brackets */}
            <span className="pointer-events-none absolute -top-2 -left-2 w-6 h-6 border-t-2 border-l-2 border-teal-400" />
            <span className="pointer-events-none absolute -top-2 -right-2 w-6 h-6 border-t-2 border-r-2 border-teal-400" />
            <span className="pointer-events-none absolute -bottom-2 -left-2 w-6 h-6 border-b-2 border-l-2 border-teal-400" />
            <span className="pointer-events-none absolute -bottom-2 -right-2 w-6 h-6 border-b-2 border-r-2 border-teal-400" />

            {/* Floating Signature Badge */}
            <div className="absolute bottom-5 -left-3 bg-teal-400 text-slate-950 font-mono-code text-[11px] font-bold uppercase tracking-widest px-3.5 py-2 shadow-lg">
              Web Dev ✦
            </div>
          </div>
        </div>

        {/* Info + Authentic Biodata Table */}
        <div className="lg:col-span-8 space-y-6">
          <div className="space-y-2">
            <div className="font-mono-code text-xs uppercase tracking-[0.2em] text-teal-600 dark:text-teal-400">
              <span className="text-slate-400 dark:text-slate-600 mr-2">//</span>About Me
            </div>
            <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-slate-900 dark:text-white leading-none">
              Nizam F<span className="text-teal-500">.</span> Arafli
            </h1>
            <p className="font-mono-code text-xs sm:text-sm text-sky-600 dark:text-sky-400">
              // Web Developer, Hardware Tinkerer &amp; Self-Taught Pianist
            </p>
          </div>

          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed border-l-2 border-teal-500 pl-4 max-w-2xl">
            Seorang web developer yang suka bikin sistem nyata yang beneran kepake. Percaya bahwa
            kode yang rapi itu seni. Di luar layar editor, saya senang bongkar hardware, nyolder
            komponen, dan latihan piano otodidak.
          </p>

          {/* Biodata Table */}
          <div className="v2-card rounded-2xl px-5 py-2 overflow-x-auto">
            <table className="w-full font-mono-code text-xs sm:text-[13px] border-collapse">
              <tbody>
                {BIODATA_ROWS.map((row) => (
                  <tr
                    key={row.label}
                    className="border-b border-[var(--border)] last:border-b-0 hover:bg-teal-500/[0.04] transition-colors"
                  >
                    <td className="py-3.5 pr-3 text-slate-500 w-36 sm:w-44 align-top">
                      {row.label}
                    </td>
                    <td className="py-3.5 px-2 text-slate-500 align-top">:</td>
                    <td className="py-3.5 pl-2 text-slate-900 dark:text-slate-200 align-top">
                      {row.value}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Skills Grid (Evolved from studentsweb/zim) */}
      <section className="border-t border-[var(--border)] pt-12 space-y-6">
        <div className="space-y-1.5">
          <div className="font-mono-code text-xs uppercase tracking-[0.2em] text-teal-600 dark:text-teal-400">
            <span className="text-slate-400 dark:text-slate-600 mr-2">//</span>skills
          </div>
          <h2 className="font-display text-3xl font-extrabold text-slate-900 dark:text-white">
            Tech Stack &amp; Skills
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-5 v2-card rounded-2xl p-6">
          {PROFILE_SKILLS.map((s) => (
            <div key={s.name} className="space-y-2">
              <div className="flex justify-between font-mono-code text-xs">
                <span className="text-slate-700 dark:text-slate-300">{s.name}</span>
                <span className="text-teal-600 dark:text-teal-400 font-bold">{s.pct}%</span>
              </div>
              <div className="h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-sky-500 to-teal-400"
                  style={{ width: `${s.pct}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      <GitHubPulse />
    </div>
  );
}

/* =========================================================================
   2. PROJECTS VIEW
   ========================================================================= */
export function ProjectsView({ onSelectProject }: { onSelectProject: (p: ProjectItem) => void }) {
  return (
    <div className="max-w-6xl mx-auto px-5 sm:px-8 py-12 sm:py-16 space-y-10">
      <div className="space-y-2">
        <div className="font-mono-code text-xs uppercase tracking-[0.2em] text-teal-600 dark:text-teal-400">
          <span className="text-slate-400 dark:text-slate-600 mr-2">//</span>projects
        </div>
        <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-slate-900 dark:text-white">
          Karya &amp; Sistem Nyata
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 max-w-xl">
          Klik kartu mana pun buat melihat detail arsitektur, atau buka langsung link produksinya.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {PROJECTS.map((project) => (
          <div
            key={project.id}
            onClick={() => onSelectProject(project)}
            className="v2-card-hover rounded-2xl p-6 flex flex-col justify-between gap-5 cursor-pointer group"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between font-mono-code text-[11px]">
                <span className="px-2.5 py-0.5 border border-teal-500/35 bg-teal-500/10 text-teal-700 dark:text-teal-300">
                  {project.status}
                </span>
                <span className="text-slate-500">{project.year}</span>
              </div>

              {project.previewType === 'tools' && (
                <div className="rounded-xl bg-[#070b12] border border-slate-800 p-4 space-y-2 text-slate-200">
                  <div className="flex justify-between font-mono-code text-[10px] text-slate-400">
                    <span>tools.nimi.my.id</span>
                    <span className="text-teal-400">100% Client-Side</span>
                  </div>
                  <div className="grid grid-cols-3 gap-1.5 font-mono-code text-[10px]">
                    {['NimiDrop', 'Audio Cutter', 'Image Studio', 'PDF Toolkit', 'Watermark KTP', 'QR & WA'].map(
                      (t) => (
                        <div
                          key={t}
                          className="rounded bg-slate-900 border border-slate-800 px-2 py-1.5 truncate text-slate-300"
                        >
                          {t}
                        </div>
                      )
                    )}
                  </div>
                </div>
              )}

              {project.previewType === 'edge' && (
                <div className="rounded-xl bg-[#070b12] border border-slate-800 p-4 space-y-2 text-slate-200">
                  <div className="flex justify-between font-mono-code text-[10px] text-slate-400">
                    <span>e-learniz.my.id</span>
                    <span className="text-sky-400">Cloudflare Edge</span>
                  </div>
                  <div className="flex items-center gap-1.5 font-mono-code text-[10px]">
                    <div className="flex-1 rounded bg-slate-900 py-2 text-center">PWA</div>
                    <span className="text-slate-600">→</span>
                    <div className="flex-1 rounded bg-slate-900 border border-teal-500/35 text-teal-300 py-2 text-center">
                      Workers
                    </div>
                    <span className="text-slate-600">→</span>
                    <div className="flex-1 rounded bg-slate-900 py-2 text-center">D1 SQLite</div>
                  </div>
                </div>
              )}

              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white group-hover:text-teal-600 dark:group-hover:text-teal-400 transition-colors">
                    {project.name}
                  </h2>
                  <ArrowUpRight className="w-4 h-4 text-slate-400" />
                </div>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {project.summary}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[var(--border)]">
              <div className="flex flex-wrap gap-1.5">
                {project.stack.map((tech) => (
                  <span
                    key={tech}
                    className="font-mono-code text-[10px] px-2 py-0.5 v2-subtle text-slate-600 dark:text-slate-400"
                  >
                    {tech}
                  </span>
                ))}
              </div>
              {project.href && (
                <a
                  href={project.href}
                  target="_blank"
                  rel="noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="font-mono-code text-xs font-bold text-teal-600 dark:text-teal-400 hover:underline inline-flex items-center gap-1"
                >
                  <span>Buka</span>
                  <ExternalLink className="w-3 h-3" />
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
   3. GALLERY VIEW (All 16 Authentic Photos + Original Captions!)
   ========================================================================= */
export function GalleryView({ onSelectPhoto }: { onSelectPhoto: (item: GalleryItem) => void }) {
  const [filter, setFilter] = useState<'all' | GalleryItem['cat']>('all');

  const items = GALLERY_ITEMS.filter((g) => filter === 'all' || g.cat === filter);

  return (
    <div className="max-w-6xl mx-auto px-5 sm:px-8 py-12 sm:py-16 space-y-8">
      <div className="space-y-4">
        <div className="space-y-1.5">
          <div className="font-mono-code text-xs uppercase tracking-[0.2em] text-teal-600 dark:text-teal-400">
            <span className="text-slate-400 dark:text-slate-600 mr-2">//</span>Karya &amp; Momen
          </div>
          <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-slate-900 dark:text-white">
            Galeri
          </h1>
        </div>

        {/* Sharp Monospace Category Filters (signature studentsweb/zim) */}
        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: 'all', label: 'All' },
              { id: 'code', label: 'Code' },
              { id: 'music', label: 'Music' },
              { id: 'tech', label: 'Tech' },
              { id: 'random', label: 'Random' },
            ] as const
          ).map((btn) => {
            const active = filter === btn.id;
            return (
              <button
                key={btn.id}
                onClick={() => setFilter(btn.id)}
                className={`font-mono-code text-xs uppercase tracking-wider px-4 py-2 border transition-colors cursor-pointer ${
                  active
                    ? 'border-teal-500 text-teal-700 dark:text-teal-300 bg-teal-500/10 font-bold'
                    : 'border-[var(--border)] text-slate-600 dark:text-slate-400 hover:border-teal-500/50 hover:text-teal-500'
                }`}
              >
                {btn.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 4-Column Square Photo Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
        {items.map((item) => (
          <button
            key={item.src}
            onClick={() => onSelectPhoto(item)}
            className="group v2-card-hover text-left flex flex-col overflow-hidden cursor-pointer"
          >
            <div className="relative aspect-square w-full overflow-hidden bg-slate-900">
              <img
                src={item.src}
                alt={item.caption}
                loading="lazy"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-400"
              />
            </div>
            <div className="px-3.5 py-3 border-t border-[var(--border)] space-y-0.5">
              <div className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                {item.caption}
              </div>
              <div className="font-mono-code text-[11px] text-teal-600 dark:text-teal-400 truncate">
                // {item.file}
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

/* =========================================================================
   4. CONTACT VIEW + REAL LIVE SUPABASE GUESTBOOK (from studentsweb/zim!)
   ========================================================================= */
interface GuestbookMsg {
  id?: number;
  name: string;
  message: string;
  created_at: string;
}

export function ContactView() {
  const [name, setName] = useState(() => localStorage.getItem('short_name') || '');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const [messages, setMessages] = useState<GuestbookMsg[]>([]);
  const [loadingMsgs, setLoadingMsgs] = useState(true);

  const loadMessages = async () => {
    try {
      const res = await fetch(
        `${SUPABASE_GUESTBOOK.url}/rest/v1/messages?select=*&order=created_at.desc`,
        {
          headers: {
            apikey: SUPABASE_GUESTBOOK.anonKey,
            Authorization: `Bearer ${SUPABASE_GUESTBOOK.anonKey}`,
          },
        }
      );
      if (!res.ok) throw new Error('Failed');
      const data = (await res.json()) as GuestbookMsg[];
      setMessages(Array.isArray(data) ? data : []);
    } catch {
      setMessages([]);
    } finally {
      setLoadingMsgs(false);
    }
  };

  useEffect(() => {
    loadMessages();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !message.trim()) return;
    setSending(true);
    setError('');

    try {
      const res = await fetch(`${SUPABASE_GUESTBOOK.url}/rest/v1/messages`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          apikey: SUPABASE_GUESTBOOK.anonKey,
          Authorization: `Bearer ${SUPABASE_GUESTBOOK.anonKey}`,
          Prefer: 'return=minimal',
        },
        body: JSON.stringify({ name: name.trim(), message: message.trim() }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      setSent(true);
      setMessage('');
      loadMessages();
      setTimeout(() => setSent(false), 4000);
    } catch {
      setError('Gagal mengirim pesan, coba lagi bentar ya.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-5 sm:px-8 py-12 sm:py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
      {/* Left: Contact Channels */}
      <div className="lg:col-span-5 space-y-6">
        <div className="space-y-2">
          <div className="font-mono-code text-xs uppercase tracking-[0.2em] text-teal-600 dark:text-teal-400">
            <span className="text-slate-400 dark:text-slate-600 mr-2">//</span>Contact Me
          </div>
          <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-slate-900 dark:text-white leading-tight">
            Tinggalkan pesan<span className="text-teal-500">.</span>
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            Tinggalkan komentar, saran, atau hubungi langsung kalau butuh bantuan project &amp;
            diskusi tech.
          </p>
        </div>

        <div className="space-y-2.5">
          {[
            { label: 'Email', val: 'nizzcuy@gmail.com', href: 'mailto:nizzcuy@gmail.com', icon: Mail },
            {
              label: 'WhatsApp',
              val: '+62 838-5108-8843',
              href: 'https://wa.me/6283851088843',
              icon: MessageCircle,
            },
            {
              label: 'Instagram',
              val: '@zammanzim',
              href: 'https://instagram.com/zammanzim',
              icon: AtSign,
            },
            {
              label: 'GitHub',
              val: 'github.com/zammanzim',
              href: 'https://github.com/zammanzim',
              icon: GitBranch,
            },
            {
              label: 'Nimi Tools',
              val: 'tools.nimi.my.id',
              href: 'https://tools.nimi.my.id',
              icon: Wrench,
            },
            {
              label: 'E-Learniz LMS',
              val: 'e-learniz.my.id',
              href: 'https://e-learniz.my.id',
              icon: ExternalLink,
            },
          ].map((ch) => {
            const Icon = ch.icon;
            return (
              <a
                key={ch.label}
                href={ch.href}
                target="_blank"
                rel="noreferrer"
                className="v2-card-hover rounded-xl px-4 py-3 flex items-center justify-between gap-3 group"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-lg v2-subtle flex items-center justify-center text-teal-600 dark:text-teal-400 shrink-0">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="font-mono-code text-[10px] uppercase text-slate-500">
                      {ch.label}
                    </div>
                    <div className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                      {ch.val}
                    </div>
                  </div>
                </div>
                <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-teal-400 shrink-0" />
              </a>
            );
          })}
        </div>
      </div>

      {/* Right: Supabase Guestbook Form + Incoming Messages */}
      <div className="lg:col-span-7 space-y-5">
        <form onSubmit={handleSubmit} className="v2-card rounded-2xl p-6 space-y-4">
          <div className="font-mono-code text-xs text-teal-600 dark:text-teal-400">
            $ send_message --to=nizam
          </div>

          <div className="space-y-1.5">
            <label className="font-mono-code text-xs text-slate-500">
              Nama <span className="text-teal-500">*</span>
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                localStorage.setItem('short_name', e.target.value);
              }}
              placeholder="Nama panggilan lu..."
              className="w-full v2-subtle rounded-xl px-4 py-3 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-teal-500"
            />
          </div>

          <div className="space-y-1.5">
            <label className="font-mono-code text-xs text-slate-500">
              Pesan <span className="text-teal-500">*</span>
            </label>
            <textarea
              rows={3}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Haiii Nizammm..."
              className="w-full v2-subtle rounded-xl px-4 py-3 text-sm text-slate-900 dark:text-white resize-none focus:outline-none focus:border-teal-500"
            />
          </div>

          {error && <p className="text-xs text-rose-400 font-mono-code">{error}</p>}
          {sent && (
            <div className="flex items-center gap-2 text-xs text-teal-500 font-mono-code">
              <CheckCircle2 className="w-4 h-4" />
              <span>Pesan terkirim ke guestbook!</span>
            </div>
          )}

          <button
            type="submit"
            disabled={sending}
            className="btn-chamfer w-full bg-teal-500 hover:bg-teal-400 text-slate-950 font-mono-code text-xs font-bold uppercase tracking-wider py-3.5 inline-flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            <span>{sending ? 'Mengirim...' : 'Kirim Pesan →'}</span>
          </button>
        </form>

        {/* Incoming Guestbook Messages (Live Supabase) */}
        <div className="v2-card rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <span className="font-mono-code text-xs text-teal-600 dark:text-teal-400">
              $ incoming_messages --all
            </span>
            <span className="font-mono-code text-[11px] text-slate-500">
              {messages.length} pesan
            </span>
          </div>

          {loadingMsgs ? (
            <div className="font-mono-code text-xs text-slate-500 py-4">Memuat pesan...</div>
          ) : messages.length === 0 ? (
            <div className="font-mono-code text-xs text-slate-500 py-4">// Belum ada pesan.</div>
          ) : (
            <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
              {messages.map((m, idx) => (
                <div
                  key={m.id ?? idx}
                  className="v2-subtle rounded-xl p-4 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2 font-mono-code text-[11px]">
                    <span className="font-bold text-teal-600 dark:text-teal-400">{m.name}</span>
                    <span className="text-slate-500">
                      {new Date(m.created_at).toLocaleString('id-ID', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed break-words">
                    {m.message}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
