import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Check, X } from 'lucide-react';
import { useHubRouter } from './hooks/useHubRouter';
import { Navbar } from './components/Navbar';
import { HomeView } from './views/HomeView';
import { ContactView, GalleryView, ProfileView, ProjectsView } from './views/PagesViews';
import type { GalleryItem, ProjectItem } from './data/portfolio';

export default function App() {
  const { route, navigate } = useHubRouter();
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [activePhoto, setActivePhoto] = useState<GalleryItem | null>(null);

  return (
    <div className="min-h-screen tech-grid-bg flex flex-col">
      <Navbar route={route} navigate={navigate} />

      <main className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={route}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          >
            {route === '/' && <HomeView navigate={navigate} onSelectProject={setSelectedProject} />}
            {route === '/profile' && <ProfileView />}
            {route === '/projects' && <ProjectsView onSelectProject={setSelectedProject} />}
            {route === '/gallery' && <GalleryView onSelectPhoto={setActivePhoto} />}
            {route === '/contact' && <ContactView />}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Clean Signature Footer */}
      <footer className="border-t border-[var(--border)] bg-[var(--surface)]/70">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 font-mono-code text-xs text-slate-500">
          <p>
            © 2026 <span className="text-teal-600 dark:text-teal-400 font-bold">Nizam</span> —
            nimi.my.id
          </p>
          <div className="flex flex-wrap items-center gap-5">
            <button
              onClick={() => navigate('/')}
              className="hover:text-teal-500 transition-colors cursor-pointer"
            >
              Home
            </button>
            <button
              onClick={() => navigate('/profile')}
              className="hover:text-teal-500 transition-colors cursor-pointer"
            >
              Profile
            </button>
            <button
              onClick={() => navigate('/projects')}
              className="hover:text-teal-500 transition-colors cursor-pointer"
            >
              Projects
            </button>
            <button
              onClick={() => navigate('/gallery')}
              className="hover:text-teal-500 transition-colors cursor-pointer"
            >
              Gallery
            </button>
            <button
              onClick={() => navigate('/contact')}
              className="hover:text-teal-500 transition-colors cursor-pointer"
            >
              Contact
            </button>
            <a
              href="https://tools.nimi.my.id"
              className="text-teal-600 dark:text-teal-400 hover:underline"
            >
              tools.nimi.my.id ↗
            </a>
          </div>
        </div>
      </footer>

      {/* Project Detail Modal */}
      <AnimatePresence>
        {selectedProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            onClick={() => setSelectedProject(null)}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 6 }}
              transition={{ duration: 0.18 }}
              onClick={(e) => e.stopPropagation()}
              className="max-w-lg w-full v2-card rounded-2xl p-6 sm:p-7 space-y-5 shadow-2xl"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="font-mono-code text-xs text-teal-600 dark:text-teal-400">
                    {selectedProject.year} • {selectedProject.role}
                  </div>
                  <h3 className="font-display text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
                    {selectedProject.name}
                  </h3>
                </div>
                <button
                  onClick={() => setSelectedProject(null)}
                  className="p-2 rounded-lg v2-subtle text-slate-400 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {selectedProject.details}
              </p>

              <div className="space-y-2">
                <div className="font-mono-code text-[11px] uppercase text-slate-500">
                  // highlights
                </div>
                <ul className="space-y-2">
                  {selectedProject.highlights.map((h) => (
                    <li
                      key={h}
                      className="flex items-start gap-2 text-xs sm:text-sm text-slate-700 dark:text-slate-300"
                    >
                      <Check className="w-4 h-4 text-teal-400 shrink-0 mt-0.5" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[var(--border)]">
                <div className="flex flex-wrap gap-1.5">
                  {selectedProject.stack.map((t) => (
                    <span
                      key={t}
                      className="font-mono-code text-[10px] px-2.5 py-0.5 v2-subtle text-slate-600 dark:text-slate-300"
                    >
                      {t}
                    </span>
                  ))}
                </div>

                {selectedProject.href && (
                  <a
                    href={selectedProject.href}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-chamfer bg-teal-500 hover:bg-teal-400 text-slate-950 font-mono-code text-xs font-bold px-4 py-2 inline-flex items-center gap-1"
                  >
                    <span>{selectedProject.hrefLabel}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Gallery Lightbox Modal */}
      <AnimatePresence>
        {activePhoto && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            onClick={() => setActivePhoto(null)}
            className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.18 }}
              onClick={(e) => e.stopPropagation()}
              className="max-w-2xl w-full v2-card overflow-hidden shadow-2xl"
            >
              <img
                src={activePhoto.src}
                alt={activePhoto.caption}
                className="w-full max-h-[72vh] object-contain bg-black"
              />
              <div className="px-5 py-4 border-t border-[var(--border)] flex items-center justify-between gap-4">
                <div>
                  <div className="font-mono-code text-xs text-teal-500 dark:text-teal-400">
                    // {activePhoto.file}
                  </div>
                  <div className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">
                    {activePhoto.caption}
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">{activePhoto.desc}</div>
                </div>
                <button
                  onClick={() => setActivePhoto(null)}
                  className="font-mono-code text-xs px-3 py-1.5 border border-[var(--border)] text-slate-400 hover:border-teal-500 hover:text-teal-400 cursor-pointer shrink-0"
                >
                  ✕ Tutup
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
