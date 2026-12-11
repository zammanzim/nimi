export interface ProjectItem {
  slug: string;
  year: string;
  name: string;
  category: string;
  tagline: string;
  summary: string;
  overview: string;
  features: string[];
  stack: string[];
  liveUrl?: string;
  repoUrl?: string;
  accentTint: string;
  accentText: string;
  coverKind: 'tools' | 'elearniz' | 'osis' | 'terasmbun' | 'wabot' | 'students';
}

export interface GalleryItem {
  src: string;
  file: string;
  caption: string;
  desc: string;
  cat: 'code' | 'music' | 'tech' | 'random';
}

export interface LabNote {
  id: string;
  date: string;
  tag: string;
  readTime: string;
  title: string;
  excerpt: string;
  paragraphs: string[];
}

export const TYPED_ROLES = [
  'Web Developer & Edge Builder',
  'Hardware & Electronics Tinkerer',
  'Self-Taught Pianist',
  'SMK Tarpan 1 Cipatat • XI RPL',
];

export const HERO_MOODS = [
  {
    emoji: '✨',
    text: 'Ready to Build & Explore',
    pillBg:
      'bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-200/70 dark:border-indigo-400/25',
  },
  {
    emoji: '🎹',
    text: 'Lagi ngulik chord piano',
    pillBg:
      'bg-rose-50 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-200/70 dark:border-rose-400/25',
  },
  {
    emoji: '🔧',
    text: 'Lagi oprek meja solder & ESP32',
    pillBg:
      'bg-amber-50 dark:bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-200/70 dark:border-amber-400/25',
  },
  {
    emoji: '🧰',
    text: 'Nambahin fitur di tools.nimi.my.id',
    pillBg:
      'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-200/70 dark:border-emerald-400/25',
  },
];

export const FULL_BIODATA = [
  { label: 'Nama Lengkap', value: 'Nizam Fhamer Arafli' },
  { label: 'Panggilan', value: 'Zim / Zam (@zammanzim)' },
  { label: 'Tempat, Tanggal Lahir', value: 'Bandung Barat, 13 Juli 2010' },
  { label: 'Alamat', value: 'Kampung Sekip, Cipatat, Bandung Barat' },
  { label: 'Sekolah', value: 'SMK Taruna Harapan 1 Cipatat' },
  { label: 'Jurusan', value: 'XI — Rekayasa Perangkat Lunak (RPL)' },
  { label: 'Cita-Cita', value: 'Programmer • Teknisi • Musisi' },
  { label: 'Hobi', value: 'Main piano, bongkar elektronik, ngoding web & tools' },
];

export const MONTHLY_JOURNEY = [
  {
    month: 'Des 2026',
    text: 'Rilis tools.nimi.my.id, upgrade E-Learniz v4 & WA-Bot v2, oprek ESP32 & MusicPlayer, plus rombak total nimi.my.id.',
  },
  {
    month: 'Nov 2026',
    text: 'Bangun E-Learniz v3 (Workers + D1), WA Clone, Casio UI, TokoMakanan, MyTabungan, dan web personal awal.',
  },
  {
    month: 'Okt 2026',
    text: 'Hosting 30+ web teman kelas di StudentsWeb, rilis E-Learniz v2, dan mulai bikin Teras Mbun POS.',
  },
  {
    month: 'Sep 2026',
    text: 'Rakit Class WA-Bot multi-device (Baileys) + asisten AI santai @nizamai buat grup kelas.',
  },
  {
    month: 'Agu 2026',
    text: 'Mulai bangun portal PWA resmi OSIS Tarpan One dan Digital Match Scoreboard class-meeting.',
  },
  {
    month: 'Jul 2026',
    text: 'Masuk kelas XI RPL — rutin latihan piano 2 tangan & ngulik ulang fundamental web modern.',
  },
  {
    month: 'Jun 2026',
    text: 'Fokus meja solder: bongkar laptop, flashing HP mode EDL, sampai rakit modul speaker & audio DIY.',
  },
  {
    month: 'Des 2025',
    text: 'Rilis portal latihan soal Exam & Kisi-Kisi berbasis Supabase tanpa login ribet untuk siswa sekolah.',
  },
];

