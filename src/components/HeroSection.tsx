import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowUpRight,
  AtSign,
  Clock,
  GitBranch,
  Mail,
  MessageCircle,
  Sparkles,
} from 'lucide-react';
import { HERO_MOODS, TYPED_ROLES } from '../data/portfolio';

interface HeroSectionProps {
  onJumpShowcase: (tab?: number) => void;
  onJumpContact: () => void;
}

export function HeroSection({ onJumpShowcase, onJumpContact }: HeroSectionProps) {
  const [typedText, setTypedText] = useState('');
  const [roleIdx, setRoleIdx] = useState(0);
  const [deleting, setDeleting] = useState(false);
  const [moodIdx, setMoodIdx] = useState(0);
  const [clock, setClock] = useState('');
  const [highFives, setHighFives] = useState(() => {
    const saved = Number(localStorage.getItem('nimi_tos_count') || '0');
    return Number.isFinite(saved) && saved > 0 ? saved : 24;
  });
  const [justTossed, setJustTossed] = useState(false);

  useEffect(() => {
    const updateClock = () => {
      setClock(
        new Date().toLocaleTimeString('id-ID', {
          hour: '2-digit',
          minute: '2-digit',
          timeZone: 'Asia/Jakarta',
        })
      );
    };
    updateClock();
    const id = setInterval(updateClock, 15000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const current = TYPED_ROLES[roleIdx];
    const speed = deleting ? 40 : 75;
    const timer = setTimeout(() => {
      if (!deleting) {
        const next = current.slice(0, typedText.length + 1);
        setTypedText(next);
        if (next === current) setTimeout(() => setDeleting(true), 1700);
      } else {
        const next = current.slice(0, typedText.length - 1);
        setTypedText(next);
        if (next === '') {
          setDeleting(false);
          setRoleIdx((i) => (i + 1) % TYPED_ROLES.length);
        }
      }
    }, speed);
    return () => clearTimeout(timer);
  }, [typedText, deleting, roleIdx]);

  const handleTos = () => {
    const next = highFives + 1;
    setHighFives(next);
    localStorage.setItem('nimi_tos_count', String(next));
    setJustTossed(true);
    setTimeout(() => setJustTossed(false), 500);
  };

  const mood = HERO_MOODS[moodIdx];

  return (
    <section
      id="home"
      className="max-w-6xl mx-auto px-5 sm:px-8 pt-10 sm:pt-16 pb-16 sm:pb-24 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center"
    >
      {/* Left Column — ekizr.com clear hierarchy in Gentle Playful packaging */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="lg:col-span-7 space-y-6"
      >
        {/* Playful yet gentle clickable Mood Pill */}
        <button
          onClick={() => setMoodIdx((m) => (m + 1) % HERO_MOODS.length)}
          className={`gp-btn inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold border cursor-pointer ${mood.pillBg}`}
          title="Klik buat ganti mood!"
        >
          <span>{mood.emoji}</span>
          <span>{mood.text}</span>
          <span className="opacity-55 text-[10px]">• klik</span>
        </button>

        {/* Big Clean Stacked Headline */}
        <div className="space-y-2">
          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight leading-[1.06] text-slate-900 dark:text-white">
            Halo, saya
            <br />
            <span className="bg-gradient-to-r from-indigo-600 via-sky-500 to-teal-500 dark:from-indigo-400 dark:via-sky-400 dark:to-teal-300 bg-clip-text text-transparent">
              Nizam F. Arafli
            </span>
          </h1>

          {/* Smooth Typed Role */}
          <div className="text-base sm:text-lg font-semibold text-slate-600 dark:text-slate-300 h-7 flex items-center">
            <span>{typedText}</span>
            <span className="inline-block w-0.5 h-5 bg-indigo-500 ml-1 animate-soft-cursor" />
          </div>
        </div>

        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed max-w-xl">
          Membangun aplikasi web yang cepat dan kepake setiap hari, ngoprek perangkat keras sampai
          paham cara kerjanya, serta main piano di sela waktu luang. Ruang santai buat nyimpen
          karya, momen, dan buku tamu.
        </p>

        {/* 4 Gentle Topic Pills (ekizr.com hero pills pattern) */}
        <div className="flex flex-wrap gap-2">
          {['React & TypeScript', 'Cloudflare Workers', 'Hardware & ESP32', 'Piano Otodidak'].map(
            (pill) => (
              <span
                key={pill}
                className="px-3.5 py-1.5 rounded-full text-xs font-semibold gp-card text-slate-700 dark:text-slate-300"
              >
                {pill}
              </span>
            )
          )}
        </div>

        {/* CTA Buttons + Gentle High-Five Micro-Toy */}
        <div className="flex flex-wrap items-center gap-3 pt-1">
          <button
            onClick={() => onJumpShowcase(0)}
            className="gp-btn inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs sm:text-sm font-bold shadow-[0_6px_18px_-4px_rgba(79,70,229,0.5)] border-b-2 border-indigo-800 cursor-pointer"
          >
            <span>Lihat Showcase</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>

          <button
            onClick={onJumpContact}
            className="gp-btn inline-flex items-center gap-2 px-5 py-3 rounded-2xl gp-card text-slate-800 dark:text-slate-100 text-xs sm:text-sm font-bold hover:border-indigo-400/50 cursor-pointer"
          >
            <Mail className="w-4 h-4 text-indigo-500" />
            <span>Hubungi Saya</span>
          </button>

          <button
            onClick={handleTos}
            className={`gp-btn inline-flex items-center gap-1.5 px-4 py-3 rounded-2xl text-xs sm:text-sm font-bold border cursor-pointer ${
              justTossed
                ? 'bg-amber-100 dark:bg-amber-500/25 border-amber-300 text-amber-800 dark:text-amber-200 scale-105'
                : 'bg-amber-50/90 dark:bg-amber-500/10 border-amber-200/80 dark:border-amber-400/20 text-amber-800 dark:text-amber-300'
            }`}
            title="Kasih tos buat Nizam!"
          >
            <span>✋</span>
            <span>Tos ({highFives})</span>
          </button>
        </div>

        {/* Social Icon Tiles */}
        <div className="flex items-center gap-2.5 pt-1">
          {[
            { icon: GitBranch, href: 'https://github.com/zammanzim', label: 'GitHub' },
            { icon: AtSign, href: 'https://instagram.com/zammanzim', label: 'Instagram' },
            { icon: MessageCircle, href: 'https://wa.me/6283851088843', label: 'WhatsApp' },
          ].map((soc) => {
            const Icon = soc.icon;
            return (
              <a
                key={soc.label}
                href={soc.href}
                target="_blank"
                rel="noreferrer"
                aria-label={soc.label}
                title={soc.label}
                className="gp-btn w-10 h-10 rounded-xl gp-card flex items-center justify-center text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 hover:border-indigo-400/50"
              >
                <Icon className="w-4 h-4" />
              </a>
            );
          })}
        </div>
      </motion.div>

      {/* Right Column — Warm Visual Scrapbook & Live Identity Collage */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
        className="lg:col-span-5"
      >
        <div className="gp-card rounded-[32px] p-5 sm:p-6 space-y-5 relative">
          {/* Top Mini Header */}
          <div className="flex items-center justify-between text-xs">
            <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-500/15 px-3 py-1 rounded-full">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              Online di Cipatat
            </span>
            <span className="font-mono-code text-slate-500 inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              {clock || '--:--'} WIB
            </span>
          </div>

          {/* Main Portrait Frame + 2 Gentle Peeking Polaroids */}
          <div className="grid grid-cols-12 gap-3 items-stretch">
            <div className="col-span-7 rounded-2xl overflow-hidden bg-slate-100 dark:bg-slate-800 aspect-[4/5] relative shadow-sm">
              <img
                src="/img/a1.jpg"
                alt="Nizam Fhamer Arafli"
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src = '/img/random4.jpg';
                }}
              />
              <div className="absolute bottom-2.5 inset-x-2.5 rounded-xl bg-white/90 dark:bg-slate-900/90 backdrop-blur-sm px-3 py-2 text-center shadow-sm">
                <div className="text-xs font-bold text-slate-900 dark:text-white">Nizam</div>
                <div className="text-[10px] text-slate-500 font-mono-code">@zammanzim</div>
              </div>
            </div>

            <div className="col-span-5 flex flex-col gap-3">
              <button
                onClick={() => onJumpShowcase(1)}
                className="group flex-1 rounded-2xl p-1.5 pb-2.5 bg-white dark:bg-slate-800/90 border border-[var(--border)] shadow-sm rotate-1 hover:rotate-0 transition-transform cursor-pointer text-left"
              >
                <div className="w-full h-24 rounded-xl overflow-hidden mb-1.5">
                  <img
                    src="/img/music.jpeg"
                    alt="Pyano"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="font-hand text-sm font-bold text-center text-slate-700 dark:text-slate-200 leading-none">
                  pyano 🎹
                </div>
              </button>

              <button
                onClick={() => onJumpShowcase(1)}
                className="group flex-1 rounded-2xl p-1.5 pb-2.5 bg-white dark:bg-slate-800/90 border border-[var(--border)] shadow-sm -rotate-1 hover:rotate-0 transition-transform cursor-pointer text-left"
              >
                <div className="w-full h-24 rounded-xl overflow-hidden mb-1.5">
                  <img
                    src="/img/tech1.jpg"
                    alt="Bongkar laptop"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="font-hand text-sm font-bold text-center text-slate-700 dark:text-slate-200 leading-none">
                  bongkar laptop 🔧
                </div>
              </button>
            </div>
          </div>

          {/* Bottom Quick Link Strip to tools.nimi.my.id */}
          <a
            href="https://tools.nimi.my.id"
            className="flex items-center justify-between gap-3 rounded-2xl p-3.5 bg-gradient-to-r from-indigo-50 via-sky-50 to-teal-50 dark:from-indigo-500/12 dark:via-sky-500/10 dark:to-teal-500/12 border border-indigo-200/60 dark:border-indigo-400/20 hover:border-indigo-400/60 transition-colors group"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-white dark:bg-slate-900 flex items-center justify-center text-indigo-600 dark:text-indigo-400 shadow-xs shrink-0">
                <Sparkles className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                  Nimi Tools (tools.nimi.my.id)
                </div>
                <div className="text-[11px] text-slate-600 dark:text-slate-400 truncate">
                  6+ alat harian lokal: P2P Drop, Audio, Image, PDF
                </div>
              </div>
            </div>
            <ArrowUpRight className="w-4 h-4 text-indigo-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform shrink-0" />
          </a>
        </div>
      </motion.div>
    </section>
  );
}
