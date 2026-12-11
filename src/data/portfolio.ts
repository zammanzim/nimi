export interface ProjectItem {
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

export interface GalleryItem {
  src: string;
  file: string;
  caption: string;
  title: string;
  desc: string;
  cat: 'code' | 'music' | 'tech' | 'random';
}

export const TYPED_ROLES = [
  'Web Developer',
  'Hardware Tinkerer',
  'Self-Taught Pianist',
  'Problem Solver',
  'Cloudflare & Edge Builder',
];

export const MARQUEE_SKILLS = [
  'HTML5',
  'CSS3',
  'JavaScript',
  'TypeScript',
  'React',
  'Tailwind CSS',
  'Cloudflare Workers',
  'SQLite / D1',
  'Supabase',
  'Node.js',
  'PHP',
  'MySQL',
  'Git',
  'ESP32 / Arduino',
  'C++',
  'Python',
  'VS Code',
  'Soldering',
];

export const BIODATA_ROWS = [
  { label: 'Nama Lengkap', value: 'Nizam Fhamer Arafli' },
  { label: 'Tempat Lahir', value: 'Bandung Barat' },
  { label: 'Tanggal Lahir', value: '13 July 2010' },
  { label: 'Alamat', value: 'Kampung Sekip, Cipatat' },
  { label: 'Sekolah', value: 'SMK Taruna Harapan 1 Cipatat' },
  { label: 'Jurusan', value: 'XI - Rekayasa Perangkat Lunak (RPL)' },
  { label: 'Cita-Cita', value: 'Programmer 💻 · Technician 🔧 · Musician 🎹' },
  {
    label: 'Hobi',
    value: 'Main piano, ngulik elektronik, bongkar barang rusak, ngoding web & tools',
  },
];

export const PROFILE_SKILLS = [
  { name: 'HTML / CSS / Tailwind', pct: 95 },
  { name: 'JavaScript / TypeScript', pct: 90 },
  { name: 'Cloudflare Workers & D1', pct: 88 },
  { name: 'Hardware / Teknisi & Elektro', pct: 90 },
  { name: 'Supabase / MySQL Database', pct: 84 },
  { name: 'Git / Version Control', pct: 85 },
  { name: 'ESP32 / Arduino C++', pct: 78 },
  { name: 'PHP / Backend Basics', pct: 74 },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'nimi-tools',
    year: '2026',
    name: 'Nimi Tools',
    role: 'Personal Utility Suite',
    status: 'Live Subdomain',
    featured: true,
    previewType: 'tools',
    summary:
      'Koleksi tools harian buatan sendiri di subdomain tools.nimi.my.id — kirim file P2P, potong lagu, kompres gambar, olah PDF, sampai watermark KTP 100% di browser.',
    details:
      'Dibuat terpisah dari web personal supaya fokus jadi Swiss Army Knife harian yang bebas iklan, tanpa limit ukuran, dan file tidak pernah di-upload ke server mana pun.',
    highlights: [
      'NimiDrop: transfer file & teks instan HP ↔ Laptop lewat PIN 4 digit & QR',
      'Audio Cutter dengan waveform interaktif, live preview, dan Smooth Fade',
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
    role: 'Edge Learning Platform',
    status: 'Production LMS',
    featured: true,
    previewType: 'edge',
    summary:
      'Platform materi belajar, latihan soal, dan manajemen kelas yang terus gw improve setiap waktu di atas Cloudflare Workers & D1 SQLite.',
    details:
      'Berawal dari keresahan sama web belajar yang berat dan lambat. Dirombak berkali-kali dari draft → v2 → v3 agar akses materi, kuis, dan ganti kelas jalan dalam milidetik.',
    highlights: [
      'Multi-role akses (Siswa, Pengurus Kelas, Admin) + akun tamu read-only',
      'Dynamic Class Switcher tanpa reload rumit',
      'Database SQLite D1 di Cloudflare Edge dengan latensi super rendah',
    ],
    stack: ['Cloudflare Workers', 'D1 SQLite', 'REST API', 'PWA'],
    href: 'https://e-learniz.my.id',
    hrefLabel: 'e-learniz.my.id',
  },
  {
    id: 'osistarpanone',
    year: '2026',
    name: 'OSIS Tarpan One',
    role: 'Official School PWA',
    status: 'Live Production',
    summary:
      'Web portal resmi OSIS SMK Taruna Harapan 1 Cipatat: agenda, prestasi, struktur bidang, dan kotak aspirasi online siswa.',
    details:
      'Dirancang mobile-first sebagai Progressive Web App (bisa di-install di HP) dengan gestur swipe drawer, bottom sheet, dan context menu custom.',
    highlights: [
      'Installable PWA langsung dari browser HP tanpa Play Store',
      'Gestur mobile: Swipe Drawer, Bottom Sheet, & Custom Context Menu',
      'Kotak aspirasi siswa online terintegrasi',
    ],
    stack: ['PWA', 'Service Worker', 'Mobile Gestures'],
  },
  {
    id: 'terasmbun',
    year: '2026',
    name: 'Teras Mbun POS',
    role: 'F&B Ordering & Kitchen Display',
    status: 'Production POS',
    summary:
      'Sistem pesan makan mandiri oleh pelanggan yang langsung masuk ke monitor antrean dapur (KDS) dan dasbor kasir real-time.',
    details:
      'Menghubungkan self-ordering pelanggan dari meja makan langsung ke layar dapur dan panel kasir untuk kedai kuliner Teras Mbun.',
    highlights: [
      'Self-order pelanggan langsung dari HP tanpa install aplikasi',
      'Kitchen Display Monitor real-time untuk bagian dapur',
      'Manajemen menu, status bayar, dan rekap pesanan admin',
    ],
    stack: ['POS Engine', 'Live KDS', 'PWA'],
  },
  {
    id: 'community-bot',
    year: '2025',
    name: 'StudentsWeb & Class WA-Bot',
    role: 'Community Hosting & Bot',
    status: '30+ Profiles',
    summary:
      'Hosting portofolio untuk 30+ teman sekelas jurusan RPL lengkap dengan Magic Pill router, ditambah bot WA kelas Baileys & @nizamai.',
    details:
      'Inisiatif bikin ekosistem portofolio bareng satu kelas plus bot otomatisasi WhatsApp jadwal kelas & pengingat PR terintegrasi Supabase.',
    highlights: [
      'Menampung 30+ web portofolio teman sekelas RPL',
      'Bot WA Multi-Device (Baileys) buat jadwal kelas, PR, & stiker',
      'Asisten @nizamai yang santai dan langsung to the point',
    ],
    stack: ['Node.js', 'Baileys MD', 'Supabase', 'Static Edge'],
  },
];

// All 16 authentic photos & captions from studentsweb/zim/galeri.html
export const GALLERY_ITEMS: GalleryItem[] = [
  {
    src: '/img/code1.jpeg',
    file: 'code1.jpeg',
    caption: 'aku, vscode, dan firefox',
    title: 'Aku, VS Code, dan Firefox',
    desc: 'Coding session harian bareng VS Code dan Firefox.',
    cat: 'code',
  },
  {
    src: '/img/code2.jpg',
    file: 'code2.jpg',
    caption: 'ngoding di temenin cucunguk',
    title: 'Ngoding Ditemenin Cucunguk',
    desc: 'Sesi ngulik proyek web tengah malam bareng tamu tak diundang.',
    cat: 'code',
  },
  {
    src: '/img/code3.jpg',
    file: 'code3.jpg',
    caption: 'claudeai the best',
    title: 'Pair Programming Session',
    desc: 'Debugging, eksperimen fitur baru, dan iterasi cepat.',
    cat: 'code',
  },
  {
    src: '/img/music.jpeg',
    file: 'music.jpeg',
    caption: 'pyano',
    title: 'Pyano Session',
    desc: 'Latihan harian sinkronisasi tangan kiri dan kanan.',
    cat: 'music',
  },
  {
    src: '/img/music3.jpg',
    file: 'music3.jpg',
    caption: 'miaw piano',
    title: 'Miaw Piano',
    desc: 'Sesi latihan santai, earphone in, dunia luar off.',
    cat: 'music',
  },
  {
    src: '/img/music2.jpeg',
    file: 'music2.jpeg',
    caption: 'bongkar pyano',
    title: 'Bongkar Pyano',
    desc: 'Bukan cuma dimainin—pianonya pun ikut dibongkar buat lihat dalemannya.',
    cat: 'music',
  },
  {
    src: '/img/tech1.jpg',
    file: 'tech1.jpg',
    caption: 'bongkar laptop',
    title: 'Bongkar Laptop',
    desc: 'Teardown laptop, bersihin debu, cek thermal & jalur sirkuit.',
    cat: 'tech',
  },
  {
    src: '/img/tech2.jpg',
    file: 'tech2.jpg',
    caption: 'nyoba microcontroller',
    title: 'Nyoba Microcontroller',
    desc: 'Rakit, uji rangkaian, benerin, ulangi.',
    cat: 'tech',
  },
  {
    src: '/img/tech3.jpg',
    file: 'tech3.jpg',
    caption: 'bass booster cenah',
    title: 'Bass Booster Cenah',
    desc: 'Eksperimen rangkaian audio & proyek elektronika DIY.',
    cat: 'tech',
  },
  {
    src: '/img/tech4.jpg',
    file: 'tech4.jpg',
    caption: 'rakit speaker',
    title: 'Rakit Speaker',
    desc: 'Nyolder modul power, ampli mini, dan komponen audio.',
    cat: 'tech',
  },
  {
    src: '/img/tech5.jpg',
    file: 'tech5.jpg',
    caption: 'flash hape',
    title: 'Flash Hape',
    desc: 'Flashing ROM, mode EDL, dan ngulik sistem smartphone.',
    cat: 'tech',
  },
  {
    src: '/img/tech6.jpg',
    file: 'tech6.jpg',
    caption: 'benerin hp samwan',
    title: 'Benerin HP Samwan',
    desc: 'Bantuin benerin perangkat keras dan software HP teman.',
    cat: 'tech',
  },
  {
    src: '/img/tech7.jpg',
    file: 'tech7.jpg',
    caption: 'bongkar proyektor',
    title: 'Bongkar Proyektor',
    desc: 'Sampai proyektor pun nggak selamat dari obeng.',
    cat: 'tech',
  },
  {
    src: '/img/random4.jpg',
    file: 'random4.jpg',
    caption: 'miaw',
    title: 'Miaw',
    desc: 'Momen random di luar layar koding.',
    cat: 'random',
  },
  {
    src: '/img/random1.jpeg',
    file: 'random1.jpeg',
    caption: 'ukas hutaj uka',
    title: 'Ukas Hutaj Uka',
    desc: 'Kadang yang random itu yang paling berkesan.',
    cat: 'random',
  },
  {
    src: '/img/random3.jpg',
    file: 'random3.jpg',
    caption: 'miau',
    title: 'Miau',
    desc: 'Arsip momen random harian.',
    cat: 'random',
  },
];

export const SUPABASE_GUESTBOOK = {
  url: 'https://vttmwtlqzbbiaromohrp.supabase.co',
  anonKey:
    'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ0dG13dGxxemJiaWFyb21vaHJwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjUyNjg4NTMsImV4cCI6MjA4MDg0NDg1M30.16SwOEqD5ZNAgk1oWhLrL41Eqw4kkeAKTyHxkSqmpiY',
};
