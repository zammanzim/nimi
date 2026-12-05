import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Lock, Search } from 'lucide-react';
import { GlassCard } from '../components/glass/GlassCard';
import { TOOLS } from '../tools/registry';
import { CATEGORY_LABELS } from '../tools/types';
import type { ToolCategory } from '../tools/types';

export function ToolsHub() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'all' | ToolCategory>('all');

  const filtered = TOOLS.filter((tool) => {
    const matchCat = category === 'all' || tool.category === category;
    const q = search.trim().toLowerCase();
    const matchSearch =
      !q ||
      tool.name.toLowerCase().includes(q) ||
      tool.tagline.toLowerCase().includes(q) ||
      tool.description.toLowerCase().includes(q);
    return matchCat && matchSearch;
  });

  const categories = Object.keys(CATEGORY_LABELS) as ('all' | ToolCategory)[];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-6 pb-32 space-y-6">
      {/* Compact Header + Search */}
      <GlassCard className="p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white">
              Nimi Tools
            </h1>
            <p className="text-xs sm:text-sm text-slate-400">
              Jalan langsung di perangkat lu — tanpa iklan & tanpa simpan file di server.
            </p>
          </div>
          <span className="ios-well rounded-full px-3 py-1 text-xs text-emerald-300 inline-flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5" />
            <span>100% Lokal</span>
          </span>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5">
          <div className="ios-well rounded-xl px-3.5 py-2 flex items-center gap-2 flex-1">
            <Search className="w-4 h-4 text-cyan-300 shrink-0" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari tool (audio, p2p, webp, pdf, ktp, qr)..."
              className="w-full bg-transparent text-xs sm:text-sm text-white placeholder:text-slate-500 focus:outline-none"
            />
          </div>

          <div className="ios-well rounded-xl p-1 flex gap-1 overflow-x-auto max-w-full">
            {categories.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  onClick={() => setCategory(cat)}
                  className={`relative px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                    active ? 'text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {active && (
                    <motion.div
                      layoutId="hub-cat-pill"
                      transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                      className="absolute inset-0 rounded-lg bg-white/15 border border-white/20"
                    />
                  )}
                  <span className="relative z-10">{CATEGORY_LABELS[cat]}</span>
                </button>
              );
            })}
          </div>
        </div>
      </GlassCard>

      {/* Clean Tools Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {filtered.map((tool, i) => {
          const Icon = tool.icon;
          return (
            <GlassCard
              key={tool.slug}
              delay={i * 0.03}
              onClick={() => navigate(`/tools/${tool.slug}`)}
              className="p-5 flex flex-col justify-between space-y-4 group"
            >
              <div className="flex items-start gap-3.5">
                <div
                  className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${tool.accentGradient} border border-white/25 shadow-md flex items-center justify-center text-white shrink-0`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-sm sm:text-base font-bold text-white group-hover:text-cyan-200 transition-colors truncate">
                      {tool.name}
                    </h2>
                    <span className="ios-well px-2 py-0.5 rounded-full text-[10px] font-mono text-cyan-200 shrink-0">
                      {tool.badge}
                    </span>
                  </div>
                  <p className="text-xs text-slate-300/80 leading-relaxed">{tool.description}</p>
                </div>
              </div>

              <div className="pt-2.5 border-t border-white/10 flex items-center justify-between text-xs font-semibold text-cyan-300">
                <span>Buka {tool.shortName}</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </GlassCard>
          );
        })}
      </div>
    </div>
  );
}
