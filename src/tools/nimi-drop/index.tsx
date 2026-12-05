import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Peer from 'peerjs';
import type { DataConnection } from 'peerjs';
import QRCode from 'qrcode';
import {
  Check,
  Copy,
  Download,
  FileUp,
  Link2,
  Radio,
  RefreshCw,
  Send,
  Smartphone,
} from 'lucide-react';
import { ToolLayout } from '../../components/tool-shell/ToolLayout';

interface TransferItem {
  id: string;
  sender: 'me' | 'peer';
  kind: 'text' | 'file';
  text?: string;
  fileName?: string;
  fileSize?: number;
  mimeType?: string;
  blobUrl?: string;
  time: string;
}

interface WirePayload {
  kind: 'text' | 'file';
  text?: string;
  fileName?: string;
  fileSize?: number;
  mimeType?: string;
  buffer?: ArrayBuffer;
}

const PEER_PREFIX = 'nimidrop-v1-room-';

function randomPin() {
  const chars = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  let out = '';
  for (let i = 0; i < 4; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function NimiDropTool() {
  const [searchParams] = useSearchParams();
  const initialJoin = searchParams.get('room')?.toUpperCase() || '';

  const [myPin, setMyPin] = useState(() => randomPin());
  const [joinPin, setJoinPin] = useState(initialJoin);
  const [status, setStatus] = useState<'initializing' | 'waiting' | 'connecting' | 'connected' | 'error'>('initializing');
  const [errorMsg, setErrorMsg] = useState('');
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [textDraft, setTextDraft] = useState('');
  const [items, setItems] = useState<TransferItem[]>([]);

  const peerRef = useRef<Peer | null>(null);
  const connRef = useRef<DataConnection | null>(null);

  const attachConnection = (conn: DataConnection) => {
    connRef.current = conn;
    setStatus('connecting');

    conn.on('open', () => {
      setStatus('connected');
      setErrorMsg('');
    });

    conn.on('data', (raw) => {
      const data = raw as WirePayload;
      const now = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });

      if (data.kind === 'text' && data.text) {
        setItems((prev) => [
          {
            id: `${Date.now()}-${Math.random()}`,
            sender: 'peer',
            kind: 'text',
            text: data.text,
            time: now,
          },
          ...prev,
        ]);
      } else if (data.kind === 'file' && data.buffer && data.fileName) {
        const blob = new Blob([data.buffer], {
          type: data.mimeType || 'application/octet-stream',
        });
        const url = URL.createObjectURL(blob);
        setItems((prev) => [
          {
            id: `${Date.now()}-${Math.random()}`,
            sender: 'peer',
            kind: 'file',
            fileName: data.fileName,
            fileSize: data.fileSize || blob.size,
            mimeType: data.mimeType,
            blobUrl: url,
            time: now,
          },
          ...prev,
        ]);
      }
    });

    conn.on('close', () => {
      connRef.current = null;
      setStatus('waiting');
    });

    conn.on('error', () => {
      setErrorMsg('Koneksi terputus, coba hubungkan ulang.');
      setStatus('waiting');
    });
  };

  useEffect(() => {
    setStatus('initializing');
    const peer = new Peer(`${PEER_PREFIX}${myPin}`);
    peerRef.current = peer;

    peer.on('open', () => {
      setStatus('waiting');
      const shareUrl = `${window.location.origin}/tools/nimi-drop?room=${myPin}`;
      QRCode.toDataURL(shareUrl, {
        margin: 1,
        width: 200,
        color: { dark: '#ffffff', light: '#00000000' },
      })
        .then(setQrDataUrl)
        .catch(() => {});

      // Auto-connect if opened with ?room=XXXX from another device
      if (initialJoin && initialJoin !== myPin) {
        const outConn = peer.connect(`${PEER_PREFIX}${initialJoin}`, { reliable: true });
        attachConnection(outConn);
      }
    });

    peer.on('connection', (incoming) => {
      attachConnection(incoming);
    });

    peer.on('error', (err) => {
      if (err.type === 'unavailable-id') {
        setMyPin(randomPin());
      } else {
        setErrorMsg('Gagal menyambung ke room tersebut. Pastikan kode 4 digit benar & device lawan sedang membuka halaman ini.');
        setStatus('waiting');
      }
    });

    return () => {
      peer.destroy();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [myPin]);

  const connectToPeer = (e: React.FormEvent) => {
    e.preventDefault();
    const target = joinPin.trim().toUpperCase();
    if (!target || !peerRef.current) return;
    if (target === myPin) {
      setErrorMsg('Itu kode perangkat lu sendiri. Masukkan kode dari perangkat lawan!');
      return;
    }
    setErrorMsg('');
    const conn = peerRef.current.connect(`${PEER_PREFIX}${target}`, { reliable: true });
    attachConnection(conn);
  };

  const sendText = (e: React.FormEvent) => {
    e.preventDefault();
    if (!textDraft.trim() || !connRef.current || status !== 'connected') return;
    const msg = textDraft.trim();
    const payload: WirePayload = { kind: 'text', text: msg };
    connRef.current.send(payload);

    const now = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
    setItems((prev) => [
      { id: `${Date.now()}`, sender: 'me', kind: 'text', text: msg, time: now },
      ...prev,
    ]);
    setTextDraft('');
  };

  const sendFiles = async (files: FileList | null) => {
    if (!files || !connRef.current || status !== 'connected') return;
    for (const file of Array.from(files)) {
      const buffer = await file.arrayBuffer();
      const payload: WirePayload = {
        kind: 'file',
        fileName: file.name,
        fileSize: file.size,
        mimeType: file.type,
        buffer,
      };
      connRef.current.send(payload);

      const blobUrl = URL.createObjectURL(file);
      const now = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
      setItems((prev) => [
        {
          id: `${Date.now()}-${file.name}`,
          sender: 'me',
          kind: 'file',
          fileName: file.name,
          fileSize: file.size,
          mimeType: file.type,
          blobUrl,
          time: now,
        },
        ...prev,
      ]);
    }
  };

  const copyText = (id: string, val: string) => {
    navigator.clipboard.writeText(val);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  return (
    <ToolLayout
      title="NimiDrop P2P & Quick Paste"
      tagline="Transfer file ukuran bebas & sinkronisasi clipboard instan HP ↔ Laptop via WebRTC"
      badge="Peer-to-Peer"
      icon={Radio}
      accentGradient="from-cyan-400 to-blue-600"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Room Pairing Card */}
        <div className="lg:col-span-5 ios-glass rounded-[28px] p-6 space-y-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-cyan-300">
              Kode Perangkat Ini
            </span>
            <span
              className={`px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1.5 ${
                status === 'connected'
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30'
                  : 'ios-well text-amber-200'
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  status === 'connected' ? 'bg-emerald-400' : 'bg-amber-300 animate-pulse'
                }`}
              />
              {status === 'connected'
                ? 'Terhubung P2P!'
                : status === 'connecting'
                ? 'Menyambungkan...'
                : 'Menunggu Lawan'}
            </span>
          </div>

          <div className="ios-well rounded-3xl p-5 flex flex-col items-center text-center space-y-3">
            <div className="text-4xl font-mono font-extrabold tracking-[0.25em] text-white pl-2">
              {myPin}
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() =>
                  copyText(
                    'link',
                    `${window.location.origin}/tools/nimi-drop?room=${myPin}`
                  )
                }
                className="ios-pill-btn rounded-xl px-3 py-1.5 text-xs font-medium text-slate-200 flex items-center gap-1.5 cursor-pointer"
              >
                {copiedId === 'link' ? (
                  <Check className="w-3.5 h-3.5 text-emerald-300" />
                ) : (
                  <Link2 className="w-3.5 h-3.5 text-cyan-300" />
                )}
                <span>{copiedId === 'link' ? 'Link Tersalin!' : 'Salin Link Room'}</span>
              </button>

              <button
                onClick={() => setMyPin(randomPin())}
                className="ios-pill-btn rounded-xl p-1.5 text-slate-300 hover:text-white cursor-pointer"
                title="Ganti Kode Baru"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
            </div>

            {qrDataUrl && (
              <div className="pt-2 flex flex-col items-center">
                <div className="p-2 rounded-2xl bg-white/5 border border-white/15">
                  <img src={qrDataUrl} alt="QR Room" className="w-32 h-32" />
                </div>
                <span className="text-[11px] text-slate-400 mt-2 flex items-center gap-1">
                  <Smartphone className="w-3 h-3" /> Scan dari kamera HP untuk langsung konek
                </span>
              </div>
            )}
          </div>

          {/* Join Another Device */}
          <form onSubmit={connectToPeer} className="space-y-2 pt-1 border-t border-white/10">
            <label className="text-xs font-medium text-slate-300">
              Atau masukkan kode 4 digit dari perangkat lain:
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                maxLength={6}
                value={joinPin}
                onChange={(e) => setJoinPin(e.target.value)}
                placeholder="Contoh: 8K4N"
                className="ios-well rounded-2xl px-4 py-2.5 text-sm font-mono uppercase text-white placeholder:text-slate-500 w-full focus:outline-none focus:border-cyan-400/50"
              />
              <button
                type="submit"
                className="ios-accent-btn rounded-2xl px-5 py-2.5 text-xs font-bold text-white shrink-0 cursor-pointer"
              >
                Hubungkan
              </button>
            </div>
            {errorMsg && <p className="text-xs text-rose-300 pt-1">{errorMsg}</p>}
          </form>
        </div>

        {/* Right: File Drop + Live Quick Paste */}
        <div className="lg:col-span-7 ios-glass rounded-[28px] p-6 flex flex-col justify-between space-y-5">
          <div className="space-y-4">
            <h2 className="text-base font-bold text-white">Kirim File & Teks Cepat</h2>

            {/* File Dropzone */}
            <label
              className={`block rounded-3xl border-2 border-dashed p-6 text-center transition-all ${
                status === 'connected'
                  ? 'border-cyan-400/45 bg-cyan-500/5 hover:bg-cyan-500/10 cursor-pointer'
                  : 'border-white/15 bg-white/[0.02] opacity-60 cursor-not-allowed'
              }`}
            >
              <input
                type="file"
                multiple
                disabled={status !== 'connected'}
                onChange={(e) => sendFiles(e.target.files)}
                className="hidden"
              />
              <FileUp className="w-8 h-8 text-cyan-300 mx-auto mb-2" />
              <div className="text-sm font-semibold text-white">
                {status === 'connected'
                  ? 'Klik atau Drop File Apa Aja Buat Dikirim'
                  : 'Hubungkan 2 Perangkat Dulu untuk Mengirim File'}
              </div>
              <div className="text-xs text-slate-400 mt-1">
                Dikirim langsung antar-browser tanpa mampir storage server
              </div>
            </label>

            {/* Quick Paste Input */}
            <form onSubmit={sendText} className="flex gap-2">
              <input
                type="text"
                disabled={status !== 'connected'}
                value={textDraft}
                onChange={(e) => setTextDraft(e.target.value)}
                placeholder={
                  status === 'connected'
                    ? 'Tempel link, catatan, atau kode buat dikirim ke layar sebelah...'
                    : 'Menunggu koneksi lawan...'
                }
                className="ios-well rounded-2xl px-4 py-3 text-xs sm:text-sm text-white placeholder:text-slate-400 w-full focus:outline-none disabled:opacity-50"
              />
              <button
                type="submit"
                disabled={status !== 'connected' || !textDraft.trim()}
                className="ios-accent-btn rounded-2xl px-4 py-3 text-xs font-bold text-white flex items-center gap-1.5 disabled:opacity-40 cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>Kirim</span>
              </button>
            </form>
          </div>

          {/* Feed History */}
          <div className="space-y-2.5 pt-2 border-t border-white/10">
            <div className="text-xs font-semibold text-slate-400">
              Riwayat Transfer Sesi Ini ({items.length})
            </div>

            {items.length === 0 ? (
              <div className="ios-well rounded-2xl p-6 text-center text-xs text-slate-400">
                Belum ada file atau teks yang dikirim. Buka halaman ini di HP & Laptop lalu masukkan kode 4 digit!
              </div>
            ) : (
              <div className="max-h-64 overflow-y-auto space-y-2 pr-1">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="ios-well rounded-2xl p-3.5 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 text-[11px] text-slate-400 mb-0.5">
                        <span
                          className={
                            item.sender === 'me' ? 'text-cyan-300 font-semibold' : 'text-violet-300 font-semibold'
                          }
                        >
                          {item.sender === 'me' ? 'Dikirim' : 'Diterima'}
                        </span>
                        <span>• {item.time}</span>
                      </div>

                      {item.kind === 'text' ? (
                        <p className="text-xs sm:text-sm text-white break-all font-mono">
                          {item.text}
                        </p>
                      ) : (
                        <div className="text-xs sm:text-sm font-semibold text-white truncate">
                          {item.fileName}{' '}
                          <span className="text-xs font-normal text-slate-400">
                            ({formatBytes(item.fileSize || 0)})
                          </span>
                        </div>
                      )}
                    </div>

                    {item.kind === 'text' && item.text ? (
                      <button
                        onClick={() => copyText(item.id, item.text!)}
                        className="ios-pill-btn rounded-xl px-3 py-1.5 text-xs font-medium text-white flex items-center gap-1 shrink-0 cursor-pointer"
                      >
                        {copiedId === item.id ? (
                          <Check className="w-3.5 h-3.5 text-emerald-300" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                        <span>{copiedId === item.id ? 'Disalin' : 'Copy'}</span>
                      </button>
                    ) : item.blobUrl ? (
                      <a
                        href={item.blobUrl}
                        download={item.fileName}
                        className="ios-accent-btn rounded-xl px-3 py-1.5 text-xs font-bold text-white flex items-center gap-1 shrink-0"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Simpan</span>
                      </a>
                    ) : null}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}
