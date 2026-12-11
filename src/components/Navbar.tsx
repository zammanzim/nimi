import { useEffect, useState } from 'react';
import { ArrowUpRight, Menu, Moon, Sun, Wrench, X } from 'lucide-react';

interface NavbarProps {
  activeSection: string;
  isDetailPage: boolean;
  onJumpSection: (id: string) => void;
  onGoHome: () => void;
}

const SECTIONS = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'hobbies', label: 'Hobi' },
  { id: 'projects', label: 'Projects' },
  { id: 'skills', label: 'Skills' },
  { id: 'gallery', label: 'Galeri' },
  { id: 'contact', label: 'Contact' },
];

export function Navbar({
  activeSection,
  isDetailPage,
  onJumpSection,
  onGoHome,
}: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [dark, setDark] = useState(() =>
    typeof document !== 'undefined' ? document.documentElement.classList.contains('dark') : false
  );

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const toggleTheme = () => {
    const next = !dark;
    setDark(next);
    if (next) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('nimi-theme-v3', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('nimi-theme-v3', 'light');
    }
  };

  const handleLink = (id: string) => {
    setMenuOpen(false);
    onJumpSection(id);
  };

  return (
    <>
      <header
        className={`sticky top-0 z-40 transition-all duration-200 ${
          scrolled
            ? 'bg-[var(--surface)]/88 backdrop-blur-md border-b border-[var(--border)] shadow-sm'
            : 'bg-transparent border-b border-transparent'
        }`}
      >
        <div className="max-w-6xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          {/* Gentle Brand */}
          <button
            onClick={onGoHome}
            className="flex items-center gap-2.5 group cursor-pointer"
          >
            <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500 to-sky-500 text-white font-extrabold text-sm flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
              n.
            </span>
            <span className="text-base font-extrabold tracking-tight text-slate-900 dark:text-white">
              Nizam<span className="text-indigo-500">.</span>
            </span>
          </button>

          {/* Desktop Section Nav with Smooth Active Underline */}
          <nav className="hidden md:flex items-center gap-5 lg:gap-6">
            {SECTIONS.map((sec) => {
              const active = !isDetailPage && activeSection === sec.id;
              return (
                <button
                  key={sec.id}
                  onClick={() => handleLink(sec.id)}
                  className={`relative py-1 text-sm font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'text-indigo-600 dark:text-indigo-400'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {sec.label}
                  {active && (
                    <span className="absolute left-0 right-0 -bottom-1 h-0.5 rounded-full bg-gradient-to-r from-indigo-500 to-sky-400" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Pill Actions */}
          <div className="flex items-center gap-2">
            <a
              href="https://tools.nimi.my.id"
              className="gp-btn inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-200/80 dark:border-indigo-400/25 hover:bg-indigo-100 dark:hover:bg-indigo-500/25"
            >
              <Wrench className="w-3.5 h-3.5" />
              <span>Nimi Tools</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>

            <button
              onClick={toggleTheme}
              className="gp-btn p-2 rounded-full gp-soft text-slate-600 dark:text-slate-300 cursor-pointer"
              aria-label="Ganti Tema Light/Dark"
              title={dark ? 'Pindah ke Light Mode' : 'Pindah ke Dark Mode'}
            >
              {dark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-500" />}
            </button>

            <button
              onClick={() => setMenuOpen((v) => !v)}
              className="md:hidden p-2 rounded-full gp-soft text-slate-700 dark:text-slate-200 cursor-pointer"
              aria-label="Menu"
            >
              {menuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Menu Sheet */}
      {menuOpen && (
        <div className="md:hidden fixed inset-x-4 top-20 z-40 gp-card rounded-3xl p-3 space-y-1 shadow-xl">
          {SECTIONS.map((sec) => {
            const active = !isDetailPage && activeSection === sec.id;
            return (
              <button
                key={sec.id}
                onClick={() => handleLink(sec.id)}
                className={`w-full text-left px-4 py-2.5 rounded-2xl text-sm font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5'
                }`}
              >
                {sec.label}
              </button>
            );
          })}
        </div>
      )}
    </>
  );
}
