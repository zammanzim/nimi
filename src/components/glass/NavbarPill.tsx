import { useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Command, Wrench, User } from 'lucide-react';

interface NavbarPillProps {
  onOpenCommand: () => void;
}

export function NavbarPill({ onOpenCommand }: NavbarPillProps) {
  const location = useLocation();
  const navigate = useNavigate();

  const isTools = location.pathname.startsWith('/tools');

  const navItems = [
    { label: 'Nizam', path: '/', active: !isTools, icon: User },
    { label: 'Tools', path: '/tools', active: isTools, icon: Wrench },
  ];

  return (
    <header className="sticky top-4 z-40 px-4 sm:px-6">
      <div className="max-w-4xl mx-auto flex items-center justify-between gap-3">
        {/* Brand Pill */}
        <button
          onClick={() => navigate('/')}
          className="ios-glass-strong rounded-full pl-3.5 pr-4 py-2 flex items-center gap-2 hover:border-white/30 transition-colors cursor-pointer"
        >
          <span className="h-2 w-2 rounded-full bg-cyan-400" />
          <span className="font-bold text-sm tracking-tight text-white">nimi.my.id</span>
        </button>

        {/* Segmented iOS Glass Switcher */}
        <nav className="ios-glass-strong rounded-full p-1 flex items-center gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className={`relative px-4 py-1.5 rounded-full text-xs sm:text-sm font-semibold transition-colors flex items-center gap-1.5 cursor-pointer ${
                  item.active ? 'text-white' : 'text-slate-300/75 hover:text-white'
                }`}
              >
                {item.active && (
                  <motion.div
                    layoutId="top-segmented-pill"
                    transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                    className="absolute inset-0 rounded-full bg-gradient-to-r from-cyan-500/35 to-violet-500/35 border border-white/25"
                  />
                )}
                <Icon className="w-3.5 h-3.5 relative z-10" />
                <span className="relative z-10">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Spotlight Trigger */}
        <button
          onClick={onOpenCommand}
          className="ios-glass-strong rounded-full px-3.5 py-2 flex items-center gap-1.5 text-xs text-slate-200 hover:border-cyan-300/40 transition-colors cursor-pointer"
          title="Cari Cepat (Ctrl + K)"
        >
          <span className="hidden sm:inline font-medium text-slate-300">Cari</span>
          <kbd className="ios-well px-1.5 py-0.5 rounded-md text-[11px] font-mono text-cyan-200 flex items-center gap-0.5">
            <Command className="w-2.5 h-2.5" />K
          </kbd>
        </button>
      </div>
    </header>
  );
}
