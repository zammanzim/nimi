import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Download, ExternalLink, MessageCircle, QrCode, Wifi } from 'lucide-react';
import { ToolLayout } from '../../components/tool-shell/ToolLayout';

export default function QrWaStudioTool() {
  const [tab, setTab] = useState<'qr' | 'wifi' | 'wa'>('qr');

  // QR state
  const [qrText, setQrText] = useState('https://nimi.my.id');
  const [fgColor, setFgColor] = useState('#0f172a');
  const [bgColor, setBgColor] = useState('#ffffff');
  const [qrUrl, setQrUrl] = useState('');

  // Wi-Fi QR state
  const [ssid, setSsid] = useState('');
  const [wifiPass, setWifiPass] = useState('');
  const [wifiEnc, setWifiEnc] = useState<'WPA' | 'WEP' | 'nopass'>('WPA');

  // WA Direct state
  const [waPhone, setWaPhone] = useState('');
  const [waMsg, setWaMsg] = useState('');

  useEffect(() => {
    const payload =
      tab === 'wifi'
        ? `WIFI:T:${wifiEnc};S:${ssid || 'WiFi-Rumah'};P:${wifiPass};;`
        : qrText || 'https://nimi.my.id';

    QRCode.toDataURL(payload, {
      width: 512,
      margin: 2,
      color: { dark: fgColor, light: bgColor },
    })
      .then(setQrUrl)
      .catch(() => {});
  }, [tab, qrText, ssid, wifiPass, wifiEnc, fgColor, bgColor]);

  const normalizePhone = (raw: string) => {
    let digits = raw.replace(/[^0-9]/g, '');
    if (digits.startsWith('0')) {
      digits = `62${digits.slice(1)}`;
    }
    return digits;
  };

  const openWhatsApp = (e: React.FormEvent) => {
    e.preventDefault();
    const num = normalizePhone(waPhone);
    if (!num) return;
    const url = waMsg.trim()
      ? `https://wa.me/${num}?text=${encodeURIComponent(waMsg.trim())}`
      : `https://wa.me/${num}`;
    window.open(url, '_blank');
  };

  return (
    <ToolLayout
      title="QR Studio & WhatsApp Direct"
      tagline="Generator QR Code resolusi tinggi, QR Wi-Fi otomatis, & chat WA tanpa simpan nomor"
      icon={QrCode}
      accentGradient="from-cyan-500 to-indigo-600"
    >
      <div className="space-y-6">
        <div className="ios-glass rounded-2xl p-1.5 grid grid-cols-3 gap-1.5 max-w-lg">
          <button
            onClick={() => setTab('qr')}
            className={`py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
              tab === 'qr' ? 'ios-accent-btn text-white' : 'text-slate-300'
            }`}
          >
            <QrCode className="w-3.5 h-3.5" />
            <span>QR Link/Teks</span>
          </button>
          <button
            onClick={() => setTab('wifi')}
            className={`py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
              tab === 'wifi' ? 'ios-accent-btn text-white' : 'text-slate-300'
            }`}
          >
            <Wifi className="w-3.5 h-3.5" />
            <span>QR Wi-Fi</span>
          </button>
          <button
            onClick={() => setTab('wa')}
            className={`py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
              tab === 'wa' ? 'ios-accent-btn text-white' : 'text-slate-300'
            }`}
          >
            <MessageCircle className="w-3.5 h-3.5" />
            <span>WA Direct</span>
          </button>
        </div>

        {tab === 'wa' ? (
          <form
            onSubmit={openWhatsApp}
            className="ios-glass rounded-[28px] p-6 sm:p-8 max-w-xl space-y-4"
          >
            <div>
              <h2 className="text-lg font-bold text-white">Chat WhatsApp Tanpa Simpan Kontak</h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Otomatis mengubah awalan <code className="text-cyan-300">08xx</code> jadi kode negara{' '}
                <code className="text-cyan-300">628xx</code>.
              </p>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300">Nomor Tujuan</label>
              <input
                type="tel"
                required
                value={waPhone}
                onChange={(e) => setWaPhone(e.target.value)}
                placeholder="Contoh: 0812-3456-7890"
                className="w-full ios-well rounded-2xl px-4 py-3 text-sm font-mono text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400/50"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300">
                Pesan Pembuka (Opsional)
              </label>
              <textarea
                rows={3}
                value={waMsg}
                onChange={(e) => setWaMsg(e.target.value)}
                placeholder="Halo kak, mau tanya..."
                className="w-full ios-well rounded-2xl px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:outline-none resize-none"
              />
            </div>

            <button
              type="submit"
              className="w-full ios-accent-btn rounded-2xl py-3.5 text-sm font-bold text-white flex items-center justify-center gap-2 cursor-pointer"
            >
              <ExternalLink className="w-4 h-4" />
              <span>Buka Ruang Chat WhatsApp</span>
            </button>
          </form>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 ios-glass rounded-[28px] p-6 space-y-5">
              {tab === 'qr' ? (
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300">URL atau Teks</label>
                  <input
                    type="text"
                    value={qrText}
                    onChange={(e) => setQrText(e.target.value)}
                    placeholder="https://nimi.my.id"
                    className="w-full ios-well rounded-2xl px-4 py-3 text-sm text-white focus:outline-none"
                  />
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-300">Nama Wi-Fi (SSID)</label>
                    <input
                      type="text"
                      value={ssid}
                      onChange={(e) => setSsid(e.target.value)}
                      placeholder="Contoh: Nizam_5G"
                      className="w-full ios-well rounded-2xl px-4 py-3 text-sm text-white focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-300">Password Wi-Fi</label>
                    <input
                      type="text"
                      value={wifiPass}
                      onChange={(e) => setWifiPass(e.target.value)}
                      placeholder="Password..."
                      className="w-full ios-well rounded-2xl px-4 py-3 text-sm text-white focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1.5 sm:col-span-2">
                    <label className="text-xs font-semibold text-slate-300">Tipe Keamanan</label>
                    <select
                      value={wifiEnc}
                      onChange={(e) => setWifiEnc(e.target.value as 'WPA' | 'WEP' | 'nopass')}
                      className="w-full ios-well rounded-2xl px-4 py-3 text-xs font-semibold text-white bg-slate-900/70 focus:outline-none"
                    >
                      <option value="WPA">WPA / WPA2 / WPA3 (Standar)</option>
                      <option value="WEP">WEP</option>
                      <option value="nopass">Tanpa Password</option>
                    </select>
                  </div>
                </div>
              )}

              {/* Color Pickers */}
              <div className="grid grid-cols-2 gap-4 pt-2">
                <label className="ios-well rounded-2xl p-3 flex items-center justify-between cursor-pointer">
                  <span className="text-xs font-medium text-slate-300">Warna Titik QR</span>
                  <input
                    type="color"
                    value={fgColor}
                    onChange={(e) => setFgColor(e.target.value)}
                    className="w-8 h-8 rounded cursor-pointer bg-transparent"
                  />
                </label>
                <label className="ios-well rounded-2xl p-3 flex items-center justify-between cursor-pointer">
                  <span className="text-xs font-medium text-slate-300">Warna Latar</span>
                  <input
                    type="color"
                    value={bgColor}
                    onChange={(e) => setBgColor(e.target.value)}
                    className="w-8 h-8 rounded cursor-pointer bg-transparent"
                  />
                </label>
              </div>
            </div>

            <div className="lg:col-span-5 ios-glass rounded-[28px] p-6 flex flex-col items-center justify-center space-y-4">
              {qrUrl && (
                <img
                  src={qrUrl}
                  alt="Generated QR"
                  className="w-52 h-52 rounded-3xl shadow-2xl border border-white/20"
                />
              )}
              <a
                href={qrUrl}
                download="nimi-qrcode.png"
                className="ios-accent-btn rounded-2xl px-6 py-3 text-xs sm:text-sm font-bold text-white flex items-center gap-2"
              >
                <Download className="w-4 h-4" />
                <span>Download PNG Resolusi Tinggi</span>
              </a>
            </div>
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