export const WORKBENCH_GEAR = [
  {
    title: 'Software & Cloud',
    emoji: '💻',
    tint: 'bg-indigo-50/70 dark:bg-indigo-500/10 border-indigo-200/70 dark:border-indigo-400/20',
    items: [
      'VS Code, Git CLI & PowerShell',
      'React, TypeScript, Vite & Tailwind CSS',
      'Cloudflare Workers, D1 SQLite & R2',
      'Supabase & Node.js (Baileys Bot)',
    ],
  },
  {
    title: 'Hardware & Solder',
    emoji: '🔧',
    tint: 'bg-amber-50/70 dark:bg-amber-500/10 border-amber-200/70 dark:border-amber-400/20',
    items: [
      'Teardown laptop, repaste & cek jalur daya',
      'Flashing HP mode EDL & custom recovery',
      'ESP32 & Arduino C++ (smart room IoT)',
      'Solder modul audio, speaker & PSU',
    ],
  },
  {
    title: 'Musik & Piano',
    emoji: '🎹',
    tint: 'bg-rose-50/70 dark:bg-rose-500/10 border-rose-200/70 dark:border-rose-400/20',
    items: [
      'Keyboard piano belajar otodidak harian',
      'Sinkronisasi tangan kiri & kanan',
      'Ear training & eksplorasi progresi chord',
      'Penyeimbang kepala saat buntu debugging',
    ],
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    slug: 'nimi-tools',
    year: '2026',
    name: 'Nimi Tools Suite',
    category: 'Client-Side Utility Hub',
    tagline: '6+ alat harian 100% jalan di browser tanpa iklan & tanpa beban server',
    summary:
      'Kumpulan utilitas pribadi di tools.nimi.my.id — transfer file P2P antar HP & laptop, potong audio, kompres gambar massal, olah PDF, sampai watermark KTP.',
    overview:
      'Dibuat karena capek sama web converter gratisan yang penuh iklan pop-up dan limit ukuran. Semua pemrosesan file di Nimi Tools jalan 100% lokal di perangkat pengguna pakai WebRTC, Web Audio API, Canvas, dan pdf-lib.',
    features: [
      'NimiDrop P2P: kirim file bebas ukuran & quick paste teks HP ↔ Laptop pakai kode 4 digit + QR.',
      'Audio Cutter: visualisasi waveform, preview real-time, Smooth Fade In/Out, & export WAV.',
      'Bulk Image Studio: ubah banyak gambar ke WebP/JPG/PNG sekaligus + download 1 klik jadi ZIP.',
      'PDF Toolkit: gabung PDF, pisah rentang halaman, dan susun foto scan jadi satu PDF.',
      'Watermark KTP Aman: stempel verifikasi menyilang 100% offline tanpa upload dokumen.',
      'QR Code Studio (Link & Wi-Fi Auto-Connect) + WhatsApp Direct tanpa simpan kontak.',
    ],
    stack: ['React 19', 'TypeScript', 'Tailwind CSS', 'WebRTC', 'Web Audio API', 'pdf-lib'],
    liveUrl: 'https://tools.nimi.my.id',
    repoUrl: 'https://github.com/zammanzim/nimi-tools',
    accentTint: 'from-sky-50 to-indigo-50 dark:from-sky-500/15 dark:to-indigo-500/15',
    accentText: 'text-indigo-700 dark:text-indigo-300',
    coverKind: 'tools',
  },
  {
    slug: 'e-learniz-v3',
    year: '2026',
    name: 'E-Learniz v3.0',
    category: 'Edge Learning Platform',
    tagline: 'Portal belajar, kisi-kisi, & kuis ringan berbasis Cloudflare Workers + D1',
    summary:
      'LMS modern yang dibangun ulang untuk kecepatan maksimal di jaringan edge — mendukung pindah kelas dinamis, kuis interaktif, dan rekap nilai otomatis.',
    overview:
      'E-Learniz terus gw kembangkan dari versi draft, v2, v3, hingga v4 karena pengen platform belajar sekolah yang nggak lemot dan enak dibuka dari HP. Menggunakan Cloudflare Workers dan SQLite D1 agar respons tetap instan.',
    features: [
      'Multi-role akses: Siswa, Pengurus Kelas, Admin, dan mode tamu read-only.',
      'Dynamic Class Switcher untuk berpindah ruang kelas tanpa ribet.',
      'Bank materi, latihan soal interaktif, jadwal pelajaran, dan rekap skor otomatis.',
      'Arsitektur ringan PWA yang hemat kuota dan responsif di berbagai ukuran layar.',
    ],
    stack: ['Cloudflare Workers', 'SQLite D1', 'REST API', 'JavaScript', 'PWA'],
    liveUrl: 'https://e-learniz.my.id',
    accentTint: 'from-emerald-50 to-teal-50 dark:from-emerald-500/15 dark:to-teal-500/15',
    accentText: 'text-emerald-700 dark:text-emerald-300',
    coverKind: 'elearniz',
  },
  {
    slug: 'osis-tarpan-one',
    year: '2026',
    name: 'OSIS Tarpan One',
    category: 'Official School PWA',
    tagline: 'Web portal resmi & PWA OSIS SMK Taruna Harapan 1 Cipatat',
    summary:
      'Pusat informasi agenda, struktur seksi bidang, arsip prestasi, dan kotak aspirasi siswa online yang bisa di-install langsung ke layar HP.',
    overview:
      'Mewujudkan pusat informasi dan aspirasi digital untuk seluruh siswa SMK Taruna Harapan 1 Cipatat. Dilengkapi interaksi mobile-first seperti swipe drawer, bottom sheet, dan panel manajemen internal pengurus OSIS.',
    features: [
      'Progressive Web App (PWA) yang bisa dipasang langsung di HP tanpa Play Store.',
      'Navigasi mobile-first dengan swipe drawer, bottom sheet, & custom context menu.',
      'Kotak aspirasi online, polling publik, arsip prestasi, dan galeri kegiatan.',
      'Dashboard internal OSIS untuk absensi QR, keuangan kas, proker, dan dokumentasi.',
    ],
    stack: ['PWA', 'Service Worker', 'Supabase', 'Cloudflare R2', 'Mobile UI'],
    liveUrl: 'https://osistarpanone.my.id',
    accentTint: 'from-rose-50 to-orange-50 dark:from-rose-500/15 dark:to-orange-500/15',
    accentText: 'text-rose-700 dark:text-rose-300',
    coverKind: 'osis',
  },
  {
    slug: 'teras-mbun-pos',
    year: '2026',
    name: 'Teras Mbun POS',
    category: 'F&B Ordering & KDS',
    tagline: 'Self-ordering meja pelanggan terhubung ke layar antrean dapur live',
    summary:
      'Sistem pemesanan menu mandiri buat kedai kuliner Teras Mbun — pesanan tamu langsung muncul real-time di monitor dapur dan dasbor kasir.',
    overview:
      'Dibuat sebagai solusi nyata buat usaha kuliner agar alur pencatatan pesanan nggak keteteran saat ramai. Menghubungkan HP tamu, layar dapur (Kitchen Display), dan panel kasir dalam satu alur web ringan.',
    features: [
      'Self-order pelanggan lewat browser HP tanpa harus install aplikasi tambahan.',
      'Kitchen Display System (KDS) untuk memantau urutan pesanan yang harus dimasak.',
      'Panel Admin & Kasir buat atur menu, harga, status pembayaran, dan riwayat harian.',
      'Antarmuka editorial kuliner hangat yang ramah dilihat pelanggan.',
    ],
    stack: ['JavaScript', 'Live KDS', 'POS State', 'PWA'],
    accentTint: 'from-amber-50 to-yellow-50 dark:from-amber-500/15 dark:to-yellow-500/15',
    accentText: 'text-amber-800 dark:text-amber-300',
    coverKind: 'terasmbun',
  },
  {
    slug: 'class-wa-bot',
    year: '2026',
    name: 'Class WA-Bot & @nizamai',
    category: 'Automation & AI Bot',
    tagline: 'Bot WhatsApp multi-device kelas lengkap dengan asisten AI santai',
    summary:
      'Bot otomatisasi grup kelas pakai Baileys MD — punya pengingat jadwal & PR, pembuat stiker, sinkronisasi Supabase, dan asisten @nizamai.',
    overview:
      'Dibangun biar grup kelas nggak cuma rame stiker, tapi beneran membantu: bisa ngecek jadwal pelajaran, ngingetin tugas, bikin stiker instan, sampai tanya-jawab santai lewat persona @nizamai.',
    features: [
      'Persona AI @nizamai yang bahasanya santai, nggak kaku, dan langsung ke inti.',
      'Pengingat jadwal pelajaran & daftar PR kelas otomatis.',
      'Fitur hiburan grup: Brat sticker maker, lempar dadu, dan utilitas teks.',
      'Terhubung ke Supabase untuk sinkronisasi data siswa dan catatan kelas.',
    ],
    stack: ['Node.js', 'Baileys MD', 'Supabase', 'AI Integration'],
    accentTint: 'from-violet-50 to-purple-50 dark:from-violet-500/15 dark:to-purple-500/15',
    accentText: 'text-violet-700 dark:text-violet-300',
    coverKind: 'wabot',
  },
  {
    slug: 'studentsweb-ecosystem',
    year: '2026',
    name: 'StudentsWeb & Portal Ujian',
    category: 'Community Ecosystem',
    tagline: 'Hosting portofolio 30+ teman sekelas RPL & platform latihan ASTS',
    summary:
      'Inisiatif memfasilitasi 30+ teman sekelas punya web portofolio sendiri dengan navigasi Magic Pill, plus portal latihan soal tanpa login ribet.',
    overview:
      'Berawal dari keinginan supaya teman-teman satu jurusan RPL punya karya web nyata yang online di internet. Selain hosting 30+ profil, juga ditambah portal latihan ulangan dengan rekap skor otomatis ke cloud.',
    features: [
      'Menampung 30+ halaman portofolio unik teman sekelas RPL.',
      'Floating "Magic Pill" router untuk melompat keliling profil teman satu angkatan.',
      'Portal latihan soal ulangan tanpa login rumit (cukup pilih kelas & nama).',
      'Rekap nilai dan kisi-kisi tersimpan otomatis di Supabase.',
    ],
    stack: ['Static Edge', 'Magic Pill Router', 'Supabase', 'Quiz Engine'],
    accentTint: 'from-pink-50 to-fuchsia-50 dark:from-pink-500/15 dark:to-fuchsia-500/15',
    accentText: 'text-pink-700 dark:text-pink-300',
    coverKind: 'students',
  },
];

