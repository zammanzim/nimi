import { ArrowUpRight, Camera, Code2, Layers, Sparkles, Wrench } from 'lucide-react';
import { BIODATA_PILLS, JOURNEY_STEPS } from '../data/portfolio';

interface AboutSectionProps {
  onSelectShowcaseTab: (tabIdx: number) => void;
}

export function AboutSection({ onSelectShowcaseTab }: AboutSectionProps) {
  const statCards = [
    {
      num: '6+',
      label: 'PROJECTS & TOOLS',
      sub: 'Web LMS, POS, Bot WA & 6 utility tools',
      tabIdx: 0,
      icon: Code2,
      iconBg: 'bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-300',
    },
    {
      num: '16',
      label: 'MOMEN GALERI',
      sub: 'Foto asli ngoding, bongkar hardware & piano',
      tabIdx: 1,
      icon: Camera,
      iconBg: 'bg-rose-50 dark:bg-rose-500/15 text-rose-600 dark:text-rose-300',
    },
    {
      num: '30+',
      label: 'WEB KELAS & STACK',
      sub: 'Host 30+ web teman RPL & 12+ tech stack',
      tabIdx: 3,
      icon: Layers,
      iconBg: 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-300',
    },
  ];

  return (
    <section id="about" className="max-w-6xl mx-auto px-5 sm:px-8 py-16 sm:py-24 space-y-12">
      {/* Centered Section Header (ekizr.com signature framing) */}
      <div className="text-center max-w-2xl mx-auto space-y-2.5">
        <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight bg-gradient-to-r from-indigo-600 via-sky-500 to-teal-500 dark:from-indigo-400 dark:via-sky-400 dark:to-teal-300 bg-clip-text text-transparent">
          About Me
        </h2>
        <p className="text-xs sm:text-sm font-medium text-slate-500 dark:text-slate-400 inline-flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
          <span>Menggabungkan logika koding, rasa ingin tahu hardware, dan ritme musik</span>
          <Sparkles className="w-3.5 h-3.5 text-sky-500" />
        </p>
      </div>

      {/* Two-Column Story + Journey Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Personal Narrative + Quote Callout + Biodata */}
        <div className="lg:col-span-7 space-y-6">
          <div className="space-y-1">
            <div className="text-base sm:text-lg font-bold text-indigo-600 dark:text-indigo-400">
              Halo, saya
            </div>
            <h3 className="text-2xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Nizam Fhamer Arafli
            </h3>
          </div>

          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed">
            Pelajar XI RPL di SMK Taruna Harapan 1 Cipatat yang awalnya belum kenal dunia koding
            sama sekali, lalu belajar otodidak tiap malam—eh malah keterusan sampai ngerakit sistem
            sekolah, kasir kedai, bot kelas, dan koleksi tools pribadi. Di luar layar, saya suka
            bongkar perangkat elektronik biar paham cara kerjanya, sekaligus latihan piano tiap
            hari buat menyeimbangkan logika dan rasa.
          </p>

          {/* Gentle Quote Callout (inspired by ekizr.com's quote card) */}
          <div className="rounded-2xl p-4 sm:p-5 bg-indigo-50/70 dark:bg-indigo-500/10 border border-indigo-200/70 dark:border-indigo-400/20">
            <p className="text-xs sm:text-sm italic font-medium text-indigo-950 dark:text-indigo-200 leading-relaxed">
              &ldquo;Koding melatih logika, piano mengasah rasa, solder menghidupkan mesin.&rdquo;
            </p>
          </div>

          {/* Clean Biodata Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {BIODATA_PILLS.map((b) => (
              <div key={b.label} className="gp-card rounded-2xl px-4 py-3">
                <div className="text-[11px] font-mono-code text-slate-400">{b.label}</div>
                <div className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100 mt-0.5">
                  {b.value}
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-3 pt-1">
            <a
              href="https://tools.nimi.my.id"
              className="gp-btn inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs sm:text-sm font-bold border-b-2 border-indigo-800"
            >
              <Wrench className="w-4 h-4" />
              <span>Buka Nimi Tools</span>
              <ArrowUpRight className="w-4 h-4" />
            </a>
            <button
              onClick={() => onSelectShowcaseTab(0)}
              className="gp-btn inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl gp-card text-slate-800 dark:text-slate-100 text-xs sm:text-sm font-bold cursor-pointer"
            >
              <span>Jelajahi Karya</span>
            </button>
          </div>
        </div>

        {/* Right: Soft Circular Portrait + Perjalanan Singkat Card */}
        <div className="lg:col-span-5 space-y-5">
          <div className="gp-card rounded-[28px] p-6 space-y-5">
            <div className="flex items-center gap-4">
              <div className="w-20 h-20 rounded-full p-1 bg-gradient-to-tr from-indigo-400 via-sky-400 to-rose-300 shrink-0">
                <img
                  src="/img/a1.jpg"
                  alt="Nizam"
                  className="w-full h-full rounded-full object-cover border-2 border-white dark:border-slate-900"
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src = '/img/random4.jpg';
                  }}
                />
              </div>
              <div>
                <div className="font-hand text-xl font-bold text-indigo-600 dark:text-indigo-400 leading-none">
                  perjalanan singkat ✦
                </div>
                <div className="text-sm font-bold text-slate-900 dark:text-white mt-1">
                  2024 → 2026
                </div>
                <div className="text-xs text-slate-500">Dari nol sampai punya ekosistem sendiri</div>
              </div>
            </div>

            <div className="space-y-4 border-l-2 border-indigo-200 dark:border-indigo-500/30 ml-2.5 pl-5">
              {JOURNEY_STEPS.map((step) => (
                <div key={step.year} className="relative space-y-1">
                  <span className="absolute -left-[27px] top-1 w-3 h-3 rounded-full bg-indigo-500 ring-4 ring-[var(--surface)]" />
                  <div className="flex items-center gap-2">
                    <span className="font-mono-code text-xs font-bold text-indigo-600 dark:text-indigo-400">
                      {step.year}
                    </span>
                    <span className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                      {step.title}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {step.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Row — 3 Big Clickable Bento Stat Cards (ekizr.com signature!) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.label}
              onClick={() => onSelectShowcaseTab(card.tabIdx)}
              className="gp-card-hover rounded-3xl p-6 text-left flex flex-col justify-between gap-5 group cursor-pointer"
            >
              <div className="flex items-center justify-between">
                <div
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center ${card.iconBg}`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <span className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                  {card.num}
                </span>
              </div>

              <div className="flex items-end justify-between gap-2">
                <div>
                  <div className="text-xs font-extrabold uppercase tracking-wider text-slate-800 dark:text-slate-200">
                    {card.label}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {card.sub}
                  </div>
                </div>
                <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0" />
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
