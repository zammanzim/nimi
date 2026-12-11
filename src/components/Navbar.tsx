import { useState } from 'react';
import { ArrowUpRight, Menu, Moon, Sun, Wrench, X } from 'lucide-react';
import type { PageRoute } from '../hooks/useHubRouter';

interface NavbarProps {
  route: PageRoute;
  navigate: (to: PageRoute) => void;
}

const LINKS: { path: PageRoute; label: string }[] = [
  { path: '/', label: 'Home' },
  { path: '/profile', label: 'Profile' },
  { path: '/projects', label: 'Projects' },
  { path: '/gallery', label: 'Gallery' },
  { path: '/contact', label: 'Contact' },
];

export function Navbar({ route, navigate }: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [dark, setDark] = useState(() =>
    typeof document !== 'undefined' ? document.documentElement.classList.contains('dark') : true
  );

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

  const go = (to: PageRoute) => {
    navigate(to);
    setMenuOpen(false);
  };

  return (
    <>
      <header className="sticky top-0 z-40 bg-[var(--bg)]/88 backdrop-blur-md border-b border-[var(--border)]">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          {/* Signature </nizam> Logo */}
          <button
            onClick={() => go('/')}
            className="font-mono-code text-base font-bold tracking-wider text-teal-600 dark:text-teal-400 cursor-pointer"
          >
            &lt;/<span className="text-slate-700 dark:text-slate-300">nizam</span>&gt;
          </button>

          {/* Desktop Navigation Links (signature "> Link" hover/active) */}
          <nav className="hidden md:flex items-center gap-7">
            {LINKS.map((link) => {
              const active = route === link.path;
              return (
                <button
                  key={link.path}
                  onClick={() => go(link.path)}
                  className={`font-mono-code text-xs tracking-wider transition-colors cursor-pointer group ${
                    active
                      ? 'text-teal-600 dark:text-teal-400 font-bold'
                      : 'text-slate-600 dark:text-slate-400 hover:text-teal-600 dark:hover:text-teal-400'
                  }`}
                >
                  <span
                    className={`mr-1 text-teal-500 transition-opacity ${
                      active ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                    }`}
                  >
                    &gt;
                  </span>
                  {link.label}
                </button>
              );
            })}
          </nav>

          {/* Right Actions: Tools Subdomain Pill + Theme + Mobile Toggle */}
          <div className="flex items-center gap-2.5">
            <a
              href="https://tools.nimi.my.id"
              className="inline-flex items-center gap-1.5 font-mono-code text-[11px] px-3 py-1.5 rounded-lg border border-teal-500/35 bg-teal-500/10 text-teal-700 dark:text-teal-300 hover:bg-teal-500/20 transition-colors"
            >
              <Wrench className="w-3 h-3" />
              <span>tools</span>
              <ArrowUpRight className="w-3 h-3" />
            </a>

            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg v2-subtle text-slate-600 dark:text-slate-300 hover:border-teal-500/50 transition-colors cursor-pointer"
              aria-label="Toggle Dark/Light Theme"
              title="Ganti Dark / Light Mode"
            >
              {dark ? <Sun className="w-4 h-4 text-teal-400" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              onClick={() => setMenuOpen((v) => !v)}
              className="md:hidden p-2 rounded-lg v2-subtle text-slate-700 dark:text-slate-200 cursor-pointer"
              aria-label="Toggle Menu"
            >
              {menuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Dropdown Navigation */}
      {menuOpen && (
        <div className="md:hidden fixed inset-x-0 top-16 z-30 bg-[var(--surface)] border-b border-[var(--border)] px-5 py-4 space-y-2 shadow-2xl">
          {LINKS.map((link) => {
            const active = route === link.path;
            return (
              <button
                key={link.path}
                onClick={() => go(link.path)}
                className={`w-full text-left font-mono-code text-sm px-3 py-2.5 rounded-lg transition-colors cursor-pointer ${
                  active
                    ? 'bg-teal-500/10 text-teal-600 dark:text-teal-400 font-bold border border-teal-500/25'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60'
                }`}
              >
                <span className="text-teal-500 mr-2">&gt;</span>
                {link.label}
              </button>
            );
          })}
        </div>
      )}
    </>
  );
}