export const GALLERY_ITEMS: GalleryItem[] = [
  { src: '/img/code1.jpeg', file: 'code1.jpeg', caption: 'aku, vscode, dan firefox', desc: 'Coding session harian bareng VS Code dan Firefox.', cat: 'code' },
  { src: '/img/code2.jpg', file: 'code2.jpg', caption: 'ngoding di temenin cucunguk', desc: 'Sesi ngulik proyek web tengah malam bareng tamu tak diundang.', cat: 'code' },
  { src: '/img/code3.jpg', file: 'code3.jpg', caption: 'claudeai the best', desc: 'Debugging, eksperimen fitur baru, dan iterasi cepat.', cat: 'code' },
  { src: '/img/music.jpeg', file: 'music.jpeg', caption: 'pyano', desc: 'Latihan harian sinkronisasi tangan kiri dan kanan.', cat: 'music' },
  { src: '/img/music3.jpg', file: 'music3.jpg', caption: 'miaw piano', desc: 'Sesi latihan santai, earphone in, dunia luar off.', cat: 'music' },
  { src: '/img/music2.jpeg', file: 'music2.jpeg', caption: 'bongkar pyano', desc: 'Bukan cuma dimainin—pianonya pun ikut dibongkar buat lihat dalemannya.', cat: 'music' },
  { src: '/img/tech1.jpg', file: 'tech1.jpg', caption: 'bongkar laptop', desc: 'Teardown laptop, bersihin debu, cek thermal & jalur sirkuit.', cat: 'tech' },
  { src: '/img/tech2.jpg', file: 'tech2.jpg', caption: 'nyoba microcontroller', desc: 'Rakit, uji rangkaian, benerin, ulangi.', cat: 'tech' },
  { src: '/img/tech3.jpg', file: 'tech3.jpg', caption: 'bass booster cenah', desc: 'Eksperimen rangkaian audio & proyek elektronika DIY.', cat: 'tech' },
  { src: '/img/tech4.jpg', file: 'tech4.jpg', caption: 'rakit speaker', desc: 'Nyolder modul power, ampli mini, dan komponen audio.', cat: 'tech' },
  { src: '/img/tech5.jpg', file: 'tech5.jpg', caption: 'flash hape', desc: 'Flashing ROM, mode EDL, dan ngulik sistem smartphone.', cat: 'tech' },
  { src: '/img/tech6.jpg', file: 'tech6.jpg', caption: 'benerin hp samwan', desc: 'Bantuin benerin perangkat keras dan software HP teman.', cat: 'tech' },
  { src: '/img/tech7.jpg', file: 'tech7.jpg', caption: 'bongkar proyektor', desc: 'Sampai proyektor pun nggak selamat dari obeng.', cat: 'tech' },
  { src: '/img/random4.jpg', file: 'random4.jpg', caption: 'miaw', desc: 'Momen random di luar layar koding.', cat: 'random' },
  { src: '/img/random1.jpeg', file: 'random1.jpeg', caption: 'ukas hutaj uka', desc: 'Kadang yang random itu yang paling berkesan.', cat: 'random' },
  { src: '/img/random3.jpg', file: 'random3.jpg', caption: 'miau', desc: 'Arsip momen random harian.', cat: 'random' },
];

