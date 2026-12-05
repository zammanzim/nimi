import { useState } from 'react';
import JSZip from 'jszip';
import { Archive, Download, Image as ImageIcon, Trash2, Upload } from 'lucide-react';
import { ToolLayout } from '../../components/tool-shell/ToolLayout';

interface ConvertedImage {
  id: string;
  originalName: string;
  originalSize: number;
  outputBlob: Blob;
  outputUrl: string;
  outputName: string;
  width: number;
  height: number;
}

function fmtSize(b: number) {
  if (b < 1024) return `${b} B`;
  if (b < 1024 * 1024) return `${(b / 1024).toFixed(1)} KB`;
  return `${(b / (1024 * 1024)).toFixed(2)} MB`;
}

export default function ImageStudioTool() {
  const [format, setFormat] = useState<'image/webp' | 'image/jpeg' | 'image/png'>('image/webp');
  const [quality, setQuality] = useState(82);
  const [maxWidth, setMaxWidth] = useState<number>(0); // 0 = original
  const [results, setResults] = useState<ConvertedImage[]>([]);
  const [processing, setProcessing] = useState(false);

  const convertSingleFile = (
    file: File,
    targetMime: 'image/webp' | 'image/jpeg' | 'image/png',
    q: number,
    limitW: number
  ): Promise<ConvertedImage> =>
    new Promise((resolve, reject) => {
      const img = new window.Image();
      const srcUrl = URL.createObjectURL(file);
      img.onload = () => {
        URL.revokeObjectURL(srcUrl);
        let w = img.naturalWidth;
        let h = img.naturalHeight;
        if (limitW > 0 && w > limitW) {
          h = Math.round((h * limitW) / w);
          w = limitW;
        }

        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) return reject(new Error('Canvas error'));

        if (targetMime === 'image/jpeg') {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, w, h);
        }
        ctx.drawImage(img, 0, 0, w, h);

        canvas.toBlob(
          (blob) => {
            if (!blob) return reject(new Error('Blob error'));
            const ext =
              targetMime === 'image/webp' ? 'webp' : targetMime === 'image/jpeg' ? 'jpg' : 'png';
            const base = file.name.replace(/\.[^/.]+$/, '');
            const outputName = `${base}.${ext}`;
            resolve({
              id: `${Date.now()}-${Math.random()}`,
              originalName: file.name,
              originalSize: file.size,
              outputBlob: blob,
              outputUrl: URL.createObjectURL(blob),
              outputName,
              width: w,
              height: h,
            });
          },
          targetMime,
          q / 100
        );
      };
      img.onerror = () => reject(new Error('Image load error'));
      img.src = srcUrl;
    });

  const handleUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setProcessing(true);
    try {
      const items: ConvertedImage[] = [];
      for (const file of Array.from(files)) {
        if (!file.type.startsWith('image/')) continue;
        const converted = await convertSingleFile(file, format, quality, maxWidth);
        items.push(converted);
      }
      setResults((prev) => [...items, ...prev]);
    } finally {
      setProcessing(false);
    }
  };

  const downloadZip = async () => {
    if (results.length === 0) return;
    const zip = new JSZip();
    results.forEach((r) => {
      zip.file(r.outputName, r.outputBlob);
    });
    const blob = await zip.generateAsync({ type: 'blob' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nimi-images-${results.length}.zip`;
    a.click();
  };

  return (
    <ToolLayout
      title="Bulk Image Converter & Compressor"
      tagline="Ubah banyak gambar sekaligus ke WebP / JPG / PNG & hemat ukuran file sampai 85%"
      icon={ImageIcon}
      accentGradient="from-fuchsia-400 to-pink-600"
    >
      <div className="space-y-6">
        {/* Controls Panel */}
        <div className="ios-glass rounded-[28px] p-6 grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-300">Format Tujuan</label>
            <div className="grid grid-cols-3 gap-1.5 ios-well p-1 rounded-2xl">
              {(
                [
                  { mime: 'image/webp', label: 'WebP' },
                  { mime: 'image/jpeg', label: 'JPG' },
                  { mime: 'image/png', label: 'PNG' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.mime}
                  onClick={() => setFormat(opt.mime)}
                  className={`py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    format === opt.mime
                      ? 'bg-white/20 text-white shadow'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span className="font-semibold text-slate-300">Kualitas Kompresi</span>
              <span className="font-mono text-cyan-300">{quality}%</span>
            </div>
            <input
              type="range"
              min={15}
              max={100}
              value={quality}
              onChange={(e) => setQuality(Number(e.target.value))}
              disabled={format === 'image/png'}
              className="w-full accent-pink-400 mt-2 disabled:opacity-40"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-300">Batas Lebar (Resize)</label>
            <select
              value={maxWidth}
              onChange={(e) => setMaxWidth(Number(e.target.value))}
              className="w-full ios-well rounded-2xl px-3.5 py-2.5 text-xs font-semibold text-white bg-slate-900/70 focus:outline-none"
            >
              <option value={0}>Ukuran Asli (Tanpa Resize)</option>
              <option value={1920}>Full HD (Maks 1920px)</option>
              <option value={1280}>HD Web (Maks 1280px)</option>
              <option value={800}>Thumbnail Ringan (Maks 800px)</option>
            </select>
          </div>
        </div>

        {/* Upload Dropzone */}
        <label className="ios-glass rounded-[32px] p-10 flex flex-col items-center justify-center text-center border-2 border-dashed border-white/20 hover:border-pink-400/50 transition-all cursor-pointer">
          <input
            type="file"
            accept="image/*"
            multiple
            onChange={(e) => handleUpload(e.target.files)}
            className="hidden"
          />
          <Upload className="w-9 h-9 text-pink-300 mb-3" />
          <div className="text-base sm:text-lg font-bold text-white">
            {processing ? 'Memproses Gambar...' : 'Klik atau Drop Banyak Gambar Sekaligus'}
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Mendukung JPG, PNG, WebP, GIF • Otomatis dikonversi sesuai pengaturan di atas
          </p>
        </label>

        {/* Results */}
        {results.length > 0 && (
          <div className="ios-glass rounded-[28px] p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="text-sm font-bold text-white">
                Hasil Konversi ({results.length} gambar)
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setResults([])}
                  className="ios-pill-btn rounded-xl px-3 py-2 text-xs font-medium text-rose-300 flex items-center gap-1.5 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Bersihkan</span>
                </button>
                <button
                  onClick={downloadZip}
                  className="ios-accent-btn rounded-xl px-4 py-2 text-xs font-bold text-white flex items-center gap-1.5 cursor-pointer"
                >
                  <Archive className="w-3.5 h-3.5" />
                  <span>Download Semua (.ZIP)</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {results.map((item) => {
                const savedPct = Math.round(
                  ((item.originalSize - item.outputBlob.size) / item.originalSize) * 100
                );
                return (
                  <div
                    key={item.id}
                    className="ios-well rounded-2xl p-3 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={item.outputUrl}
                        alt={item.outputName}
                        className="w-12 h-12 rounded-xl object-cover shrink-0 border border-white/15"
                      />
                      <div className="min-w-0">
                        <div className="text-xs sm:text-sm font-semibold text-white truncate">
                          {item.outputName}
                        </div>
                        <div className="text-[11px] text-slate-400 flex items-center gap-2">
                          <span>
                            {fmtSize(item.originalSize)} →{' '}
                            <strong className="text-cyan-300">{fmtSize(item.outputBlob.size)}</strong>
                          </span>
                          {savedPct > 0 && (
                            <span className="text-emerald-300 font-semibold">-{savedPct}%</span>
                          )}
                        </div>
                      </div>
                    </div>

                    <a
                      href={item.outputUrl}
                      download={item.outputName}
                      className="ios-pill-btn rounded-xl p-2.5 text-white hover:text-cyan-300 shrink-0"
                      title="Download"
                    >
                      <Download className="w-4 h-4" />
                    </a>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
