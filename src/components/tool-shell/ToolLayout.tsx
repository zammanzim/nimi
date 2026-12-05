import type { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Lock, Sparkles } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

interface ToolLayoutProps {
  title: string;
  tagline: string;
  badge?: string;
  icon: LucideIcon;
  accentGradient: string;
  children: ReactNode;
}

export function ToolLayout({
  title,
  tagline,
  badge = '100% Lokal di Browser',
  icon: Icon,
  accentGradient,
  children,
}: ToolLayoutProps) {
  const navigate = useNavigate();

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="max-w-4xl mx-auto px-4 sm:px-6 pt-6 pb-32 space-y-5"
    >
      {/* Top Frosted Breadcrumb & Tool Identity Header */}
      <div className="ios-glass rounded-[28px] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-4">
          <button
            onClick={() => navigate('/tools')}
            className="ios-pill-btn rounded-2xl p-2.5 text-slate-200 hover:text-white hover:scale-105 active:scale-95 transition-all shrink-0"
            title="Kembali ke Tools Hub"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <div
            className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${accentGradient} border border-white/30 shadow-lg flex items-center justify-center text-white shrink-0`}
          >
            <Icon className="w-6 h-6" />
          </div>

          <div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">{title}</h1>
            <p className="text-xs sm:text-sm text-slate-300/80 mt-0.5">{tagline}</p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-center">
          <span className="ios-well rounded-full px-3 py-1.5 text-xs font-medium text-cyan-200 flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 text-cyan-300" />
            {badge}
          </span>
          <span className="hidden md:inline-flex ios-well rounded-full px-3 py-1.5 text-xs text-slate-300 items-center gap-1">
            <Sparkles className="w-3 h-3 text-violet-300" />
            Tanpa Iklan
          </span>
        </div>
      </div>

      {/* Main Tool Workspace */}
      <div>{children}</div>
    </motion.div>
  );
}