export const TECH_TILES = [
  { name: 'HTML5', abbr: 'H5', bg: 'bg-orange-50 dark:bg-orange-500/15', fg: 'text-orange-600 dark:text-orange-300' },
  { name: 'CSS3', abbr: 'C3', bg: 'bg-sky-50 dark:bg-sky-500/15', fg: 'text-sky-600 dark:text-sky-300' },
  { name: 'JavaScript', abbr: 'JS', bg: 'bg-amber-50 dark:bg-amber-500/15', fg: 'text-amber-600 dark:text-amber-300' },
  { name: 'TypeScript', abbr: 'TS', bg: 'bg-blue-50 dark:bg-blue-500/15', fg: 'text-blue-600 dark:text-blue-300' },
  { name: 'React', abbr: 'Re', bg: 'bg-cyan-50 dark:bg-cyan-500/15', fg: 'text-cyan-600 dark:text-cyan-300' },
  { name: 'Tailwind', abbr: 'TW', bg: 'bg-teal-50 dark:bg-teal-500/15', fg: 'text-teal-600 dark:text-teal-300' },
  { name: 'Vite', abbr: 'Vi', bg: 'bg-violet-50 dark:bg-violet-500/15', fg: 'text-violet-600 dark:text-violet-300' },
  { name: 'Cloudflare', abbr: 'CF', bg: 'bg-orange-50 dark:bg-orange-500/15', fg: 'text-orange-600 dark:text-orange-300' },
  { name: 'Supabase', abbr: 'SB', bg: 'bg-emerald-50 dark:bg-emerald-500/15', fg: 'text-emerald-600 dark:text-emerald-300' },
  { name: 'Node.js', abbr: 'Nd', bg: 'bg-green-50 dark:bg-green-500/15', fg: 'text-green-600 dark:text-green-300' },
  { name: 'ESP32 / C++', abbr: 'IoT', bg: 'bg-indigo-50 dark:bg-indigo-500/15', fg: 'text-indigo-600 dark:text-indigo-300' },
  { name: 'Git & SQL', abbr: 'Git', bg: 'bg-rose-50 dark:bg-rose-500/15', fg: 'text-rose-600 dark:text-rose-300' },
];

