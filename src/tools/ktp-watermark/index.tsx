import { useEffect, useRef, useState } from 'react';
import { Download, RotateCcw, ShieldCheck, Upload } from 'lucide-react';
import { ToolLayout } from '../../components/tool-shell/ToolLayout';

export default function KtpWatermarkTool() {
  const today = new Date().toLocaleDateString('id-ID', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });

  const [imgEl, setImgEl] = useState<HTMLImageElement | null>(null);
  const [text, setText] = useState(`VERIFIKASI RESMI — ${today}`);
  const [opacity, setOpacity] = useState(38);
  const [color, setColor] = useState('#ef4444');
  const [tiled, setTiled] = useState(true);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const handleFile = (file: File | undefined) => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    const im = new window.Image();
    im.onload = () => {
      setImgEl(im);
    };
    im.src = url;
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !imgEl) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = imgEl.naturalWidth;
    canvas.height = imgEl.naturalHeight;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(imgEl, 0, 0);

    const fontSize = Math.max(20, Math.round(canvas.width * 0.042));
    ctx.save();
    ctx.globalAlpha = opacity / 100;
    ctx.fillStyle = color;
    ctx.font = `800 ${fontSize}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.rotate((-24 * Math.PI) / 180);

    if (tiled) {
      const stepX = Math.max(fontSize * 9, canvas.width * 0.55);
      const stepY = Math.max(fontSize * 3.6, canvas.height * 0.24);
      for (let x = -canvas.width; x <= canvas.width; x += stepX) {
        for (let y = -canvas.height; y <= canvas.height; y += stepY) {
          ctx.fillText(text, x, y);
        }
      }
    } else {
      ctx.fillText(text, 0, 0);
    }

    ctx.restore();
  }, [imgEl, text, opacity, color, tiled]);

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const url = canvas.toDataURL('image/jpeg', 0.92);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dokumen-watermarked-${Date.now()}.jpg`;
    a.click();
  };

  return (
    <ToolLayout
      title="Watermark KTP & Dokumen Aman"
      tagline="Pasang tulisan verifikasi menyilang di foto KTP/SIM murni offline di browser lu"
      badge="Anti Kebocoran Data"
      icon={ShieldCheck}
      accentGradient="from-emerald-400 to-teal-600"
    >
      {!imgEl ? (
        <label className="ios-glass rounded-[32px] p-12 flex flex-col items-center justify-center text-center border-2 border-dashed border-white/20 hover:border-emerald-400/50 transition-all cursor-pointer">
          <input
            type="file"
            accept="image/*"
            onChange={(e) => handleFile(e.target.files?.[0])}
            className="hidden"
          />
          <Upload className="w-10 h-10 text-emerald-300 mb-3" />
          <div className="text-lg font-bold text-white">Pilih Foto KTP / Dokumen Penting</div>
          <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-md">
            100% aman—gambar tidak pernah dikirim keluar dari HP atau laptop lu.
          </p>
        </label>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Controls */}
          <div className="lg:col-span-5 ios-glass rounded-[28px] p-6 space-y-5">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300">Teks Watermark</label>
              <input
                type="text"
                value={text}
                onChange={(e) => setText(e.target.value)}
                className="w-full ios-well rounded-2xl px-4 py-3 text-sm text-white focus:outline-none focus:border-emerald-400/50"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="font-semibold text-slate-300">Ketebalan (Opacity)</span>
                <span className="font-mono text-emerald-300">{opacity}%</span>
              </div>
              <input
                type="range"
                min={10}
                max={85}
                value={opacity}
                onChange={(e) => setOpacity(Number(e.target.value))}
                className="w-full accent-emerald-400"
              />
            </div>

            <div className="space-y-2">
              <span className="text-xs font-semibold text-slate-300">Warna Stempel</span>
              <div className="flex gap-2">
                {[
                  { label: 'Merah', hex: '#ef4444' },
                  { label: 'Biru', hex: '#0ea5e9' },
                  { label: 'Putih', hex: '#ffffff' },
                  { label: 'Hitam', hex: '#0f172a' },
                ].map((c) => (
                  <button
                    key={c.hex}
                    onClick={() => setColor(c.hex)}
                    className={`flex-1 py-2 rounded-xl text-xs font-semibold border cursor-pointer ${
                      color === c.hex
                        ? 'border-emerald-400 bg-white/15 text-white'
                        : 'ios-well border-white/10 text-slate-300'
                    }`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setTiled((v) => !v)}
                className="flex-1 ios-well rounded-2xl py-2.5 text-xs font-semibold text-cyan-200 cursor-pointer"
              >
                Pola: {tiled ? 'Berulang Penuh (Aman)' : 'Satu Baris Tengah'}
              </button>
              <button
                onClick={() => setImgEl(null)}
                className="ios-pill-btn rounded-2xl p-2.5 text-slate-200 cursor-pointer"
                title="Ganti Gambar"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>

            <button
              onClick={handleDownload}
              className="w-full ios-accent-btn rounded-2xl py-3.5 text-sm font-bold text-white flex items-center justify-center gap-2 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Simpan Gambar Ber-Watermark</span>
            </button>
          </div>

          {/* Live Canvas Preview */}
          <div className="lg:col-span-7 ios-glass rounded-[28px] p-5 flex items-center justify-center">
            <canvas
              ref={canvasRef}
              className="max-w-full max-h-[65vh] rounded-2xl border border-white/15 shadow-2xl"
            />
          </div>
        </div>
      )}
    </ToolLayout>
  );
}
