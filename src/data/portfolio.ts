export interface SimpleProject {
  id: string;
  name: string;
  desc: string;
  stack: string;
  tag: string;
}

export const SELECTED_PROJECTS: SimpleProject[] = [
  {
    id: 'elearniz',
    name: 'E-Learniz v3',
    desc: 'Platform materi & kuis sekolah ringan di edge network.',
    stack: 'Cloudflare Workers • D1',
    tag: 'LMS',
  },
  {
    id: 'osistarpanone',
    name: 'OSIS Tarpan One',
    desc: 'Portal PWA informasi kegiatan & aspirasi online siswa.',
    stack: 'PWA • Mobile UI',
    tag: 'Sekolah',
  },
  {
    id: 'terasmbun',
    name: 'Teras Mbun POS',
    desc: 'Pemesanan menu dari meja yang langsung masuk ke layar dapur.',
    stack: 'POS • Live State',
    tag: 'UMKM',
  },
  {
    id: 'wabot',
    name: 'Class Bot & StudentsWeb',
    desc: 'Bot WA otomatis satu kelas & hosting 30+ web teman RPL.',
    stack: 'Node.js • Supabase',
    tag: 'Komunitas',
  },
];