export const HOBBY_STORIES = [
  {
    emoji: '🎹',
    title: 'Playing Music',
    tint: 'bg-rose-50/70 dark:bg-rose-500/10 border-rose-200/70 dark:border-rose-400/20',
    body: 'Berawal dari nekat beli piano 1 jutaan, gw latihan tiap hari sampai bisa tau banyak chord, sinkron main dua tangan, dan hafal berbagai lagu. Koding melatih logika, musik menjaga rasa.',
  },
  {
    emoji: '🔧',
    title: 'Electronic Enthusiast',
    tint: 'bg-amber-50/70 dark:bg-amber-500/10 border-amber-200/70 dark:border-amber-400/20',
    body: 'Suka ngulik gimana hardware ngejalanin program — mulai dari bongkar/benerin HP & laptop, flashing mode EDL, smart room ESP32, sampai nyolder speaker, PSU, dan proyektor.',
  },
  {
    emoji: '💻',
    title: 'Web & Tool Making',
    tint: 'bg-indigo-50/70 dark:bg-indigo-500/10 border-indigo-200/70 dark:border-indigo-400/20',
    body: 'Awalnya nggak kenal koding sebelum masuk SMK RPL, belajar sendiri tiap malam, eh malah kejauhan sampai bikin E-Learniz, web OSIS, POS kedai, dan tools.nimi.my.id.',
  },
];

