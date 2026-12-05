import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  AtSign,
  FileText,
  GitBranch,
  Image as ImageIcon,
  Mail,
  MessageCircle,
  Radio,
  Scissors,
  ShieldCheck,
} from 'lucide-react';
import { GlassCard } from '../components/glass/GlassCard';
import { SELECTED_PROJECTS } from '../data/portfolio';

const PINNED_TOOLS = [
  {
    slug: 'audio-cutter',
    name: 'Audio Cutter',
    sub: 'Potong lagu & fade',
    icon: Scissors,
    color: 'from-violet-400 to-purple-600',
  },
  {
    slug: 'image-studio',
    name: 'Image Studio',
    sub: 'WebP & kompres',
    icon: ImageIcon,
    color: 'from-fuchsia-400 to-pink-600',
  },
  {
    slug: 'pdf-toolkit',
    name: 'PDF Toolkit',
    sub: 'Gabung & pisah PDF',
    icon: FileText,
    color: 'from-sky-400 to-indigo-600',
  },
  {
    slug: 'ktp-watermark',
    name: 'Watermark KTP',
    sub: 'Stempel aman lokal',
    icon: ShieldCheck,
    color: 'from-emerald-400 to-teal-600',
  },
];

export function PortfolioHome() {
  const navigate = useNavigate();
  const [quickPin, setQuickPin] = useState('');

  const handleQuickDrop = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = quickPin.trim().toUpperCase();
    if (cleaned) {
      navigate(`/tools/nimi-drop?room=${encodeURIComponent(cleaned)}`);
    } else {
      navigate('/tools/nimi-drop');
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-6 pb-32 space-y-6">
      {/* 1. Simple Personal Intro + Quick NimiDrop Bento */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
        <GlassCard className="md:col-span-7 p-6 sm:p-7 flex flex-col justify-between space-y-5">
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <img
                src="/img/a1.jpg"
                alt="Nizam"
                className="w-16 h-16 rounded-2xl object-cover border border-white/20 shrink-0"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src = '/img/random4.jpg';
                }}
              />
              <div>
                <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white">
                  Nizam F. Arafli
                </h1>
                <p className="text-xs sm:text-sm text-cyan-300/90 font-medium">
                  Web Dev • Hardware Tinkerer • Piano
                </p>
              </div>
            </div>

            <p className="text-sm text-slate-300 leading-relaxed">
              Suka bikin aplikasi web yang simpel dan kepake, ngoprek elektronik, sama main piano pas senggang. Sekalian gw jadikan domain ini tempat naruh kumpulan <span className="text-white font-medium">tools harian pribadi</span> biar gampang diakses dari mana aja.
            </p>
          </div>

          {/* Minimal Social Links */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <a
              href="https://wa.me/6283851088843"
              target="_blank"
              rel="noreferrer"
              className="ios-pill-btn rounded-xl px-3.5 py-2 text-xs font-semibold text-emerald-300 flex items-center gap-1.5 hover:border-white/30 transition-colors"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>WhatsApp</span>
            </a>
            <a
              href="https://github.com/zammanzim"
              target="_blank"
              rel="noreferrer"
              className="ios-pill-btn rounded-xl px-3.5 py-2 text-xs font-semibold text-slate-200 flex items-center gap-1.5 hover:border-white/30 transition-colors"
            >
              <GitBranch className="w-3.5 h-3.5" />
              <span>GitHub</span>
            </a>
            <a
              href="https://instagram.com/zammanzim"
              target="_blank"
              rel="noreferrer"
              className="ios-pill-btn rounded-xl px-3.5 py-2 text-xs font-semibold text-pink-200 flex items-center gap-1.5 hover:border-white/30 transition-colors"
            >
              <AtSign className="w-3.5 h-3.5" />
              <span>zammanzim</span>
            </a>
            <a
              href="mailto:nizzcuy@gmail.com"
              className="ios-pill-btn rounded-xl px-3.5 py-2 text-xs font-semibold text-cyan-200 flex items-center gap-1.5 hover:border-white/30 transition-colors"
            >
              <Mail className="w-3.5 h-3.5" />
              <span>Email</span>
            </a>
          </div>
        </GlassCard>

        {/* Right: Quick NimiDrop Control Center Widget */}
        <GlassCard delay={0.05} className="md:col-span-5 p-6 flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center text-white shadow-md">
                <Radio className="w-5 h-5" />
              </div>
              <span className="ios-well px-2.5 py-1 rounded-full text-[11px] font-mono text-cyan-300">
                P2P Transfer
              </span>
            </div>
            <div className="pt-1">
              <h2 className="text-base font-bold text-white">NimiDrop Cepat</h2>
              <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">
                Kirim file atau teks HP ↔ Laptop langsung lewat kode room 4 digit tanpa login.
              </p>
            </div>
          </div>

          <form onSubmit={handleQuickDrop} className="space-y-2">
            <input
              type="text"
              maxLength={6}
              value={quickPin}
              onChange={(e) => setQuickPin(e.target.value)}
              placeholder="Kode 4 digit (opsional)..."
              className="w-full ios-well rounded-xl px-3.5 py-2.5 text-xs font-mono uppercase text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400/50"
            />
            <button
              type="submit"
              className="w-full ios-accent-btn rounded-xl py-2.5 text-xs font-bold text-white cursor-pointer"
            >
              {quickPin.trim() ? 'Gabung Room' : 'Buka NimiDrop'}
            </button>
          </form>
        </GlassCard>
      </div>

      {/* 2. Pinned Personal Tools */}
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-sm font-bold text-slate-200">Tools Sering Dipakai</h2>
          <button
            onClick={() => navigate('/tools')}
            className="text-xs font-semibold text-cyan-300 hover:text-cyan-200 flex items-center gap-1 cursor-pointer"
          >
            <span>Semua Tools (6)</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {PINNED_TOOLS.map((tool, i) => {
            const Icon = tool.icon;
            return (
              <GlassCard
                key={tool.slug}
                delay={0.08 + i * 0.03}
                onClick={() => navigate(`/tools/${tool.slug}`)}
                className="p-4 flex flex-col justify-between gap-3 group"
              >
                <div
                  className={`w-9 h-9 rounded-xl bg-gradient-to-br ${tool.color} flex items-center justify-center text-white shadow-sm`}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs sm:text-sm font-bold text-white group-hover:text-cyan-200 transition-colors">
                    {tool.name}
                  </div>
                  <div className="text-[11px] text-slate-400">{tool.sub}</div>
                </div>
              </GlassCard>
            );
          })}
        </div>
      </div>

      {/* 3. Selected Projects (Compact & Straight to the Point) */}
      <div className="space-y-3">
        <div className="px-1">
          <h2 className="text-sm font-bold text-slate-200">Beberapa Project yang Dibikin</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {SELECTED_PROJECTS.map((proj, i) => (
            <GlassCard key={proj.id} delay={0.14 + i * 0.03} className="p-4 sm:p-5 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-bold text-white">{proj.name}</span>
                <span className="ios-well px-2.5 py-0.5 rounded-full text-[11px] text-cyan-200">
                  {proj.tag}
                </span>
              </div>
              <p className="text-xs text-slate-300/85 leading-relaxed">{proj.desc}</p>
              <div className="text-[11px] font-mono text-slate-400 pt-1">{proj.stack}</div>
            </GlassCard>
          ))}
        </div>
      </div>
    </div>
  );
}
