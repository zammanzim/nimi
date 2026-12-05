import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Search, User, Wrench, X } from 'lucide-react';
import { TOOLS } from '../../tools/registry';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
}

export function CommandPalette({ open, onClose }: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && open) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = [
      {
        id: 'nav-home',
        title: 'Beranda — Profil Nizam',
        sub: 'Bio singkat, kontak, & shortcut utama',
        group: 'Halaman',
        icon: User,
        action: () => navigate('/'),
      },
      {
        id: 'nav-tools',
        title: 'Semua Nimi Tools',
        sub: 'Daftar lengkap utility tools pribadi',
        group: 'Halaman',
        icon: Wrench,
        action: () => navigate('/tools'),
      },
      ...TOOLS.map((t) => ({
        id: `tool-${t.slug}`,
        title: t.name,
        sub: t.tagline,
        group: 'Tool',
        icon: t.icon,
        action: () => navigate(`/tools/${t.slug}`),
      })),
    ];

    if (!q) return list;
    return list.filter(
      (i) =>
        i.title.toLowerCase().includes(q) ||
        i.sub.toLowerCase().includes(q) ||
        i.group.toLowerCase().includes(q)
    );
  }, [query, navigate]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          onClick={onClose}
          className="fixed inset-0 z-50 bg-slate-950/70 flex items-start justify-center pt-20 px-4"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: -8 }}
            transition={{ duration: 0.18 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg ios-glass-strong rounded-[26px] overflow-hidden"
          >
            <div className="flex items-center gap-3 px-4 py-3.5 border-b border-white/12">
              <Search className="w-4 h-4 text-cyan-300 shrink-0" />
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Ketik nama tool (audio, p2p, image, pdf, ktp, qr)..."
                className="w-full bg-transparent text-sm text-white placeholder:text-slate-400 focus:outline-none"
              />
              <button
                onClick={onClose}
                className="ios-well p-1.5 rounded-xl text-slate-300 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="max-h-[55vh] overflow-y-auto p-2 space-y-1">
              {items.length === 0 ? (
                <div className="py-8 text-center text-xs text-slate-400">
                  Tidak ada hasil untuk &ldquo;{query}&rdquo;
                </div>
              ) : (
                items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        item.action();
                        onClose();
                        setQuery('');
                      }}
                      className="w-full text-left px-3 py-2.5 rounded-2xl hover:bg-white/10 transition-colors flex items-center justify-between gap-3 group cursor-pointer"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-8 h-8 rounded-xl ios-well flex items-center justify-center text-cyan-300 shrink-0">
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs sm:text-sm font-semibold text-white truncate">
                            {item.title}
                          </div>
                          <div className="text-[11px] text-slate-400 truncate">{item.sub}</div>
                        </div>
                      </div>
                      <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-cyan-300 shrink-0" />
                    </button>
                  );
                })
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
