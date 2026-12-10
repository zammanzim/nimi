import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import {
  Activity,
  ArrowUpRight,
  BookOpen,
  Briefcase,
  Home,
  Mail,
  Moon,
  Music,
  Sun,
  User,
  Wrench,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { HubRoute } from '../hooks/useHubRouter';

interface NavEntry {
  path: HubRoute;
  label: string;
  shortLabel: string;
  icon: LucideIcon;
}

export const NAV_ITEMS: NavEntry[] = [
  { path: '/', label: 'Home', shortLabel: 'Home', icon: Home },
  { path: '/about', label: 'About & Setup', shortLabel: 'About', icon: User },
  { path: '/projects', label: 'Projects', shortLabel: 'Works', icon: Briefcase },
  { path: '/dashboard', label: 'Dashboard', shortLabel: 'Stats', icon: Activity },
  { path: '/lab', label: 'Lab & Piano', shortLabel: 'Lab', icon: Music },
  { path: '/notes', label: 'Lab Notes', shortLabel: 'Notes', icon: BookOpen },
  { path: '/contact', label: 'Contact', shortLabel: 'Kontak', icon: Mail },
];

interface SidebarShellProps {
  route: HubRoute;
  navigate: (to: HubRoute) => void;
  children: ReactNode;
}

export function SidebarShell({ route, navigate, children }: SidebarShellProps) {
  const [dark, setDark] = useState(() =>
    typeof document !== 'undefined' ? document.documentElement.classList.contains('dark') : true
  );
  const [clock, setClock] = useState('');

  useEffect(() => {
    const tick = () => {
      setClock(
        new Date().toLocaleTimeString('id-ID', {
          hour: '2-digit',
          minute: '2-digit',
          timeZone: 'Asia/Jakarta',
        })
      );
    };
    tick();
    const id = setInterval(tick, 15000);
    return () => clearInterval(id);
  }, []);

  const toggleTheme = () => {
    const next = !dark;
    setDark(next);
    if (next) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('nimi-theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('nimi-theme', 'light');
    }
  };

  return (
    <div className="min-h-screen hub-canvas text-zinc-900 dark:text-zinc-100">
      {/* Mobile Top Bar (< lg) */}
      <header className="lg:hidden sticky top-0 z-30 bg-[var(--surface)]/90 backdrop-blur-md border-b border-[var(--border)] px-4 h-14 flex items-center justify-between gap-3">
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-2.5 text-left cursor-pointer"
        >
          <img
            src="/img/a1.jpg"
            alt="Nizam"
            className="w-8 h-8 rounded-full object-cover border border-[var(--border)]"
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).src = '/img/random4.jpg';
            }}
          />
          <div>
            <div className="text-xs font-semibold leading-none">Nizam F. Arafli</div>
            <div className="text-[10px] font-mono-code text-zinc-500 mt-0.5">@zammanzim</div>
          </div>
        </button>

        <div className="flex items-center gap-2">
          <a
            href="https://tools.nimi.my.id"
            className="inline-flex items-center gap-1 rounded-full border border-amber-500/35 bg-amber-500/10 px-2.5 py-1 text-[11px] font-medium text-amber-700 dark:text-amber-300"
          >
            <Wrench className="w-3 h-3" />
            <span>Tools</span>
            <ArrowUpRight className="w-3 h-3" />
          </a>

          <button
            onClick={toggleTheme}
            className="p-2 rounded-full bento-subtle text-zinc-600 dark:text-zinc-300 cursor-pointer"
            aria-label="Ganti Tema"
          >
            {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* Main Centered Container (Aulianza-style Left Sidebar + Framed Workspace) */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row gap-8 lg:py-8">
        {/* Desktop Sticky Left Sidebar */}
        <aside className="hidden lg:flex lg:flex-col lg:w-64 shrink-0 sticky top-8 self-start h-[calc(100vh-4rem)] justify-between">
          <div className="space-y-6">
            {/* Profile Identity Block */}
            <div className="bento-card rounded-2xl p-4 space-y-4">
              <div className="flex items-center gap-3">
                <div className="relative shrink-0">
                  <img
                    src="/img/a1.jpg"
                    alt="Nizam Fhamer Arafli"
                    className="w-12 h-12 rounded-2xl object-cover border border-[var(--border)]"
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src = '/img/random4.jpg';
                    }}
                  />
                  <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-500 ring-2 ring-[var(--surface)]" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-bold truncate">Nizam F. Arafli</div>
                  <div className="text-xs font-mono-code text-zinc-500 truncate">@zammanzim</div>
                </div>
              </div>

              <div className="flex items-center justify-between text-[11px] font-mono-code pt-3 border-t border-[var(--border)]">
                <span className="text-zinc-500">Cipatat • {clock || '--:--'} WIB</span>
                <button
                  onClick={toggleTheme}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bento-subtle text-zinc-700 dark:text-zinc-300 hover:border-amber-500/40 transition-colors cursor-pointer"
                  title="Ganti Dark / Light Mode"
                >
                  {dark ? <Sun className="w-3 h-3 text-amber-400" /> : <Moon className="w-3 h-3" />}
                  <span>{dark ? 'Light' : 'Dark'}</span>
                </button>
              </div>
            </div>

            {/* Sidebar Navigation Menu */}
            <nav className="space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = route === item.path;
                return (
                  <button
                    key={item.path}
                    onClick={() => navigate(item.path)}
                    className={`relative w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                      active
                        ? 'text-zinc-950 dark:text-white'
                        : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-200/50 dark:hover:bg-white/[0.04]'
                    }`}
                  >
                    {active && (
                      <motion.div
                        layoutId="sidebar-active-pill"
                        transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                        className="absolute inset-0 rounded-xl bento-card shadow-sm"
                      />
                    )}
                    <Icon
                      className={`w-4 h-4 relative z-10 ${
                        active ? 'text-amber-600 dark:text-amber-400' : ''
                      }`}
                    />
                    <span className="relative z-10">{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Bottom Sidebar Subdomain Card */}
          <div className="space-y-3">
            <a
              href="https://tools.nimi.my.id"
              className="block bento-card-interactive rounded-2xl p-3.5 group"
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 dark:text-amber-300">
                  <Wrench className="w-3.5 h-3.5" />
                  <span>Nimi Tools</span>
                </span>
                <ArrowUpRight className="w-3.5 h-3.5 text-zinc-400 group-hover:text-amber-500 transition-colors" />
              </div>
              <p className="text-[11px] text-zinc-500 mt-1 leading-snug">
                6+ utilitas harian 100% lokal di tools.nimi.my.id
              </p>
            </a>

            <div className="px-2 text-[11px] font-mono-code text-zinc-500">
              © 2026 nimi.my.id
            </div>
          </div>
        </aside>

        {/* Main Content Stage */}
        <main className="flex-1 min-w-0 pt-5 pb-28 lg:pt-0 lg:pb-12">{children}</main>
      </div>

      {/* Mobile Sticky Bottom App Navigation */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-[var(--surface)]/95 backdrop-blur-md border-t border-[var(--border)] px-2 py-1.5">
        <div className="grid grid-cols-6 gap-1 max-w-md mx-auto">
          {NAV_ITEMS.filter((i) => i.path !== '/contact').map((item) => {
            const Icon = item.icon;
            const active = route === item.path;
            return (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className={`flex flex-col items-center justify-center py-1.5 rounded-xl text-[10px] font-medium transition-colors cursor-pointer ${
                  active
                    ? 'text-amber-600 dark:text-amber-400 bg-amber-500/10'
                    : 'text-zinc-500 dark:text-zinc-400'
                }`}
              >
                <Icon className="w-4 h-4 mb-0.5" />
                <span>{item.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
