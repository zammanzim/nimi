export interface EditorialProject {
  id: string;
  year: string;
  name: string;
  role: string;
  summary: string;
  details: string;
  stack: string[];
  href?: string;
  hrefLabel?: string;
}

export const CRAFT_PILLARS = [
  {
    index: '01',
    title: 'Web & Edge Systems',
    body: 'Membangun aplikasi web yang cepat dan fungsional—dari portal belajar sekolah berbasis Cloudflare Workers & SQLite D1, PWA ringan, hingga utilitas client-side tanpa beban server.',
  },
  {
    index: '02',
    title: 'Hardware & Elektronika',
    body: 'Rasa penasaran yang melampaui layar: membongkar laptop, flashing smartphone mode EDL, menyolder modul audio & power supply, sampai merakit otomasi ruangan dengan ESP32.',
  },
  {
    index: '03',
    title: 'Piano Otodidak',
    body: 'Berawal dari nekat membeli piano sendiri dan berlatih setiap hari. Koding melatih ketajaman logika, sedangkan musik menjaga kepekaan rasa dan ritme.',
  },
];

export const EDITORIAL_PROJECTS: EditorialProject[] = [
  {
    id: 'nimi-tools',
    year: '2026',
    name: 'Nimi Tools',
    role: 'Client-Side Utility Suite',
    summary:
      'Kumpulan alat harian pribadi—transfer file P2P, potong audio, kompres gambar massal, olah PDF, dan watermark KTP—100% jalan di browser tanpa iklan.',
    details:
      'Dipisahkan khusus di subdomain tools.nimi.my.id supaya ringan dan fokus sebagai workspace utilitas pribadi dengan WebRTC, Web Audio API, dan pdf-lib.',
    stack: ['React', 'TypeScript', 'WebRTC', 'Web Audio API'],
    href: 'https://tools.nimi.my.id',
    hrefLabel: 'tools.nimi.my.id',
  },
  {
    id: 'elearniz',
    year: '2026',
    name: 'E-Learniz v3',
    role: 'Edge Learning Platform',
    summary:
      'Platform materi, latihan soal, dan manajemen kelas yang dibangun ulang untuk kecepatan maksimal di atas Cloudflare Workers dan D1 SQLite.',
    details:
      'Mendukung multi-role (siswa, pengurus kelas, admin), perpindahan kelas dinamis, serta rekap nilai otomatis tanpa ketergantungan framework berat.',
    stack: ['Cloudflare Workers', 'D1 SQLite', 'REST API', 'PWA'],
  },
  {
    id: 'osistarpanone',
    year: '2026',
    name: 'OSIS Tarpan One',
    role: 'Official School PWA',
    summary:
      'Portal informasi resmi, arsip prestasi, struktur bidang, dan ruang aspirasi online untuk siswa SMK Taruna Harapan 1 Cipatat.',
    details:
      'Dirancang mobile-first dengan dukungan Progressive Web App, gestur navigasi swipe, dan bottom sheet agar nyaman diakses langsung dari ponsel.',
    stack: ['PWA', 'Service Worker', 'Mobile UI'],
  },
  {
    id: 'terasmbun',
    year: '2026',
    name: 'Teras Mbun POS',
    role: 'F&B Ordering & Kitchen Display',
    summary:
      'Sistem pemesanan makanan mandiri oleh tamu yang langsung terhubung ke layar antrean dapur dan panel kasir secara real-time.',
    details:
      'Menyatukan alur menu pelanggan, kitchen display monitor (KDS), serta pencatatan transaksi kedai dalam satu web app ringan.',
    stack: ['Live State', 'POS System', 'PWA'],
  },
  {
    id: 'community-bot',
    year: '2025',
    name: 'StudentsWeb & Class Bot',
    role: 'Community Hosting & Automation',
    summary:
      'Inisiatif hosting portofolio bagi 30+ teman sekelas RPL serta bot WhatsApp multi-device untuk jadwal kelas dan asisten otomatis.',
    details:
      'Memadukan Baileys Multi-Device, Supabase, dan navigasi lintas-profil agar teman satu angkatan punya ruang karya sendiri di internet.',
    stack: ['Node.js', 'Baileys MD', 'Supabase'],
  },
];

export const CURATED_PHOTOS = [
  {
    src: '/img/random4.jpg',
    caption: 'Meja kerja, editor kode, dan eksperimen harian.',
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
