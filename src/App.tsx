import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { useSiteRoute } from './hooks/useHubRouter';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { AboutSection } from './components/AboutSection';
import { ShowcaseSection } from './components/ShowcaseSection';
import { ContactSection } from './components/ContactSection';
import { ProjectDetailPage } from './components/ProjectDetailPage';
import { PROJECTS } from './data/portfolio';
import type { GalleryItem, LabNote } from './data/portfolio';

export default function App() {
  const { projectSlug, navigate } = useSiteRoute();
  const [activeSection, setActiveSection] = useState('home');
  const [showcaseTab, setShowcaseTab] = useState(0);
  const [activePhoto, setActivePhoto] = useState<GalleryItem | null>(null);
  const [activeNote, setActiveNote] = useState<LabNote | null>(null);

  const detailProject = projectSlug
    ? PROJECTS.find((p) => p.slug === projectSlug) || null
    : null;

  // Lightweight scroll-spy for navbar underline
  useEffect(() => {
    if (detailProject) return;
    const ids = ['home', 'about', 'showcase', 'contact'];
    const onScroll = () => {
      const y = window.scrollY + 180;
      for (let i = ids.length - 1; i >= 0; i--) {
        const el = document.getElementById(ids[i]);
        if (el && el.offsetTop <= y) {
          setActiveSection(ids[i]);
          break;
        }
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, [detailProject]);

  const jumpToSection = (id: string) => {
    if (detailProject) {
      navigate('/');
      setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
      }, 80);
    } else {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const jumpToShowcaseTab = (tabIdx = 0) => {
    setShowcaseTab(tabIdx);
    jumpToSection('showcase');
  };

  return (
    <div className="min-h-screen gentle-canvas flex flex-col">
      <Navbar
        activeSection={activeSection}
        isDetailPage={Boolean(detailProject)}
        onJumpSection={jumpToSection}
        onGoHome={() => {
          navigate('/');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      <main className="flex-1">
        {detailProject ? (
          <ProjectDetailPage
            project={detailProject}
            onBack={() => {
              navigate('/');
              setTimeout(() => {
                document.getElementById('showcase')?.scrollIntoView({ behavior: 'smooth' });
              }, 80);
            }}
          />
        ) : (
          <>
            <HeroSection
              onJumpShowcase={jumpToShowcaseTab}
              onJumpContact={() => jumpToSection('contact')}
            />
            <AboutSection onSelectShowcaseTab={jumpToShowcaseTab} />
            <ShowcaseSection
              activeTab={showcaseTab}
              setActiveTab={setShowcaseTab}
              onOpenProject={(slug) => navigate(`/project/${slug}`)}
              onSelectPhoto={setActivePhoto}
              onSelectNote={setActiveNote}
            />
            <ContactSection />
          </>
        )}
      </main>

      {/* Clean Minimal Footer */}
      <footer className="border-t border-[var(--border)] bg-[var(--surface)]/75">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <p>
            © 2026 <strong className="text-slate-800 dark:text-slate-200">Nizam Fhamer Arafli</strong> — nimi.my.id
          </p>
          <div className="flex items-center gap-4">
            <a
              href="https://tools.nimi.my.id"
              className="font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              tools.nimi.my.id ↗
            </a>
            <a
              href="https://github.com/zammanzim"
              target="_blank"
              rel="noreferrer"
              className="hover:text-slate-900 dark:hover:text-white"
            >
              GitHub
            </a>
            <a
              href="https://instagram.com/zammanzim"
              target="_blank"
              rel="noreferrer"
              className="hover:text-slate-900 dark:hover:text-white"
            >
              Instagram
            </a>
          </div>
        </div>
      </footer>

      {/* Lightbox Modal */}
      <AnimatePresence>
        {activePhoto && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={() => setActivePhoto(null)}
            className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.18 }}
              onClick={(e) => e.stopPropagation()}
              className="max-w-2xl w-full gp-card rounded-3xl overflow-hidden shadow-2xl"
            >
              <img
                src={activePhoto.src}
                alt={activePhoto.caption}
                className="w-full max-h-[70vh] object-contain bg-slate-100 dark:bg-slate-950"
              />
              <div className="px-6 py-4 flex items-center justify-between gap-4">
                <div>
                  <div className="font-hand text-2xl font-bold text-slate-900 dark:text-white leading-none">
                    {activePhoto.caption}
                  </div>
                  <div className="text-xs text-slate-500 mt-1">{activePhoto.desc}</div>
                </div>
                <button
                  onClick={() => setActivePhoto(null)}
                  className="p-2 rounded-full gp-soft text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Lab Note Reader Modal */}
      <AnimatePresence>
        {activeNote && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={() => setActiveNote(null)}
            className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.article
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 6 }}
              transition={{ duration: 0.18 }}
              onClick={(e) => e.stopPropagation()}
              className="max-w-xl w-full max-h-[82vh] overflow-y-auto gp-card rounded-3xl p-6 sm:p-8 space-y-5 shadow-2xl"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
                    {activeNote.tag} • {activeNote.date} • {activeNote.readTime}
                  </div>
                  <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white leading-snug">
                    {activeNote.title}
                  </h3>
                </div>
                <button
                  onClick={() => setActiveNote(null)}
                  className="p-2 rounded-full gp-soft text-slate-500 hover:text-slate-900 dark:hover:text-white shrink-0 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-4 text-sm text-slate-600 dark:text-slate-300 leading-relaxed pt-2 border-t border-[var(--border)]">
                {activeNote.paragraphs.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
            </motion.article>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
