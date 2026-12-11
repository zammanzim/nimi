import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, AtSign, GitBranch, Mail, MessageCircle } from 'lucide-react';
import { HERO_MOODS, TYPED_ROLES } from '../data/portfolio';

interface HeroSectionProps {
  onJumpSection: (id: string) => void;
}

export function HeroSection({ onJumpSection }: HeroSectionProps) {
  const [typedText, setTypedText] = useState('');
  const [roleIdx, setRoleIdx] = useState(0);
  const [deleting, setDeleting] = useState(false);
  const [moodIdx, setMoodIdx] = useState(0);
  const [highFives, setHighFives] = useState(() => {
    const saved = Number(localStorage.getItem('nimi_tos_count') || '0');
    return Number.isFinite(saved) && saved > 0 ? saved : 24;
  });
  const [justTossed, setJustTossed] = useState(false);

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
    setTimeout(() => setJustTossed(false), 450);
  };

  const mood = HERO_MOODS[moodIdx];

  return (
    <section
      id="home"
      className="max-w-6xl mx-auto px-5 sm:px-8 pt-10 sm:pt-16 pb-16 sm:pb-24 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center"
    >
      {/* Left Column */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="lg:col-span-7 space-y-6"
      >
        <button
          onClick={() => setMoodIdx((m) => (m + 1) % HERO_MOODS.length)}
          className={`gp-btn inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold border cursor-pointer ${mood.pillBg}`}
          title="Klik buat ganti mood!"
        >
          <span>{mood.emoji}</span>
          <span>{mood.text}</span>
          <span className="opacity-55 text-[10px]">• klik</span>
        </button>

        <div className="space-y-2">
          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight leading-[1.06] text-slate-900 dark:text-white">
            Halo, saya
            <br />
            <span className="bg-gradient-to-r from-indigo-600 via-sky-500 to-teal-500 dark:from-indigo-400 dark:via-sky-400 dark:to-teal-300 bg-clip-text text-transparent">
              Nizam F. Arafli
            </span>
          </h1>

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

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <button
            onClick={() => onJumpSection('projects')}
            className="gp-btn inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs sm:text-sm font-bold shadow-[0_6px_18px_-4px_rgba(79,70,229,0.5)] border-b-2 border-indigo-800 cursor-pointer"
          >
            <span>Lihat Karya</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>

          <button
            onClick={() => onJumpSection('contact')}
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

      {/* Right Column — Clean, Uncluttered Framed Portrait (NO clock, NO shortcut clutter!) */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
        className="lg:col-span-5 flex justify-center lg:justify-end"
      >
        <div className="relative w-full max-w-[350px]">
          {/* Soft pastel offset backing card for gentle playful depth */}
          <div
            aria-hidden="true"
            className="absolute inset-0 translate-x-3 translate-y-3 rounded-[32px] bg-gradient-to-br from-indigo-200/70 via-sky-200/60 to-rose-200/60 dark:from-indigo-500/20 dark:via-sky-500/15 dark:to-rose-500/15 -z-10"
          />

          <div className="gp-card rounded-[32px] p-3.5 pb-5 space-y-3.5">
            <div className="aspect-[4/5] rounded-[22px] overflow-hidden bg-slate-100 dark:bg-slate-800">
              <img
                src="/img/a1.jpg"
                alt="Nizam Fhamer Arafli"
                className="w-full h-full object-cover object-top"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src = '/img/random4.jpg';
                }}
              />
            </div>

            <div className="px-2 flex items-center justify-between gap-2">
              <div>
                <div className="font-hand text-xl font-bold text-slate-900 dark:text-white leading-none">
                  Nizam F. Arafli
                </div>
                <div className="text-[11px] font-mono-code text-slate-500 mt-1">
                  @zammanzim • Bandung Barat
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300">
                XI RPL
              </span>
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
