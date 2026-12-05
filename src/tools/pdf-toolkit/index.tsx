import { useState } from 'react';
import { PDFDocument } from 'pdf-lib';
import { ArrowDown, ArrowUp, Download, FilePlus2, FileText, Scissors, Trash2 } from 'lucide-react';
import { ToolLayout } from '../../components/tool-shell/ToolLayout';

type Mode = 'merge' | 'split' | 'img2pdf';

function parsePageRanges(rangeStr: string, totalPages: number): number[] {
  const indices = new Set<number>();
  const parts = rangeStr.split(',').map((s) => s.trim());
  for (const part of parts) {
    if (!part) continue;
    if (part.includes('-')) {
      const [a, b] = part.split('-').map((n) => parseInt(n.trim(), 10));
      if (!isNaN(a) && !isNaN(b)) {
        const start = Math.max(1, Math.min(a, b));
        const end = Math.min(totalPages, Math.max(a, b));
        for (let p = start; p <= end; p++) indices.add(p - 1);
      }
    } else {
      const p = parseInt(part, 10);
      if (!isNaN(p) && p >= 1 && p <= totalPages) indices.add(p - 1);
    }
  }
  return Array.from(indices).sort((x, y) => x - y);
}

export default function PdfToolkitTool() {
  const [mode, setMode] = useState<Mode>('merge');
  const [files, setFiles] = useState<File[]>([]);
  const [splitFile, setSplitFile] = useState<File | null>(null);
  const [splitPageCount, setSplitPageCount] = useState(0);
  const [rangeInput, setRangeInput] = useState('1');
  const [imgFiles, setImgFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);

  const downloadPdfBytes = (bytes: Uint8Array, name: string) => {
    const blob = new Blob([bytes as unknown as BlobPart], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  };

  const handleMerge = async () => {
    if (files.length < 2) return;
    setBusy(true);
    try {
      const merged = await PDFDocument.create();
      for (const f of files) {
        const buf = await f.arrayBuffer();
        const doc = await PDFDocument.load(buf);
        const copied = await merged.copyPages(doc, doc.getPageIndices());
        copied.forEach((p) => merged.addPage(p));
      }
      const out = await merged.save();
      downloadPdfBytes(out, 'nimi-merged.pdf');
    } catch {
      alert('Gagal menggabungkan PDF. Pastikan PDF tidak terkunci password.');
    } finally {
      setBusy(false);
    }
  };

  const handleSplitUpload = async (f: File | undefined) => {
    if (!f) return;
    try {
      const buf = await f.arrayBuffer();
      const doc = await PDFDocument.load(buf);
      setSplitFile(f);
      setSplitPageCount(doc.getPageCount());
      setRangeInput(doc.getPageCount() > 1 ? `1-${Math.min(2, doc.getPageCount())}` : '1');
    } catch {
      alert('Gagal membaca PDF.');
    }
  };

  const handleSplitExtract = async () => {
    if (!splitFile) return;
    setBusy(true);
    try {
      const buf = await splitFile.arrayBuffer();
      const src = await PDFDocument.load(buf);
      const idxs = parsePageRanges(rangeInput, src.getPageCount());
      if (idxs.length === 0) {
        alert('Rentang halaman tidak valid!');
        return;
      }
      const outDoc = await PDFDocument.create();
      const pages = await outDoc.copyPages(src, idxs);
      pages.forEach((p) => outDoc.addPage(p));
      const out = await outDoc.save();
      downloadPdfBytes(out, `extracted-${splitFile.name}`);
    } finally {
      setBusy(false);
    }
  };

  const handleImagesToPdf = async () => {
    if (imgFiles.length === 0) return;
    setBusy(true);
    try {
      const pdfDoc = await PDFDocument.create();
      for (const file of imgFiles) {
        const imgDataUrl = await new Promise<string>((res) => {
          const img = new window.Image();
          const u = URL.createObjectURL(file);
          img.onload = () => {
            URL.revokeObjectURL(u);
            const canvas = document.createElement('canvas');
            canvas.width = img.naturalWidth;
            canvas.height = img.naturalHeight;
            const ctx = canvas.getContext('2d')!;
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.drawImage(img, 0, 0);
            res(canvas.toDataURL('image/jpeg', 0.9));
          };
          img.src = u;
        });

        const jpgImage = await pdfDoc.embedJpg(imgDataUrl);
        const page = pdfDoc.addPage([jpgImage.width, jpgImage.height]);
        page.drawImage(jpgImage, {
          x: 0,
          y: 0,
          width: jpgImage.width,
          height: jpgImage.height,
        });
      }
      const out = await pdfDoc.save();
      downloadPdfBytes(out, 'nimi-scans.pdf');
    } finally {
      setBusy(false);
    }
  };

  const moveItem = <T,>(arr: T[], idx: number, dir: -1 | 1, setter: (v: T[]) => void) => {
    const next = [...arr];
    const target = idx + dir;
    if (target < 0 || target >= next.length) return;
    [next[idx], next[target]] = [next[target], next[idx]];
    setter(next);
  };

  return (
    <ToolLayout
      title="PDF Toolkit All-in-One"
      tagline="Gabung banyak PDF, pisah halaman tertentu, atau ubah kumpulan foto scan jadi PDF rapi"
      icon={FileText}
      accentGradient="from-sky-400 to-indigo-600"
    >
      <div className="space-y-6">
        {/* Mode Switcher */}
        <div className="ios-glass rounded-2xl p-1.5 grid grid-cols-3 gap-1.5 max-w-lg">
          {(
            [
              { id: 'merge', label: 'Gabung PDF' },
              { id: 'split', label: 'Pisah Halaman' },
              { id: 'img2pdf', label: 'Gambar → PDF' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              onClick={() => setMode(tab.id)}
              className={`py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                mode === tab.id ? 'ios-accent-btn text-white' : 'text-slate-300 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* 1. MERGE MODE */}
        {mode === 'merge' && (
          <div className="ios-glass rounded-[28px] p-6 space-y-5">
            <label className="ios-well rounded-3xl p-8 flex flex-col items-center justify-center text-center border border-dashed border-white/20 hover:border-cyan-400/50 cursor-pointer">
              <input
                type="file"
                accept="application/pdf"
                multiple
                onChange={(e) => {
                  if (e.target.files) setFiles((prev) => [...prev, ...Array.from(e.target.files!)]);
                }}
                className="hidden"
              />
              <FilePlus2 className="w-8 h-8 text-cyan-300 mb-2" />
              <div className="text-sm sm:text-base font-bold text-white">
                Tambah File PDF untuk Digabung
              </div>
              <div className="text-xs text-slate-400 mt-0.5">
                Bisa urutkan posisinya sebelum digabung jadi satu
              </div>
            </label>

            {files.length > 0 && (
              <div className="space-y-2.5">
                {files.map((f, i) => (
                  <div
                    key={`${f.name}-${i}`}
                    className="ios-well rounded-2xl p-3 flex items-center justify-between gap-3"
                  >
                    <span className="text-xs sm:text-sm font-medium text-white truncate">
                      {i + 1}. {f.name}
                    </span>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        onClick={() => moveItem(files, i, -1, setFiles)}
                        className="ios-pill-btn p-1.5 rounded-lg text-slate-200 cursor-pointer"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => moveItem(files, i, 1, setFiles)}
                        className="ios-pill-btn p-1.5 rounded-lg text-slate-200 cursor-pointer"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => setFiles(files.filter((_, idx) => idx !== i))}
                        className="ios-pill-btn p-1.5 rounded-lg text-rose-300 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}

                <div className="pt-2 flex justify-end">
                  <button
                    disabled={files.length < 2 || busy}
                    onClick={handleMerge}
                    className="ios-accent-btn rounded-2xl px-6 py-3 text-xs sm:text-sm font-bold text-white flex items-center gap-2 disabled:opacity-40 cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    <span>{busy ? 'Menggabungkan...' : `Gabung ${files.length} PDF Sekarang`}</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* 2. SPLIT MODE */}
        {mode === 'split' && (
          <div className="ios-glass rounded-[28px] p-6 space-y-5">
            <label className="ios-well rounded-3xl p-8 flex flex-col items-center justify-center text-center border border-dashed border-white/20 hover:border-cyan-400/50 cursor-pointer">
              <input
                type="file"
                accept="application/pdf"
                onChange={(e) => handleSplitUpload(e.target.files?.[0])}
                className="hidden"
              />
              <Scissors className="w-8 h-8 text-violet-300 mb-2" />
              <div className="text-sm sm:text-base font-bold text-white">
                {splitFile ? splitFile.name : 'Pilih File PDF yang Mau Dipisah'}
              </div>
              {splitPageCount > 0 && (
                <div className="text-xs text-cyan-300 mt-1">
                  Total terdeteksi: {splitPageCount} halaman
                </div>
              )}
            </label>

            {splitFile && (
              <div className="flex flex-col sm:flex-row items-stretch sm:items-end gap-3">
                <div className="flex-1 space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300">
                    Halaman yang diambil (contoh: <code className="text-cyan-300">1-3, 5</code>)
                  </label>
                  <input
                    type="text"
                    value={rangeInput}
                    onChange={(e) => setRangeInput(e.target.value)}
                    className="w-full ios-well rounded-2xl px-4 py-3 text-sm font-mono text-white focus:outline-none"
                  />
                </div>
                <button
                  onClick={handleSplitExtract}
                  disabled={busy}
                  className="ios-accent-btn rounded-2xl px-6 py-3 text-xs sm:text-sm font-bold text-white flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Ekstrak PDF</span>
                </button>
              </div>
            )}
          </div>
        )}

        {/* 3. IMAGES TO PDF */}
        {mode === 'img2pdf' && (
          <div className="ios-glass rounded-[28px] p-6 space-y-5">
            <label className="ios-well rounded-3xl p-8 flex flex-col items-center justify-center text-center border border-dashed border-white/20 hover:border-cyan-400/50 cursor-pointer">
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={(e) => {
                  if (e.target.files)
                    setImgFiles((prev) => [...prev, ...Array.from(e.target.files!)]);
                }}
                className="hidden"
              />
              <FilePlus2 className="w-8 h-8 text-emerald-300 mb-2" />
              <div className="text-sm sm:text-base font-bold text-white">
                Pilih Foto Tugas / Scan Dokumen
              </div>
              <div className="text-xs text-slate-400 mt-0.5">
                Semua gambar akan disusun otomatis menjadi 1 file PDF
              </div>
            </label>

            {imgFiles.length > 0 && (
              <div className="space-y-3">
                <div className="space-y-2">
                  {imgFiles.map((f, i) => (
                    <div
                      key={`${f.name}-${i}`}
                      className="ios-well rounded-2xl p-3 flex items-center justify-between gap-3"
                    >
                      <span className="text-xs sm:text-sm text-white truncate">
                        Halaman {i + 1}: {f.name}
                      </span>
                      <button
                        onClick={() => setImgFiles(imgFiles.filter((_, idx) => idx !== i))}
                        className="ios-pill-btn p-1.5 rounded-lg text-rose-300 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
                <div className="flex justify-end">
                  <button
                    onClick={handleImagesToPdf}
                    disabled={busy}
                    className="ios-accent-btn rounded-2xl px-6 py-3 text-xs sm:text-sm font-bold text-white flex items-center gap-2 cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    <span>{busy ? 'Membuat PDF...' : `Jadikan PDF (${imgFiles.length} hal)`}</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
