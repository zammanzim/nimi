import { useEffect, useState } from 'react';
import { ArrowRight, ArrowUpRight, Check, Copy, Wrench } from 'lucide-react';
import type { PageRoute } from '../hooks/useHubRouter';
import { MARQUEE_SKILLS, PROJECTS, TYPED_ROLES } from '../data/portfolio';
import type { ProjectItem } from '../data/portfolio';
import { StudioPiano } from '../components/StudioPiano';
import { GitHubPulse } from '../components/GitHubPulse';

interface HomeViewProps {
  navigate: (to: PageRoute) => void;
  onSelectProject: (p: ProjectItem) => void;
}

export function HomeView({ navigate, onSelectProject }: HomeViewProps) {
  const [typedText, setTypedText] = useState('');
  const [roleIndex, setRoleIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);
  const [termTab, setTermTab] = useState<'about' | 'now'>('about');
  const [copied, setCopied] = useState(false);

  // Signature typing role from studentsweb/zim
  useEffect(() => {
    const current = TYPED_ROLES[roleIndex];
    const speed = isDeleting ? 45 : 85;

    const timer = setTimeout(() => {
      if (!isDeleting) {
        const next = current.slice(0, typedText.length + 1);
        setTypedText(next);
        if (next === current) {
          setTimeout(() => setIsDeleting(true), 1600);
        }
      } else {
        const next = current.slice(0, typedText.length - 1);
        setTypedText(next);
        if (next === '') {
          setIsDeleting(false);
          setRoleIndex((prev) => (prev + 1) % TYPED_ROLES.length);
        }
      }
    }, speed);

    return () => clearTimeout(timer);
  }, [typedText, isDeleting, roleIndex]);

  const copyJson = () => {
    const payload = JSON.stringify(
      {
        name: 'Nizam Fhamer Arafli',
        class: 'XI-RPL',
        school: 'SMK TARUNA HARAPAN 1 CIPATAT',
        birthday: '13 July 2010',
        careers_goal: ['Professional Programmer', 'Expert Technician', 'Skilled Musician'],
        home_address: 'Kampung Sekip, Bandung Barat',
        tools_hub: 'https://tools.nimi.my.id',
      },
      null,
      2
    );
    navigator.clipboard.writeText(payload);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="space-y-0">
      {/* =====================================================================
          1. HERO — Signature studentsweb/zim Split + Evolved Terminal Window
         ===================================================================== */}
      <section className="max-w-6xl mx-auto px-5 sm:px-8 pt-12 sm:pt-16 pb-14 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        {/* Left: $ whoami + Syne Bold Name + Typed Role + CTAs */}
        <div className="lg:col-span-6 space-y-6">
          <div className="font-mono-code text-xs text-slate-500 flex items-center gap-2">
            <span className="text-teal-500 font-bold">$</span>
            <span>whoami</span>
          </div>

          <div className="space-y-2">
            <h1 className="font-display text-4xl sm:text-6xl font-extrabold leading-[0.98] tracking-tight text-slate-900 dark:text-white">
              Haii, Saya
              <br />
              <span className="text-teal-600 dark:text-teal-400">Nizam F. Arafli</span>
            </h1>

            <div className="font-mono-code text-sm sm:text-base text-sky-600 dark:text-sky-400 h-7 flex items-center">
              <span>{typedText}</span>
              <span className="inline-block w-2 h-4 bg-teal-400 ml-1 animate-cursor" />
            </div>
          </div>

          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed max-w-lg">
            Saya suka mencari kesibukan untuk mengembangkan minat dan bakat, bereksperimen dengan
            teknologi, dan sesekali merusak hardware untuk mengerti cara kerjanya. Musik adalah
            bahasa keduaku—dan saya suka mengamati pola serta detail untuk memahami cara sesuatu
            bekerja.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              onClick={() => navigate('/profile')}
              className="btn-chamfer bg-teal-500 hover:bg-teal-400 text-slate-950 font-mono-code text-xs font-bold uppercase tracking-wider px-6 py-3.5 inline-flex items-center gap-2 transition-transform hover:-translate-y-0.5 cursor-pointer"
            >
              <span>See Profile</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>

            <button
              onClick={() => navigate('/contact')}
              className="font-mono-code text-xs uppercase tracking-wider px-5 py-3.5 border border-teal-500/60 text-teal-700 dark:text-teal-300 hover:bg-teal-500/10 transition-colors cursor-pointer"
            >
              Contact Me
            </button>

            <a
              href="https://tools.nimi.my.id"
              className="font-mono-code text-xs px-4 py-3.5 v2-subtle text-slate-700 dark:text-slate-300 hover:border-teal-500/50 inline-flex items-center gap-1.5 transition-colors"
            >
              <Wrench className="w-3.5 h-3.5 text-teal-500" />
              <span>tools.nimi.my.id</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        {/* Right: Signature Terminal Window (about-me.json / now.json) */}
        <div className="lg:col-span-6">
          <div className="rounded-xl overflow-hidden bg-[#0c111b] border border-slate-800 shadow-2xl">
            {/* Terminal Chrome Bar */}
            <div className="px-4 py-3 bg-[#111827] border-b border-slate-800 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-[#ff5f57]" />
                <span className="w-3 h-3 rounded-full bg-[#febc2e]" />
                <span className="w-3 h-3 rounded-full bg-[#28c840]" />
                <span className="ml-2 font-mono-code text-[11px] text-slate-400 truncate">
                  nimi.my.id/{termTab === 'about' ? 'about-me.json' : 'status-now.json'}
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setTermTab('about')}
                  className={`px-2 py-0.5 rounded font-mono-code text-[10px] cursor-pointer ${
                    termTab === 'about'
                      ? 'bg-teal-500/20 text-teal-300 border border-teal-500/30'
                      : 'text-slate-500 hover:text-slate-300'
                  }`}
                >
                  about-me
                </button>
                <button
                  onClick={() => setTermTab('now')}
                  className={`px-2 py-0.5 rounded font-mono-code text-[10px] cursor-pointer ${
                    termTab === 'now'
                      ? 'bg-teal-500/20 text-teal-300 border border-teal-500/30'
                      : 'text-slate-500 hover:text-slate-300'
                  }`}
                >
                  now
                </button>
                <button
                  onClick={copyJson}
                  className="p-1 text-slate-400 hover:text-teal-300 cursor-pointer"
                  title="Salin JSON"
                >
                  {copied ? (
                    <Check className="w-3.5 h-3.5 text-teal-400" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            </div>

            {/* Terminal Body */}
            <div className="p-5 sm:p-6 font-mono-code text-xs sm:text-[13px] leading-relaxed text-slate-300 overflow-x-auto">
              {termTab === 'about' ? (
                <div className="space-y-0.5">
                  <div>
                    <span className="text-teal-400">~$</span>{' '}
                    <span className="text-white">cat about-me.json</span>
                  </div>
                  <div className="text-slate-500">{'{'}</div>
                  <div className="pl-4">
                    <span className="text-slate-400">&quot;name&quot;:</span>{' '}
                    <span className="text-sky-400">&quot;Nizam Fhamer Arafli&quot;</span>,
                  </div>
                  <div className="pl-4">
                    <span className="text-slate-400">&quot;class&quot;:</span>{' '}
                    <span className="text-rose-400">&quot;XI - RPL&quot;</span>,
                  </div>
                  <div className="pl-4">
                    <span className="text-slate-400">&quot;school&quot;:</span>{' '}
                    <span className="text-emerald-400">
                      &quot;SMK TARUNA HARAPAN 1 CIPATAT&quot;
                    </span>
                    ,
                  </div>
                  <div className="pl-4">
                    <span className="text-slate-400">&quot;birthday&quot;:</span>{' '}
                    <span className="text-violet-400">&quot;13 July 2010&quot;</span>,
                  </div>
                  <div className="pl-4 text-slate-400">&quot;careers_goal&quot;: [</div>
                  <div className="pl-8 text-amber-300">&quot;Professional Programmer 💻&quot;,</div>
                  <div className="pl-8 text-amber-300">&quot;Expert Technician 🔧&quot;,</div>
                  <div className="pl-8 text-amber-300">&quot;Skilled Musician 🎹&quot;</div>
                  <div className="pl-4 text-slate-400">],</div>
                  <div className="pl-4">
                    <span className="text-slate-400">&quot;home_address&quot;:</span>{' '}
                    <span className="text-teal-300">&quot;Kampung Sekip, Bandung Barat&quot;</span>
                  </div>
                  <div className="text-slate-500">{'}'}</div>
                  <div className="pt-2 flex items-center gap-1.5">
                    <span className="text-teal-400">~$</span>
                    <span className="inline-block w-2 h-3.5 bg-teal-400 animate-cursor" />
                  </div>
                </div>
              ) : (
                <div className="space-y-0.5">
                  <div>
                    <span className="text-teal-400">~$</span>{' '}
                    <span className="text-white">cat status-now.json</span>
                  </div>
                  <div className="text-slate-500">{'{'}</div>
                  <div className="pl-4">
                    <span className="text-slate-400">&quot;building&quot;:</span>{' '}
                    <span className="text-teal-300">&quot;tools.nimi.my.id (6+ tools)&quot;</span>,
                  </div>
                  <div className="pl-4">
                    <span className="text-slate-400">&quot;maintaining&quot;:</span>{' '}
                    <span className="text-sky-400">&quot;E-Learniz v3 &amp; OSIS Portal&quot;</span>,
                  </div>
                  <div className="pl-4">
                    <span className="text-slate-400">&quot;hardware_bench&quot;:</span>{' '}
                    <span className="text-amber-300">&quot;ESP32 Smart Room &amp; Audio&quot;</span>,
                  </div>
                  <div className="pl-4">
                    <span className="text-slate-400">&quot;hosting_friends&quot;:</span>{' '}
                    <span className="text-emerald-400">&quot;30+ Web Kelas (StudentsWeb)&quot;</span>,
                  </div>
                  <div className="pl-4">
                    <span className="text-slate-400">&quot;daily_habit&quot;:</span>{' '}
                    <span className="text-rose-400">&quot;Latihan Piano 2 Tangan 🎹&quot;</span>
                  </div>
                  <div className="text-slate-500">{'}'}</div>
                  <div className="pt-2 flex items-center gap-1.5">
                    <span className="text-teal-400">~$</span>
                    <span className="inline-block w-2 h-3.5 bg-teal-400 animate-cursor" />
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          2. SIGNATURE SKILLS MARQUEE (Pure CSS, Zero GPU)
         ===================================================================== */}
      <div className="border-y border-[var(--border)] py-5 bg-[var(--surface)]/50">
        <div className="marquee-wrap">
          <div className="marquee-track gap-3">
            {[...MARQUEE_SKILLS, ...MARQUEE_SKILLS].map((skill, idx) => (
              <span
                key={`${skill}-${idx}`}
                className="font-mono-code text-xs font-bold px-4 py-2 border border-teal-500/30 bg-teal-500/[0.06] text-teal-700 dark:text-teal-300 hover:bg-teal-500 hover:text-slate-950 transition-colors whitespace-nowrap"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* =====================================================================
          3. WHAT I LIKE TO DO — Signature Alternating Split Blocks + Real Media
         ===================================================================== */}
      <section className="max-w-6xl mx-auto px-5 sm:px-8 py-16 space-y-10">
        <div className="space-y-2">
          <div className="font-mono-code text-xs uppercase tracking-[0.2em] text-teal-600 dark:text-teal-400">
            <span className="text-slate-400 dark:text-slate-600 mr-2">//</span>hobbies
          </div>
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white">
            What I Like To Do
          </h2>
        </div>

        <div className="v2-card rounded-2xl overflow-hidden divide-y divide-[var(--border)]">
          {/* Block 1: Playing Music + Real Playable Piano! */}
          <div className="grid grid-cols-1 lg:grid-cols-2">
            <div className="p-6 sm:p-8 border-b lg:border-b-0 lg:border-r border-[var(--border)] flex items-center bg-[var(--surface-2)]/60">
              <StudioPiano />
            </div>
            <div className="p-6 sm:p-10 flex flex-col justify-center space-y-3">
              <span className="font-mono-code text-xs text-rose-500 dark:text-rose-400">
                01 // MUSIC &amp; RHYTHM
              </span>
              <h3 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
                Playing Music 🎹
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                I like playing piano. Berawal dari nekat beli piano 1jt-an, saya terus berlatih dan
                memainkannya setiap hari. Sampai bisa tau banyak chord, sinkron main 2 tangan, dan
                hafal beragam lagu. Awalnya tidak mudah, tapi saya terus latihan sampai sekarang.{' '}
                <span className="text-slate-900 dark:text-slate-200 font-medium">
                  I wish I can become a skilled musician.
                </span>
              </p>
            </div>
          </div>

          {/* Block 2: Electronic Enthusiast + Real Hardware Photo Scrapbook! */}
          <div className="grid grid-cols-1 lg:grid-cols-2">
            <div className="p-6 sm:p-10 flex flex-col justify-center space-y-3 order-2 lg:order-1">
              <span className="font-mono-code text-xs text-amber-600 dark:text-amber-400">
                02 // HARDWARE BENCH
              </span>
              <h3 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
                Electronic Enthusiast 🔧
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Selain membuat program, saya juga suka ngulik gimana cara kerja hardware menjalankan
                program itu. Mulai dari bongkar/benerin HP, bongkar laptop, bikin project smart room
                ESP32, sampai flashing HP. Bahkan barang non-programmable kayak speaker, kipas,
                power supply, dan proyektor sering saya bongkar dan ulik.
              </p>
              <button
                onClick={() => navigate('/gallery')}
                className="self-start font-mono-code text-xs text-teal-600 dark:text-teal-400 hover:underline pt-1 cursor-pointer"
              >
                Lihat foto oprek di Gallery →
              </button>
            </div>

            <div className="p-6 sm:p-8 border-b lg:border-b-0 lg:border-l border-[var(--border)] bg-[var(--surface-2)]/60 flex items-center justify-center order-1 lg:order-2">
              <div className="grid grid-cols-3 gap-3 w-full max-w-md">
                {[
                  { src: '/img/tech1.jpg', label: 'bongkar laptop', rot: '-rotate-2' },
                  { src: '/img/tech4.jpg', label: 'rakit speaker', rot: 'rotate-2 -translate-y-1' },
                  { src: '/img/tech5.jpg', label: 'flash hape', rot: '-rotate-1' },
                ].map((ph) => (
                  <button
                    key={ph.src}
                    onClick={() => navigate('/gallery')}
                    className={`group relative aspect-[3/4] rounded-xl overflow-hidden border-2 border-white dark:border-slate-700 shadow-lg ${ph.rot} hover:rotate-0 hover:scale-105 transition-all duration-300 cursor-pointer`}
                  >
                    <img
                      src={ph.src}
                      alt={ph.label}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute bottom-1.5 inset-x-1.5 px-1.5 py-0.5 rounded bg-black/75 font-mono-code text-[9px] text-white truncate text-center">
                      {ph.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Block 3: Programming + Live Selected Works Preview */}
          <div className="grid grid-cols-1 lg:grid-cols-2">
            <div className="p-6 sm:p-8 border-b lg:border-b-0 lg:border-r border-[var(--border)] bg-[var(--surface-2)]/60 flex flex-col justify-center gap-3">
              <div className="font-mono-code text-[11px] text-slate-500">
                // featured_deployments
              </div>
              {PROJECTS.slice(0, 3).map((proj) => (
                <button
                  key={proj.id}
                  onClick={() => onSelectProject(proj)}
                  className="v2-card-hover rounded-xl p-3.5 text-left flex items-center justify-between gap-3 group cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-teal-600 dark:group-hover:text-teal-400 truncate">
                      {proj.name}
                    </div>
                    <div className="font-mono-code text-[11px] text-slate-500 truncate">
                      {proj.role} • {proj.stack.slice(0, 2).join(', ')}
                    </div>
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-teal-400 shrink-0" />
                </button>
              ))}
            </div>

            <div className="p-6 sm:p-10 flex flex-col justify-center space-y-3">
              <span className="font-mono-code text-xs text-teal-600 dark:text-teal-400">
                03 // SOFTWARE &amp; EDGE
              </span>
              <h3 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
                Programming 💻
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Dari frontend sampai backend, saya terbiasa merakit dari nol pakai HTML, CSS,
                JavaScript/TypeScript, SQL, Cloudflare Workers, sampai Supabase. Awalnya ga kenal
                coding—pas masuk SMK RPL cari tau dan belajar sendiri, eh malah kejauhan. Kayak
                project E-Learniz yang tiap waktu terus gw improve, sampai suite tools pribadi di{' '}
                <a
                  href="https://tools.nimi.my.id"
                  className="text-teal-600 dark:text-teal-400 underline underline-offset-4"
                >
                  tools.nimi.my.id
                </a>
                .
              </p>
              <button
                onClick={() => navigate('/projects')}
                className="self-start font-mono-code text-xs text-teal-600 dark:text-teal-400 hover:underline pt-1 cursor-pointer"
              >
                Jelajahi semua Projects →
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          4. LIVE GITHUB PULSE STRIP (Aulianza Dev Activity Touch)
         ===================================================================== */}
      <section className="max-w-6xl mx-auto px-5 sm:px-8 pb-16">
        <GitHubPulse />
      </section>
    </div>
  );
}
