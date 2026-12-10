export interface EditorialProject {
  id: string;
  year: string;
  name: string;
  role: string;
  status: string;
  featured?: boolean;
  summary: string;
  details: string;
  highlights: string[];
  stack: string[];
  href?: string;
  hrefLabel?: string;
  previewType?: 'tools' | 'edge';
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

export const NOW_ITEMS = [
  { label: 'Building', value: 'Ekosistem tools.nimi.my.id (100% client-side)' },
  { label: 'Maintaining', value: 'E-Learniz v3 & sistem web sekolah' },
  { label: 'Tinkering', value: 'ESP32 smart room & reparasi modul audio' },
  { label: 'Practicing', value: 'Sinkronisasi 2 tangan & improvisasi chord piano' },
];

export const EDITORIAL_PROJECTS: EditorialProject[] = [
  {
    id: 'nimi-tools',
    year: '2026',
    name: 'Nimi Tools',
    role: 'Client-Side Utility Suite',
    status: 'Live at Subdomain',
    featured: true,
    previewType: 'tools',
    summary:
      'Ekosistem alat harian buatan sendiri—transfer file P2P antar HP & laptop, potong audio, kompres gambar massal, olah PDF, dan watermark KTP aman tanpa server.',
    details:
      'Dibangun terpisah di tools.nimi.my.id supaya ringan, bebas iklan, dan menjaga privasi 100% karena pemrosesan file langsung jalan di browser lewat WebRTC, Web Audio API, Canvas, dan pdf-lib.',
    highlights: [
      'NimiDrop: kirim file & quick paste HP ↔ Laptop via kode PIN 4 digit & QR',
      'Audio Cutter dengan waveform interaktif, preview langsung, dan Smooth Fade',
      'Bulk Image Converter (WebP/JPG/PNG) + download 1 klik jadi ZIP',
      'PDF Merge/Split/Scan & Watermark KTP murni offline',
    ],
    stack: ['React 19', 'TypeScript', 'WebRTC', 'Web Audio API', 'pdf-lib'],
    href: 'https://tools.nimi.my.id',
    hrefLabel: 'tools.nimi.my.id',
  },
  {
    id: 'elearniz',
    year: '2026',
    name: 'E-Learniz v3.0',
    role: 'Edge Learning Management System',
    status: 'Production LMS',
    featured: true,
    previewType: 'edge',
    summary:
      'Platform materi belajar, latihan soal, dan manajemen kelas yang dirombak total untuk berjalan super cepat di jaringan edge Cloudflare Workers & SQLite D1.',
    details:
      'Lahir dari rasa gemas terhadap platform belajar yang lambat dan kaku. Diiterasi dari versi draft → v2 → v3 agar siswa bisa pindah kelas, akses materi, dan mengerjakan kuis dalam hitungan milidetik.',
    highlights: [
      'Multi-role akses (Siswa, Pengurus Kelas, Admin) + akun tamu read-only',
      'Dynamic Class Switcher untuk berpindah ruang kelas tanpa reload rumit',
      'Database SQLite D1 di Cloudflare Edge dengan latensi super rendah',
    ],
    stack: ['Cloudflare Workers', 'D1 SQLite', 'REST API', 'PWA'],
  },
  {
    id: 'osistarpanone',
    year: '2026',
    name: 'OSIS Tarpan One',
    role: 'Official School PWA',
    status: 'Live Production',
    summary:
      'Portal informasi resmi, arsip prestasi, struktur bidang, dan kotak aspirasi online siswa SMK Taruna Harapan 1 Cipatat.',
    details:
      'Dirancang mobile-first dengan dukungan Progressive Web App (bisa di-install di HP), navigasi swipe drawer, dan bottom sheet yang responsif.',
    highlights: [
      'Installable PWA langsung dari browser HP tanpa Play Store',
      'Gestur mobile: Swipe Drawer, Bottom Sheet, & Custom Context Menu',
      'Kotak aspirasi siswa terintegrasi untuk menampung saran sekolah',
    ],
    stack: ['PWA', 'Service Worker', 'Mobile Gestures'],
  },
  {
    id: 'terasmbun',
    year: '2026',
    name: 'Teras Mbun POS',
    role: 'F&B Ordering & Kitchen Display',
    status: 'Real-World POS',
    summary:
      'Sistem pemesanan makanan mandiri oleh tamu yang langsung masuk ke layar monitor antrean dapur dan panel kasir.',
    details:
      'Menghubungkan pemesanan pelanggan dari meja dengan Kitchen Display System (KDS) di bagian dapur secara real-time, lengkap dengan dasbor kasir.',
    highlights: [
      'Self-order pelanggan langsung dari HP tanpa install aplikasi',
      'Layar antrean dapur (KDS) real-time untuk mempercepat penyajian',
      'Manajemen menu, status bayar, dan rekap pesanan di panel admin',
    ],
    stack: ['POS Engine', 'Live KDS', 'PWA'],
  },
  {
    id: 'community-bot',
    year: '2025',
    name: 'StudentsWeb & Class WA-Bot',
    role: 'Community Hosting & Automation',
    status: '30+ Profiles',
    summary:
      'Hosting portofolio gratis untuk 30+ teman sekelas jurusan RPL serta bot WhatsApp multi-device untuk jadwal kelas & asisten @nizamai.',
    details:
      'Membantu teman satu angkatan punya halaman profil masing-masing di internet lengkap dengan navigasi Magic Pill, ditambah bot kelas Baileys yang terhubung ke Supabase.',
    highlights: [
      'Menampung 30+ portofolio teman sekelas RPL yang saling terhubung',
      'Bot WhatsApp Baileys MD untuk jadwal pelajaran, PR, & stiker otomatis',
      'Persona asisten @nizamai yang santai dan langsung to the point',
    ],
    stack: ['Node.js', 'Baileys MD', 'Supabase', 'Static Edge'],
  },
];

export const JOURNEY_TIMELINE = [
  {
    year: '2026',
    title: 'Ekosistem Personal & Edge Apps',
    desc: 'Memisahkan rumah karya di nimi.my.id dan merilis suite utilitas 100% client-side di tools.nimi.my.id, sambil merawat E-Learniz v3 di Cloudflare Workers.',
    tag: 'Sekarang',
  },
  {
    year: '2025',
    title: 'Sistem Nyata buat Sekolah & UMKM',
    desc: 'Mulai bikin aplikasi yang beneran dipakai banyak orang: portal resmi OSIS Tarpan One, sistem kasir & layar dapur Teras Mbun, portal latihan ujian, hingga bot WA kelas.',
    tag: 'Production',
  },
  {
    year: '2024',
    title: 'Awal Masuk RPL — "Malah Kejauhan"',
    desc: 'Berawal dari belum kenal coding sama sekali pas masuk SMK RPL, belajar otodidak tiap malam, lalu ngajak & nge-host web portofolio untuk 30+ teman sekelas di StudentsWeb.',
    tag: 'Origin',
  },
];

export const GEAR_GROUPS = {
  software: {
    label: 'Software & Stack',
    items: [
      { name: 'Editor & Terminal', detail: 'VS Code, PowerShell, Git CLI' },
      { name: 'Frontend Core', detail: 'React, TypeScript, Vite, Tailwind CSS' },
      { name: 'Edge & Cloud', detail: 'Cloudflare Workers, D1 SQLite, R2, Supabase' },
      { name: 'Automation', detail: 'Node.js, Baileys Multi-Device Bot' },
    ],
  },
  hardware: {
    label: 'Hardware Bench',
    items: [
      { name: 'Teardown & Repair', detail: 'Bongkar laptop/PC, repaste thermal, cek jalur daya' },
      { name: 'Mobile Flashing', detail: 'EDL Mode, unlock bootloader, custom recovery' },
      { name: 'Microcontroller', detail: 'ESP32 & Arduino C++ buat otomasi kamar' },
      { name: 'Elektronika', detail: 'Solder iron, multimeter, perbaikan speaker & PSU' },
    ],
  },
  music: {
    label: 'Music & Desk',
    items: [
      { name: 'Instrumen Utama', detail: 'Keyboard Piano 61/88-key (belajar otodidak)' },
      { name: 'Fokus Latihan', detail: 'Sinkronisasi tangan kiri-kanan & ear training' },
      { name: 'Gaya Bermain', detail: 'Pop balada, progresi chord 7th, improvisasi santai' },
      { name: 'Filosofi', detail: 'Koding melatih logika, piano menjaga rasa' },
    ],
  },
};

export const LAB_NOTES: LabNote[] = [
  {
    id: 'zero-server-tools',
    date: 'Des 2026',
    tag: 'Web Engineering',
    readTime: '2 mnt baca',
    title: 'Kenapa gw pindahin semua tools harian ke browser tanpa server',
    excerpt:
      'Capek ketemu web converter penuh pop-up dan limit ukuran? Web Audio API, Canvas, pdf-lib, dan WebRTC bikin semuanya jalan gratis di HP sendiri.',
    paragraphs: [
      'Hampir tiap minggu pasti ada momen butuh potong lagu sebentar, gabungin foto tugas jadi PDF, kompres gambar biar enteng, atau kirim file dari HP ke laptop. Masalahnya, kebanyakan situs gratisan sekarang penuh iklan pop-up, dibatasi ukuran filenya, dan file pribadi kita harus di-upload dulu ke server orang.',
      'Dari situ kepikiran: browser modern sekarang sebenarnya udah sekencang aplikasi desktop. Web Audio API bisa decode & potong file audio dalam hitungan milidetik, Canvas bisa kompres puluhan foto langsung di memori, pdf-lib bisa rakit dokumen PDF offline, dan WebRTC bisa kirim file langsung peer-to-peer lewat Wi-Fi lokal.',
      'Hasilnya jadi tools.nimi.my.id — nol biaya server pemrosesan, nol database untuk file user, dan 100% privasi karena file lu nggak pernah keluar dari perangkat sendiri.',
    ],
  },
  {
    id: 'hardware-curiosity',
    date: 'Nov 2026',
    tag: 'Hardware Lab',
    readTime: '2 mnt baca',
    title: 'Merusak untuk mengerti: catatan bongkar laptop, EDL & ESP32',
    excerpt:
      'Nulis kode di layar itu seru, tapi ngerti gimana tegangan listrik, jalur sirkuit, dan bootloader ngejalanin kode itu rasanya beda lagi.',
    paragraphs: [
      'Buat gw, software dan hardware itu dua sisi dari koin yang sama. Kadang rasa penasaran nggak cukup dijawab lewat tutorial — harus pegang obeng, buka casing, dan lihat langsung komponen di dalamnya.',
      'Mulai dari ganti thermal paste laptop yang overheat, nyolder ulang modul speaker atau power supply yang mati, nge-flash HP lewat mode EDL, sampai ngerakit sensor & relay pakai ESP32 buat otomasi kamar.',
      'Sesekali ada komponen yang jadi korban eksperimen, tapi dari situ justru paham cara mendiagnosis masalah dari akarnya — kebiasaan yang kebawa juga waktu debugging bug aneh di kodingan.',
    ],
  },
  {
    id: 'piano-and-code',
    date: 'Okt 2026',
    tag: 'Musik',
    readTime: '2 mnt baca',
    title: 'Dari nekat beli piano 1 jutaan sampai sinkron dua tangan',
    excerpt:
      'Belajar piano otodidak ternyata mirip banget sama belajar pemrograman: sama-sama soal pola, repetisi, dan sabar di awal.',
    paragraphs: [
      'Awalnya cuma nekat nabung buat beli piano 1 jutaan tanpa les formal. Minggu-minggu pertama tangan kiri dan kanan rasanya punya pikiran masing-masing — persis kayak pertama kali belajar asynchronous JavaScript.',
      'Kuncinya ternyata latihan rutin tiap hari walau sebentar. Lama-lama pola progresi chord kebaca sendiri di kepala, jari mulai terbiasa cari nada pakai telinga, dan akhirnya dua tangan bisa jalan bareng tanpa kaku.',
      'Sampai sekarang, kalau lagi buntu ngadepin error di editor kode, pindah 15 menit ke tuts piano hampir selalu bikin kepala dingin lagi.',
    ],
  },
];

export const CURATED_PHOTOS = [
  {
    src: '/img/random4.jpg',
    caption: 'Meja kerja, VS Code, dan eksperimen harian.',
    tag: 'Workspace',
  },
  {
    src: '/img/music.jpeg',
    caption: 'Latihan tuts piano dan sinkronisasi dua tangan.',
    tag: 'Piano',
  },
  {
    src: '/img/tech1.jpg',
    caption: 'Bongkar pasang dan menelusuri jalur sirkuit.',
    tag: 'Hardware',
  },
  {
    src: '/img/tech3.jpg',
    caption: 'Prototipe smart room berbasis mikrokontroler ESP32.',
    tag: 'ESP32 / IoT',
  },
  {
    src: '/img/code2.jpg',
    caption: 'Iterasi malam merapikan arsitektur E-Learniz.',
    tag: 'Engineering',
  },
  {
    src: '/img/tech4.jpg',
    caption: 'Meja solder, modul daya, dan komponen elektronika.',
    tag: 'Electronics',
  },
];
