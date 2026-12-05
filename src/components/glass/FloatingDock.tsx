import { useLocation, useNavigate } from 'react-router-dom';
import {
  FileText,
  Home,
  Image,
  QrCode,
  Radio,
  Scissors,
  ShieldCheck,
  Search,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

interface DockItemData {
  id: string;
  label: string;
  path?: string;
  onClick?: () => void;
  icon: LucideIcon;
  gradient: string;
}

export function FloatingDock({ onOpenCommand }: { onOpenCommand: () => void }) {
  const navigate = useNavigate();
  const location = useLocation();

  const items: DockItemData[] = [
    {
      id: 'home',
      label: 'Beranda',
      path: '/',
      icon: Home,
      gradient: 'from-sky-400/80 to-blue-600/80',
    },
    {
      id: 'drop',
      label: 'NimiDrop',
      path: '/tools/nimi-drop',
      icon: Radio,
      gradient: 'from-cyan-400/80 to-teal-600/80',
    },
    {
      id: 'audio',
      label: 'Audio Cutter',
      path: '/tools/audio-cutter',
      icon: Scissors,
      gradient: 'from-violet-400/80 to-purple-600/80',
    },
    {
      id: 'image',
      label: 'Image Studio',
      path: '/tools/image-studio',
      icon: Image,
      gradient: 'from-fuchsia-400/80 to-pink-600/80',
    },
    {
      id: 'pdf',
      label: 'PDF Toolkit',
      path: '/tools/pdf-toolkit',
      icon: FileText,
      gradient: 'from-indigo-400/80 to-blue-700/80',
    },
    {
      id: 'ktp',
      label: 'Watermark KTP',
      path: '/tools/ktp-watermark',
      icon: ShieldCheck,
      gradient: 'from-emerald-400/80 to-teal-700/80',
    },
    {
      id: 'qr',
      label: 'QR & WA',
      path: '/tools/qr-wa-studio',
      icon: QrCode,
      gradient: 'from-cyan-500/80 to-indigo-600/80',
    },
    {
      id: 'search',
      label: 'Cari (Ctrl+K)',
      onClick: onOpenCommand,
      icon: Search,
      gradient: 'from-slate-500/70 to-slate-700/80',
    },
  ];

  return (
    <div className="fixed bottom-4 inset-x-0 z-40 flex justify-center px-3 pointer-events-none">
      <div className="pointer-events-auto ios-glass-strong rounded-[26px] px-3 pt-2.5 pb-1.5 flex items-center gap-2 overflow-x-auto max-w-full">
        {items.map((item) => {
          const Icon = item.icon;
          const active = item.path ? location.pathname === item.path : false;
          return (
            <div key={item.id} className="relative flex flex-col items-center group">
              <span className="pointer-events-none hidden sm:block absolute -top-9 px-2.5 py-1 rounded-xl bg-slate-900/95 border border-white/15 text-[11px] font-medium text-white opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                {item.label}
              </span>

              <button
                onClick={() => {
                  if (item.onClick) item.onClick();
                  else if (item.path) navigate(item.path);
                }}
                aria-label={item.label}
                className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${item.gradient} border border-white/25 shadow-md flex items-center justify-center text-white transition-transform duration-200 ease-out hover:-translate-y-1 hover:scale-110 active:scale-95 cursor-pointer`}
              >
                <Icon className="w-5 h-5" />
              </button>

              <span
                className={`mt-1 h-1 w-1 rounded-full ${
                  active ? 'bg-cyan-300' : 'bg-transparent'
                }`}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
