import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Check, X } from 'lucide-react';
import { useHubRouter } from './hooks/useHubRouter';
import { SidebarShell } from './components/SidebarShell';
import { HomeView } from './views/HomeView';
import {
  AboutView,
  ContactView,
  DashboardView,
  LabView,
  NotesView,
  ProjectsView,
} from './views/SubViews';
import type { CURATED_PHOTOS, EditorialProject, LabNote } from './data/portfolio';

export default function App() {
  const { route, navigate } = useHubRouter();
  const [selectedProject, setSelectedProject] = useState<EditorialProject | null>(null);
  const [selectedNote, setSelectedNote] = useState<LabNote | null>(null);
  const [activePhoto, setActivePhoto] = useState<(typeof CURATED_PHOTOS)[number] | null>(null);

  return (
    <SidebarShell route={route} navigate={navigate}>
      <AnimatePresence mode="wait">
        <motion.div
          key={route}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
        >
          {route === '/' && (
            <HomeView
              navigate={navigate}
              onSelectProject={setSelectedProject}
              onSelectNote={setSelectedNote}
            />
          )}
          {route === '/about' && <AboutView />}
          {route === '/projects' && <ProjectsView onSelectProject={setSelectedProject} />}
          {route === '/dashboard' && <DashboardView />}
          {route === '/lab' && <LabView onSelectPhoto={setActivePhoto} />}
          {route === '/notes' && <NotesView onSelectNote={setSelectedNote} />}
          {route === '/contact' && <ContactView />}
        </motion.div>
      </AnimatePresence>

      {/* Modal 1: Project Architecture Detail */}
      <AnimatePresence>
        {selectedProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            onClick={() => setSelectedProject(null)}
            className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 6 }}
              transition={{ duration: 0.18 }}
              onClick={(e) => e.stopPropagation()}
              className="max-w-lg w-full bento-card rounded-3xl p-6 sm:p-7 space-y-5 shadow-2xl"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="text-xs font-mono-code text-amber-600 dark:text-amber-400">
                    {selectedProject.year} • {selectedProject.role}
                  </div>
                  <h3 className="text-2xl font-bold mt-1">{selectedProject.name}</h3>
                </div>
                <button
                  onClick={() => setSelectedProject(null)}
                  className="p-2 rounded-full bento-subtle text-zinc-500 hover:text-zinc-900 dark:hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
                {selectedProject.details}
              </p>

              <div className="space-y-2">
                <div className="text-[11px] font-mono-code uppercase tracking-wider text-zinc-500">
                  Poin Utama
                </div>
                <ul className="space-y-2">
                  {selectedProject.highlights.map((h) => (
                    <li
                      key={h}
                      className="flex items-start gap-2.5 text-xs sm:text-sm text-zinc-700 dark:text-zinc-300"
                    >
                      <Check className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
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
                      className="text-[11px] font-mono-code px-2.5 py-0.5 rounded-full bento-subtle text-zinc-600 dark:text-zinc-300"
                    >
                      {t}
                    </span>
                  ))}
                </div>

                {selectedProject.href && (
                  <a
                    href={selectedProject.href}
                    className="inline-flex items-center gap-1 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 px-4 py-2 text-xs font-semibold hover:opacity-90"
                  >
                    <span>Buka {selectedProject.hrefLabel}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modal 2: Lab Note Reader */}
      <AnimatePresence>
        {selectedNote && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            onClick={() => setSelectedNote(null)}
            className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.article
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 6 }}
              transition={{ duration: 0.18 }}
              onClick={(e) => e.stopPropagation()}
              className="max-w-xl w-full max-h-[82vh] overflow-y-auto bento-card rounded-3xl p-6 sm:p-8 space-y-5 shadow-2xl"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="text-xs font-mono-code text-amber-600 dark:text-amber-400">
                    {selectedNote.tag} • {selectedNote.date} • {selectedNote.readTime}
                  </div>
                  <h3 className="font-editorial text-2xl sm:text-3xl leading-tight">
                    {selectedNote.title}
                  </h3>
                </div>
                <button
                  onClick={() => setSelectedNote(null)}
                  className="p-2 rounded-full bento-subtle text-zinc-500 hover:text-zinc-900 dark:hover:text-white shrink-0 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-4 text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed pt-2 border-t border-[var(--border)]">
                {selectedNote.paragraphs.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
            </motion.article>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modal 3: Photo Lightbox */}
      <AnimatePresence>
        {activePhoto && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            onClick={() => setActivePhoto(null)}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.18 }}
              onClick={(e) => e.stopPropagation()}
              className="max-w-2xl w-full bento-card rounded-2xl overflow-hidden shadow-2xl"
            >
              <img
                src={activePhoto.src}
                alt={activePhoto.caption}
                className="w-full max-h-[72vh] object-cover"
              />
              <div className="px-5 py-4 flex items-center justify-between gap-4">
                <div>
                  <div className="text-xs font-mono-code text-amber-600 dark:text-amber-400">
                    {activePhoto.tag}
                  </div>
                  <div className="text-sm mt-0.5">{activePhoto.caption}</div>
                </div>
                <button
                  onClick={() => setActivePhoto(null)}
                  className="p-2 rounded-full bento-subtle text-zinc-500 hover:text-zinc-900 dark:hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </SidebarShell>
  );
}
