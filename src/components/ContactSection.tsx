import { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  AtSign,
  CheckCircle2,
  GitBranch,
  Mail,
  MessageCircle,
  Pin,
  Send,
  Wrench,
} from 'lucide-react';
import { SUPABASE_GUESTBOOK } from '../data/portfolio';

interface GuestbookMsg {
  id?: number;
  name: string;
  message: string;
  created_at: string;
}

const NOTE_TINTS = [
  'bg-amber-50/75 dark:bg-amber-500/10 border-amber-200/70 dark:border-amber-400/20',
  'bg-sky-50/75 dark:bg-sky-500/10 border-sky-200/70 dark:border-sky-400/20',
  'bg-emerald-50/75 dark:bg-emerald-500/10 border-emerald-200/70 dark:border-emerald-400/20',
  'bg-rose-50/75 dark:bg-rose-500/10 border-rose-200/70 dark:border-rose-400/20',
  'bg-violet-50/75 dark:bg-violet-500/10 border-violet-200/70 dark:border-violet-400/20',
];

export function ContactSection() {
  // Left column direct WA form
  const [waName, setWaName] = useState('');
  const [waMsg, setWaMsg] = useState('');

  // Right column live Supabase Guestbook
  const [gbName, setGbName] = useState(() => localStorage.getItem('short_name') || '');
  const [gbMsg, setGbMsg] = useState('');
  const [posting, setPosting] = useState(false);
  const [posted, setPosted] = useState(false);
  const [gbError, setGbError] = useState('');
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

  const handleWaSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!waName.trim() || !waMsg.trim()) return;
    const text = encodeURIComponent(`Halo Nizam! Saya ${waName.trim()}.\n\n${waMsg.trim()}`);
    window.open(`https://wa.me/6283851088843?text=${text}`, '_blank');
    setWaName('');
    setWaMsg('');
  };

  const handleGuestbookSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!gbName.trim() || !gbMsg.trim()) return;
    setPosting(true);
    setGbError('');
    try {
      const res = await fetch(`${SUPABASE_GUESTBOOK.url}/rest/v1/messages`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          apikey: SUPABASE_GUESTBOOK.anonKey,
          Authorization: `Bearer ${SUPABASE_GUESTBOOK.anonKey}`,
          Prefer: 'return=minimal',
        },
        body: JSON.stringify({ name: gbName.trim(), message: gbMsg.trim() }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setPosted(true);
      setGbMsg('');
      loadMessages();
      setTimeout(() => setPosted(false), 3500);
    } catch {
      setGbError('Gagal mengirim ke buku tamu, coba lagi sebentar ya.');
    } finally {
      setPosting(false);
    }
  };

  return (
    <section
      id="contact"
      className="max-w-6xl mx-auto px-5 sm:px-8 py-16 sm:py-24 border-t border-[var(--border)] space-y-10"
    >
      {/* Centered Header (ekizr.com pattern) */}
      <div className="text-center max-w-2xl mx-auto space-y-2.5">
        <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight bg-gradient-to-r from-indigo-600 via-sky-500 to-teal-500 dark:from-indigo-400 dark:via-sky-400 dark:to-teal-300 bg-clip-text text-transparent">
          Hubungi &amp; Buku Tamu
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
          Mau diskusi project web, konsultasi oprek hardware, atau sekadar nitip jejak santai di
          buku tamu? Gas langsung!
        </p>
      </div>

      {/* 2-Column Rich Layout (exact ekizr.com pairing!) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: Direct Contact Form + Connect With Me Social Grid */}
        <div className="lg:col-span-5 gp-card rounded-[32px] p-6 space-y-6">
          <form onSubmit={handleWaSubmit} className="space-y-4">
            <div>
              <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">
                Hubungi Langsung
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Pesan di sini langsung diteruskan ke WhatsApp pribadi gw.
              </p>
            </div>

            <input
              type="text"
              required
              value={waName}
              onChange={(e) => setWaName(e.target.value)}
              placeholder="Nama Anda"
              className="w-full gp-soft rounded-2xl px-4 py-3 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-indigo-400"
            />

            <textarea
              rows={3}
              required
              value={waMsg}
              onChange={(e) => setWaMsg(e.target.value)}
              placeholder="Tulis pesan atau ide diskusi..."
              className="w-full gp-soft rounded-2xl px-4 py-3 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 resize-none focus:outline-none focus:border-indigo-400"
            />

            <button
              type="submit"
              className="gp-btn w-full py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs sm:text-sm font-bold border-b-2 border-indigo-800 inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>Kirim via WhatsApp</span>
            </button>
          </form>

          {/* Nested Connect With Me Social Tiles (ekizr.com pattern) */}
          <div className="pt-5 border-t border-[var(--border)] space-y-3">
            <div className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
              Connect With Me
            </div>

            <a
              href="https://tools.nimi.my.id"
              className="gp-btn flex items-center justify-between gap-3 rounded-2xl p-3.5 bg-indigo-50 dark:bg-indigo-500/15 border border-indigo-200/80 dark:border-indigo-400/25 group"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                  <Wrench className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-extrabold text-slate-900 dark:text-white">
                    Nimi Tools Hub
                  </div>
                  <div className="text-[11px] text-slate-500 truncate">tools.nimi.my.id</div>
                </div>
              </div>
              <ArrowUpRight className="w-4 h-4 text-indigo-500 shrink-0" />
            </a>

            <div className="grid grid-cols-2 gap-2.5">
              {[
                {
                  name: 'WhatsApp',
                  sub: '+62 838-5108...',
                  href: 'https://wa.me/6283851088843',
                  icon: MessageCircle,
                  tint: 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-300',
                },
                {
                  name: 'Instagram',
                  sub: '@zammanzim',
                  href: 'https://instagram.com/zammanzim',
                  icon: AtSign,
                  tint: 'bg-rose-50 dark:bg-rose-500/15 text-rose-600 dark:text-rose-300',
                },
                {
                  name: 'GitHub',
                  sub: '@zammanzim',
                  href: 'https://github.com/zammanzim',
                  icon: GitBranch,
                  tint: 'bg-slate-100 dark:bg-slate-700/60 text-slate-700 dark:text-slate-200',
                },
                {
                  name: 'Email',
                  sub: 'nizzcuy@gmail',
                  href: 'mailto:nizzcuy@gmail.com',
                  icon: Mail,
                  tint: 'bg-sky-50 dark:bg-sky-500/15 text-sky-600 dark:text-sky-300',
                },
              ].map((s) => {
                const Icon = s.icon;
                return (
                  <a
                    key={s.name}
                    href={s.href}
                    target="_blank"
                    rel="noreferrer"
                    className="gp-soft rounded-2xl p-3 flex items-center gap-2.5 hover:border-indigo-400/50 transition-colors"
                  >
                    <div
                      className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${s.tint}`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate">
                        {s.name}
                      </div>
                      <div className="text-[10px] text-slate-500 truncate">{s.sub}</div>
                    </div>
                  </a>
                );
              })}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Live Supabase Guestbook Wall with Pinned Owner Note! */}
        <div className="lg:col-span-7 gp-card rounded-[32px] p-6 space-y-5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">
                Buku Tamu <span className="text-indigo-500">({messages.length})</span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Titip jejak santai, sapaan, atau request fitur tools baru!
              </p>
            </div>
            <span className="font-hand text-base font-bold text-rose-500 dark:text-rose-400">
              mampir yuk ✍️
            </span>
          </div>

          <form onSubmit={handleGuestbookSubmit} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
              <input
                type="text"
                required
                value={gbName}
                onChange={(e) => {
                  setGbName(e.target.value);
                  localStorage.setItem('short_name', e.target.value);
                }}
                placeholder="Nama panggilan *"
                className="sm:col-span-5 gp-soft rounded-2xl px-4 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-indigo-400"
              />
              <input
                type="text"
                required
                value={gbMsg}
                onChange={(e) => setGbMsg(e.target.value)}
                placeholder="Tulis catatan buat Nizam *"
                className="sm:col-span-7 gp-soft rounded-2xl px-4 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-indigo-400"
              />
            </div>

            {gbError && <p className="text-xs text-rose-500">{gbError}</p>}
            {posted && (
              <p className="text-xs text-emerald-600 dark:text-emerald-400 inline-flex items-center gap-1.5 font-semibold">
                <CheckCircle2 className="w-4 h-4" />
                Catatan lu udah nempel di buku tamu!
              </p>
            )}

            <button
              type="submit"
              disabled={posting}
              className="gp-btn w-full py-2.5 rounded-2xl bg-slate-900 dark:bg-white text-white dark:text-slate-950 text-xs sm:text-sm font-bold disabled:opacity-50 cursor-pointer"
            >
              {posting ? 'Menempelkan catatan...' : 'Tempel ke Buku Tamu'}
            </button>
          </form>

          {/* Feed with Pinned Owner Comment + Live Supabase Messages */}
          <div className="space-y-3 max-h-[430px] overflow-y-auto pr-1 pt-1">
            {/* Pinned Admin Note (ekizr.com signature!) */}
            <div className="rounded-2xl p-4 bg-indigo-50/90 dark:bg-indigo-500/15 border border-indigo-200 dark:border-indigo-400/30 space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-indigo-600 text-white text-[10px] font-bold">
                    <Pin className="w-2.5 h-2.5" /> PINNED
                  </span>
                  <span className="font-extrabold text-slate-900 dark:text-white">
                    Nizam (Owner)
                  </span>
                </div>
                <span className="text-[11px] text-slate-500">nimi.my.id</span>
              </div>
              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                Makasih udah mampir! Kalau butuh alat convert gambar, potong audio, olah PDF, atau
                kirim file HP ↔ Laptop, cobain juga tools buatan gw di{' '}
                <a
                  href="https://tools.nimi.my.id"
                  className="font-bold text-indigo-600 dark:text-indigo-300 underline underline-offset-2"
                >
                  tools.nimi.my.id
                </a>{' '}
                ya 🙌
              </p>
            </div>

            {loadingMsgs ? (
              <div className="text-center py-6 text-xs text-slate-400">Memuat buku tamu...</div>
            ) : messages.length === 0 ? (
              <div className="text-center py-6 text-xs text-slate-400">
                Belum ada catatan — jadilah yang pertama nulis!
              </div>
            ) : (
              messages.map((m, idx) => (
                <div
                  key={m.id ?? idx}
                  className={`rounded-2xl p-4 border space-y-1.5 ${
                    NOTE_TINTS[idx % NOTE_TINTS.length]
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-extrabold text-slate-900 dark:text-white">{m.name}</span>
                    <span className="text-[11px] text-slate-500">
                      {new Date(m.created_at).toLocaleDateString('id-ID', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed break-words">
                    {m.message}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