export const LAB_NOTES: LabNote[] = [
  {
    id: 'zero-server-tools',
    date: 'Des 2026',
    tag: 'Web Tools',
    readTime: '2 mnt baca',
    title: 'Kenapa gw pindahin semua tools harian ke browser tanpa server',
    excerpt:
      'Capek sama web converter penuh iklan pop-up dan limit? Browser modern ternyata udah cukup kencang buat olah audio, gambar, PDF, & P2P langsung lokal.',
    paragraphs: [
      'Hampir tiap minggu pasti ada momen butuh potong lagu sebentar, gabungin foto tugas jadi PDF, kompres gambar biar enteng, atau kirim file dari HP ke laptop. Masalahnya, kebanyakan situs gratisan sekarang penuh iklan pop-up dan file kita harus di-upload ke server orang.',
      'Dari situ kepikiran: Web Audio API bisa potong audio dalam milidetik, Canvas bisa kompres puluhan gambar sekaligus, pdf-lib bisa rakit dokumen PDF offline, dan WebRTC bisa kirim file langsung peer-to-peer lewat Wi-Fi.',
      'Jadilah tools.nimi.my.id — nol biaya server pemrosesan, bebas iklan, dan 100% privasi terjaga karena file nggak pernah keluar dari perangkat sendiri.',
    ],
  },
  {
    id: 'hardware-curiosity',
    date: 'Nov 2026',
    tag: 'Hardware',
    readTime: '2 mnt baca',
    title: 'Merusak untuk mengerti: bongkar laptop, EDL & ESP32',
    excerpt:
      'Nulis kode di layar itu asik, tapi paham gimana jalur sirkuit dan komponen fisik ngejalanin program itu rasanya beda lagi.',
    paragraphs: [
      'Kadang rasa penasaran nggak cukup dijawab lewat video tutorial — harus pegang obeng, buka casing, dan lihat langsung komponen di dalamnya.',
      'Mulai dari ganti thermal paste laptop, nyolder modul speaker & power supply, nge-flash HP lewat mode EDL, sampai merakit otomasi kamar pakai ESP32.',
      'Sesekali ada barang yang jadi korban eksperimen, tapi kebiasaan mendiagnosis dari akarnya itu justru kebawa juga waktu nyari bug aneh di kodingan.',
    ],
  },
  {
    id: 'piano-and-code',
    date: 'Okt 2026',
    tag: 'Musik',
    readTime: '2 mnt baca',
    title: 'Dari nekat beli piano 1 jutaan sampai sinkron dua tangan',
    excerpt:
      'Belajar piano otodidak ternyata mirip banget sama belajar pemrograman: sama-sama soal pola, konsistensi, dan sabar di awal.',
    paragraphs: [
      'Awalnya cuma nekat nabung buat beli piano 1 jutaan tanpa les formal. Minggu-minggu pertama tangan kiri dan kanan rasanya jalan sendiri-sendiri.',
      'Kuncinya ternyata latihan rutin tiap hari walau sebentar. Lama-lama progresi chord kebaca di kepala, telinga mulai peka nebak nada, dan dua tangan akhirnya bisa kompak.',
      'Sampai sekarang, kalau lagi buntu ngadepin error di editor kode, pindah 15 menit ke tuts piano hampir selalu bikin pikiran segar lagi.',
    ],
  },
];

export const SUPABASE_GUESTBOOK = {
  url: 'https://vttmwtlqzbbiaromohrp.supabase.co',
  anonKey:
    'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ0dG13dGxxemJiaWFyb21vaHJwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjUyNjg4NTMsImV4cCI6MjA4MDg0NDg1M30.16SwOEqD5ZNAgk1oWhLrL41Eqw4kkeAKTyHxkSqmpiY',
};
