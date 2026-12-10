import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, ChevronDown, MapPin, Wrench, X } from 'lucide-react';
import { CRAFT_PILLARS, CURATED_PHOTOS, EDITORIAL_PROJECTS } from './data/portfolio';

export default function App() {
  const [expandedId, setExpandedId] = useState<string | null>('nimi-tools');
  const [activePhoto, setActivePhoto] = useState<(typeof CURATED_PHOTOS)[number] | null>(null);

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100">
      {/* Subtle Top Editorial Hairline Nav */}
      <header className="sticky top-0 z-30 bg-[#09090b]/85 backdrop-blur-md border-b border-white/[0.07]">
        <div className="max-w-3xl mx-auto px-5 sm:px-6 h-14 flex items-center justify-between">
          <a
            href="#top"
            className="text-sm font-medium tracking-tight text-zinc-100 hover:text-white transition-colors"
          >
            Nizam F. Arafli
          </a>

          <nav className="flex items-center gap-5 text-xs text-zinc-400">
            <a href="#craft" className="hidden sm:inline hover:text-zinc-100 transition-colors">
              Tentang
            </a>
            <a href="#works" className="hover:text-zinc-100 transition-colors">
              Karya
            </a>
            <a href="#archive" className="hidden sm:inline hover:text-zinc-100 transition-colors">
              Arsip
            </a>
            <a href="#contact" className="hover:text-zinc-100 transition-colors">
              Kontak
            </a>
            <a
              href="https://tools.nimi.my.id"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-zinc-900 px-3 py-1 text-xs font-medium text-zinc-200 hover:border-white/30 hover:text-white transition-colors"
            >
              <Wrench className="w-3 h-3 text-zinc-400" />
              <span>Tools</span>
              <ArrowUpRight className="w-3 h-3 text-zinc-400" />
            </a>
          </nav>
        </div>
      </header>

      <main id="top" className="max-w-3xl mx-auto px-5 sm:px-6 pt-16 sm:pt-24 pb-24 space-y-24">
        {/* ===================================================================
            HERO — Minimalist Dark Editorial
           =================================================================== */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="space-y-8"
        >
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <img
                src="/img/a1.jpg"
                alt="Nizam Fhamer Arafli"
                className="w-14 h-14 sm:w-16 sm:h-16 rounded-full object-cover border border-white/15 grayscale hover:grayscale-0 transition-all duration-500"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src = '/img/random4.jpg';
                }}
              />
              <div>
                <div className="text-sm font-medium text-zinc-100">Nizam Fhamer Arafli</div>
                <div className="text-xs text-zinc-500 font-mono-code flex items-center gap-1.5 mt-0.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block" />
                  <span>@zammanzim</span>
                </div>
              </div>
            </div>

            <div className="hidden sm:flex items-center gap-1.5 text-xs font-mono-code text-zinc-500">
              <MapPin className="w-3.5 h-3.5" />
              <span>Bandung Barat, ID</span>
            </div>
          </div>

          <div className="space-y-5">
            <h1 className="font-editorial text-4xl sm:text-6xl leading-[1.06] tracking-tight text-zinc-100">
              Merakit web yang cepat,{' '}
              <span className="italic text-zinc-400">membongkar hardware</span>, dan bermain piano.
            </h1>

            <p className="text-sm sm:text-base text-zinc-400 leading-relaxed max-w-2xl">
              Pelajar RPL di SMK Taruna Harapan 1 Cipatat yang suka mengulik cara kerja sistem dari
              lapisan paling bawah—mulai dari baris kode di edge network, jalur sirkuit elektronika,
              sampai membangun alat-alat kecil yang benar-benar dipakai setiap hari.
            </p>
          </div>

          {/* Quiet Editorial Links Row */}
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2.5 pt-1 text-xs sm:text-sm">
            <a
              href="https://tools.nimi.my.id"
              className="inline-flex items-center gap-1 font-medium text-zinc-100 underline decoration-zinc-600 underline-offset-4 hover:decoration-zinc-200 transition-colors"
            >
              <span>Buka tools.nimi.my.id</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
            <a
              href="https://github.com/zammanzim"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-zinc-400 hover:text-zinc-100 transition-colors"
            >
              <span>GitHub</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
            <a
              href="https://instagram.com/zammanzim"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-zinc-400 hover:text-zinc-100 transition-colors"
            >
              <span>Instagram</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
            <a
              href="https://wa.me/6283851088843"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-zinc-400 hover:text-zinc-100 transition-colors"
            >
              <span>WhatsApp</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </motion.section>

        {/* ===================================================================
            CRAFT & FOCUS — 3 Calm Columns
           =================================================================== */}
        <section id="craft" className="space-y-8 border-t border-white/[0.08] pt-14">
          <div className="flex items-baseline justify-between">
            <h2 className="text-xs font-mono-code uppercase tracking-[0.18em] text-zinc-500">
              Fokus & Ketertarikan
            </h2>
            <span className="text-xs font-mono-code text-zinc-600">01 — 03</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {CRAFT_PILLARS.map((item) => (
              <div key={item.index} className="space-y-2.5">
                <div className="text-xs font-mono-code text-zinc-500">{item.index}</div>
                <h3 className="text-base font-medium text-zinc-100">{item.title}</h3>
                <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">{item.body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ===================================================================
            SELECTED WORKS — Clean Expandable Editorial Index
           =================================================================== */}
        <section id="works" className="space-y-6 border-t border-white/[0.08] pt-14">
          <div className="flex items-baseline justify-between">
            <h2 className="text-xs font-mono-code uppercase tracking-[0.18em] text-zinc-500">
              Karya Pilihan
            </h2>
            <span className="text-xs text-zinc-500">Klik baris untuk detail</span>
          </div>

          <div className="divide-y divide-white/[0.08] border-y border-white/[0.08]">
            {EDITORIAL_PROJECTS.map((project) => {
              const isOpen = expandedId === project.id;
              return (
                <div key={project.id} className="py-5">
                  <button
                    onClick={() => setExpandedId(isOpen ? null : project.id)}
                    className="w-full text-left flex items-start sm:items-center justify-between gap-4 group cursor-pointer"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-5 min-w-0">
                      <span className="text-xs font-mono-code text-zinc-500 shrink-0">
                        {project.year}
                      </span>
                      <span className="text-base sm:text-lg font-medium text-zinc-100 group-hover:text-white transition-colors">
                        {project.name}
                      </span>
                      <span className="text-xs text-zinc-500">{project.role}</span>
                    </div>

                    <ChevronDown
                      className={`w-4 h-4 text-zinc-500 shrink-0 transition-transform duration-200 mt-1 sm:mt-0 ${
                        isOpen ? 'rotate-180 text-zinc-200' : 'group-hover:text-zinc-300'
                      }`}
                    />
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.22, ease: 'easeOut' }}
                        className="overflow-hidden"
                      >
                        <div className="pt-4 sm:pl-14 space-y-3.5">
                          <p className="text-sm text-zinc-300 leading-relaxed">{project.summary}</p>
                          <p className="text-xs sm:text-sm text-zinc-500 leading-relaxed">
                            {project.details}
                          </p>

                          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                            <div className="flex flex-wrap gap-1.5">
                              {project.stack.map((tech) => (
                                <span
                                  key={tech}
                                  className="px-2.5 py-0.5 rounded-full border border-white/[0.08] bg-zinc-900/80 text-[11px] font-mono-code text-zinc-400"
                                >
                                  {tech}
                                </span>
                              ))}
                            </div>

                            {project.href && (
                              <a
                                href={project.href}
                                className="inline-flex items-center gap-1 text-xs font-medium text-zinc-100 hover:underline underline-offset-4"
                              >
                                <span>Kunjungi {project.hrefLabel}</span>
                                <ArrowUpRight className="w-3.5 h-3.5" />
                              </a>
                            )}
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </section>

        {/* ===================================================================
            CURATED PHOTO ARCHIVE — Subtle Editorial Frames
           =================================================================== */}
        <section id="archive" className="space-y-6 border-t border-white/[0.08] pt-14">
          <div className="flex items-baseline justify-between">
            <h2 className="text-xs font-mono-code uppercase tracking-[0.18em] text-zinc-500">
              Potongan Dokumentasi
            </h2>
            <span className="text-xs text-zinc-500">Meja kerja, solder & tuts</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
            {CURATED_PHOTOS.map((photo) => (
              <button
                key={photo.src}
                onClick={() => setActivePhoto(photo)}
                className="group text-left space-y-2 cursor-pointer"
              >
                <div className="aspect-[4/3] overflow-hidden rounded-xl border border-white/[0.08] bg-zinc-900">
                  <img
                    src={photo.src}
                    alt={photo.caption}
                    loading="lazy"
                    className="w-full h-full object-cover grayscale-[40%] group-hover:grayscale-0 group-hover:scale-[1.03] transition-all duration-500"
                  />
                </div>
                <div className="flex items-center justify-between gap-2 px-0.5">
                  <span className="text-xs text-zinc-400 group-hover:text-zinc-200 transition-colors truncate">
                    {photo.tag}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* ===================================================================
            CONTACT & COLOPHON
           =================================================================== */}
        <footer id="contact" className="space-y-8 border-t border-white/[0.08] pt-14">
          <div className="space-y-3">
            <h2 className="font-editorial text-3xl sm:text-4xl text-zinc-100">
              Ingin berdiskusi atau <span className="italic text-zinc-400">berkolaborasi?</span>
            </h2>
            <p className="text-sm text-zinc-400 max-w-lg leading-relaxed">
              Terbuka untuk obrolan seputar pengembangan web, oprek perangkat keras, atau sekadar
              saling menyapa.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
            <a
              href="mailto:nizzcuy@gmail.com"
              className="rounded-xl border border-white/[0.08] bg-[#111114] px-4 py-3.5 flex items-center justify-between hover:border-white/20 transition-colors"
            >
              <div>
                <div className="text-[11px] font-mono-code text-zinc-500">EMAIL</div>
                <div className="text-zinc-200 mt-0.5">nizzcuy@gmail.com</div>
              </div>
              <ArrowUpRight className="w-4 h-4 text-zinc-500" />
            </a>

            <a
              href="https://wa.me/6283851088843"
              target="_blank"
              rel="noreferrer"
              className="rounded-xl border border-white/[0.08] bg-[#111114] px-4 py-3.5 flex items-center justify-between hover:border-white/20 transition-colors"
            >
              <div>
                <div className="text-[11px] font-mono-code text-zinc-500">WHATSAPP</div>
                <div className="text-zinc-200 mt-0.5">+62 838-5108-8843</div>
              </div>
              <ArrowUpRight className="w-4 h-4 text-zinc-500" />
            </a>
          </div>

          <div className="pt-8 border-t border-white/[0.06] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-zinc-500">
            <span>© 2026 Nizam Fhamer Arafli — nimi.my.id</span>
            <div className="flex items-center gap-4">
              <a
                href="https://tools.nimi.my.id"
                className="text-zinc-400 hover:text-zinc-100 transition-colors"
              >
                tools.nimi.my.id
              </a>
              <a
                href="https://github.com/zammanzim"
                target="_blank"
                rel="noreferrer"
                className="hover:text-zinc-200 transition-colors"
              >
                GitHub
              </a>
              <a
                href="https://instagram.com/zammanzim"
                target="_blank"
                rel="noreferrer"
                className="hover:text-zinc-200 transition-colors"
              >
                Instagram
              </a>
            </div>
          </div>
        </footer>
      </main>

      {/* Minimal Photo Lightbox */}
      <AnimatePresence>
        {activePhoto && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={() => setActivePhoto(null)}
            className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.18 }}
              onClick={(e) => e.stopPropagation()}
              className="max-w-2xl w-full rounded-2xl border border-white/10 bg-[#111114] overflow-hidden"
            >
              <img
                src={activePhoto.src}
                alt={activePhoto.caption}
                className="w-full max-h-[72vh] object-cover"
              />
              <div className="px-5 py-4 flex items-center justify-between gap-4">
                <div>
                  <div className="text-xs font-mono-code text-zinc-500">{activePhoto.tag}</div>
                  <div className="text-sm text-zinc-200 mt-0.5">{activePhoto.caption}</div>
                </div>
                <button
                  onClick={() => setActivePhoto(null)}
                  className="p-2 rounded-full border border-white/10 text-zinc-400 hover:text-white cursor-pointer"
                  aria-label="Tutup"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
