import { lazy } from 'react';
import { FileText, Image, QrCode, Radio, Scissors, ShieldCheck } from 'lucide-react';
import type { ToolDefinition } from './types';

export const TOOLS: ToolDefinition[] = [
  {
    slug: 'nimi-drop',
    name: 'NimiDrop P2P & Quick Paste',
    shortName: 'NimiDrop',
    tagline: 'Transfer file & teks HP ↔ Laptop tanpa server',
    description:
      'Kirim file ukuran bebas dan sinkronisasi teks/link secara peer-to-peer lewat kode PIN 4 digit atau scan QR.',
    category: 'sharing',
    badge: 'WebRTC P2P',
    accentGradient: 'from-cyan-400 to-blue-600',
    icon: Radio,
    featured: true,
    component: lazy(() => import('./nimi-drop')),
  },
  {
    slug: 'audio-cutter',
    name: 'Audio Cutter & Studio',
    shortName: 'Audio Cutter',
    tagline: 'Potong lagu MP3/WAV dengan waveform & fade',
    description:
      'Potong bagian lagu favorit atau rekaman suara dengan visualisasi waveform presisi serta efek Smooth Fade In/Out.',
    category: 'media',
    badge: 'Web Audio',
    accentGradient: 'from-violet-400 to-purple-600',
    icon: Scissors,
    featured: true,
    component: lazy(() => import('./audio-cutter')),
  },
  {
    slug: 'image-studio',
    name: 'Bulk Image Converter & Compressor',
    shortName: 'Image Studio',
    tagline: 'Ubah ke WebP/JPG/PNG & kompres 80%',
    description:
      'Konversi banyak gambar sekaligus ke WebP, JPG, atau PNG, kecilkan ukuran file drastis, dan unduh dalam 1 ZIP.',
    category: 'image',
    badge: 'Bulk + ZIP',
    accentGradient: 'from-fuchsia-400 to-pink-600',
    icon: Image,
    featured: true,
    component: lazy(() => import('./image-studio')),
  },
  {
    slug: 'pdf-toolkit',
    name: 'PDF Toolkit All-in-One',
    shortName: 'PDF Toolkit',
    tagline: 'Gabung PDF, pisah halaman, & Gambar ke PDF',
    description:
      'Gabungkan beberapa dokumen PDF, ekstrak rentang halaman tertentu, atau susun foto tugas jadi satu PDF rapi.',
    category: 'pdf',
    badge: 'pdf-lib',
    accentGradient: 'from-sky-400 to-indigo-600',
    icon: FileText,
    featured: true,
    component: lazy(() => import('./pdf-toolkit')),
  },
  {
    slug: 'ktp-watermark',
    name: 'Watermark KTP & Dokumen Aman',
    shortName: 'Watermark KTP',
    tagline: 'Pelindung verifikasi dokumen 100% lokal',
    description:
      'Tambahkan teks verifikasi menyilang di foto KTP/SIM sebelum dikirim online—100% diproses offline di browser lu.',
    category: 'privacy',
    badge: '100% Offline',
    accentGradient: 'from-emerald-400 to-teal-600',
    icon: ShieldCheck,
    featured: true,
    component: lazy(() => import('./ktp-watermark')),
  },
  {
    slug: 'qr-wa-studio',
    name: 'QR Studio & WA Direct',
    shortName: 'QR & WA',
    tagline: 'QR Link/Wi-Fi custom warna & chat WA cepat',
    description:
      'Buat QR Code warna custom, QR auto-connect Wi-Fi rumah, atau mulai chat WhatsApp tanpa perlu simpan nomor HP.',
    category: 'utility',
    badge: 'Instan',
    accentGradient: 'from-cyan-500 to-indigo-600',
    icon: QrCode,
    component: lazy(() => import('./qr-wa-studio')),
  },
];
