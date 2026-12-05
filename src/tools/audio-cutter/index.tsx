import { useEffect, useRef, useState } from 'react';
import { Download, Music, Pause, Play, RotateCcw, Scissors, Upload } from 'lucide-react';
import { ToolLayout } from '../../components/tool-shell/ToolLayout';

function formatTime(sec: number) {
  const mins = Math.floor(sec / 60);
  const secs = (sec % 60).toFixed(1).padStart(4, '0');
  return `${String(mins).padStart(2, '0')}:${secs}`;
}

function encodeWavFromBuffer(
  buffer: AudioBuffer,
  startSec: number,
  endSec: number,
  fadeIn: boolean,
  fadeOut: boolean
): Blob {
  const sampleRate = buffer.sampleRate;
  const numChannels = Math.min(buffer.numberOfChannels, 2);
  const startSample = Math.max(0, Math.floor(startSec * sampleRate));
  const endSample = Math.min(buffer.length, Math.floor(endSec * sampleRate));
  const frameCount = Math.max(1, endSample - startSample);
  const fadeSamples = Math.min(Math.floor(1.5 * sampleRate), Math.floor(frameCount / 3));

  const bytesPerSample = 2;
  const blockAlign = numChannels * bytesPerSample;
  const dataSize = frameCount * blockAlign;
  const arrayBuffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(arrayBuffer);

  const writeStr = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * blockAlign, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, dataSize, true);

  const channels: Float32Array[] = [];
  for (let c = 0; c < numChannels; c++) {
    channels.push(buffer.getChannelData(c));
  }

  let offset = 44;
  for (let i = 0; i < frameCount; i++) {
    let gain = 1;
    if (fadeIn && i < fadeSamples) {
      gain *= i / fadeSamples;
    }
    if (fadeOut && i > frameCount - fadeSamples) {
      gain *= (frameCount - i) / fadeSamples;
    }

    for (let c = 0; c < numChannels; c++) {
      const sample = Math.max(-1, Math.min(1, channels[c][startSample + i] * gain));
      view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
      offset += 2;
    }
  }

  return new Blob([arrayBuffer], { type: 'audio/wav' });
}

export default function AudioCutterTool() {
  const [fileName, setFileName] = useState('');
  const [audioBuffer, setAudioBuffer] = useState<AudioBuffer | null>(null);
  const [peaks, setPeaks] = useState<number[]>([]);
  const [startSec, setStartSec] = useState(0);
  const [endSec, setEndSec] = useState(0);
  const [fadeIn, setFadeIn] = useState(true);
  const [fadeOut, setFadeOut] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);
  const [loading, setLoading] = useState(false);

  const ctxRef = useRef<AudioContext | null>(null);
  const sourceRef = useRef<AudioBufferSourceNode | null>(null);

  const stopPlayback = () => {
    if (sourceRef.current) {
      try {
        sourceRef.current.stop();
      } catch {
        // ignore
      }
      sourceRef.current = null;
    }
    setIsPlaying(false);
  };

  useEffect(() => {
    return () => stopPlayback();
  }, []);

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    stopPlayback();
    setLoading(true);
    setFileName(file.name);

    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!ctxRef.current) ctxRef.current = new AudioCtx();

      const arr = await file.arrayBuffer();
      const decoded = await ctxRef.current.decodeAudioData(arr);
      setAudioBuffer(decoded);
      setStartSec(0);
      setEndSec(Number(decoded.duration.toFixed(2)));

      // Compute 96 visual waveform bars
      const raw = decoded.getChannelData(0);
      const bars = 96;
      const blockSize = Math.max(1, Math.floor(raw.length / bars));
      const computed: number[] = [];
      for (let i = 0; i < bars; i++) {
        let sum = 0;
        const start = i * blockSize;
        for (let j = 0; j < blockSize && start + j < raw.length; j += 8) {
          sum += Math.abs(raw[start + j]);
        }
        computed.push(sum / (blockSize / 8));
      }
      const max = Math.max(...computed, 0.01);
      setPeaks(computed.map((v) => Math.max(12, Math.round((v / max) * 100))));
    } catch {
      alert('Format audio tidak didukung atau file rusak.');
    } finally {
      setLoading(false);
    }
  };

  const togglePreview = () => {
    if (!audioBuffer || !ctxRef.current) return;
    if (isPlaying) {
      stopPlayback();
      return;
    }

    const ctx = ctxRef.current;
    if (ctx.state === 'suspended') ctx.resume();

    const src = ctx.createBufferSource();
    src.buffer = audioBuffer;
    const gainNode = ctx.createGain();

    const dur = Math.max(0.2, endSec - startSec);
    const now = ctx.currentTime;
    const fadeDur = Math.min(1.5, dur / 3);

    if (fadeIn) {
      gainNode.gain.setValueAtTime(0.01, now);
      gainNode.gain.linearRampToValueAtTime(1, now + fadeDur);
    } else {
      gainNode.gain.setValueAtTime(1, now);
    }

    if (fadeOut) {
      gainNode.gain.setValueAtTime(1, now + dur - fadeDur);
      gainNode.gain.linearRampToValueAtTime(0.01, now + dur);
    }

    src.connect(gainNode);
    gainNode.connect(ctx.destination);
    src.start(0, startSec, dur);
    src.onended = () => setIsPlaying(false);

    sourceRef.current = src;
    setIsPlaying(true);
  };

  const handleExport = () => {
    if (!audioBuffer) return;
    const wavBlob = encodeWavFromBuffer(audioBuffer, startSec, endSec, fadeIn, fadeOut);
    const url = URL.createObjectURL(wavBlob);
    const base = fileName.replace(/\.[^/.]+$/, '') || 'audio';
    const a = document.createElement('a');
    a.href = url;
    a.download = `${base}-trimmed.wav`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  };

  return (
    <ToolLayout
      title="Audio Cutter & Studio"
      tagline="Potong bagian lagu atau rekaman dengan visualisasi waveform & efek Smooth Fade"
      icon={Scissors}
      accentGradient="from-violet-400 to-purple-600"
    >
      {!audioBuffer ? (
        <label className="ios-glass rounded-[32px] p-12 flex flex-col items-center justify-center text-center border-2 border-dashed border-white/20 hover:border-violet-400/50 transition-all cursor-pointer">
          <input
            type="file"
            accept="audio/*"
            onChange={(e) => handleFile(e.target.files?.[0])}
            className="hidden"
          />
          <div className="w-16 h-16 rounded-3xl bg-gradient-to-br from-violet-500/30 to-cyan-500/30 border border-white/20 flex items-center justify-center text-violet-200 mb-4">
            <Upload className="w-8 h-8" />
          </div>
          <div className="text-lg font-bold text-white">
            {loading ? 'Membaca Waveform Audio...' : 'Pilih atau Drop File Audio (MP3, WAV, M4A, OGG)'}
          </div>
          <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-md">
            Diproses instan pakai Web Audio API langsung di perangkat lu tanpa upload ke server mana pun.
          </p>
        </label>
      ) : (
        <div className="ios-glass rounded-[32px] p-6 sm:p-8 space-y-6">
          {/* File Info Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Music className="w-5 h-5 text-violet-300" />
              <span className="font-bold text-white text-sm sm:text-base">{fileName}</span>
            </div>
            <button
              onClick={() => {
                stopPlayback();
                setAudioBuffer(null);
              }}
              className="ios-pill-btn rounded-xl px-3 py-1.5 text-xs font-medium text-slate-200 flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Ganti Lagu</span>
            </button>
          </div>

          {/* Interactive Waveform Display */}
          <div className="ios-well rounded-3xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between text-xs font-mono text-slate-300 gap-2">
              <span>Mulai: <strong className="text-cyan-300">{formatTime(startSec)}</strong></span>
              <span>Durasi Potong: <strong className="text-white">{(endSec - startSec).toFixed(1)} dtk</strong></span>
              <span>Akhir: <strong className="text-violet-300">{formatTime(endSec)}</strong></span>
            </div>

            <div className="h-32 flex items-center gap-[2px] px-1">
              {peaks.map((h, idx) => {
                const posSec = (idx / peaks.length) * audioBuffer.duration;
                const active = posSec >= startSec && posSec <= endSec;
                return (
                  <div
                    key={idx}
                    onClick={() => {
                      if (Math.abs(posSec - startSec) < Math.abs(posSec - endSec)) {
                        setStartSec(Number(Math.min(posSec, endSec - 0.5).toFixed(1)));
                      } else {
                        setEndSec(Number(Math.max(posSec, startSec + 0.5).toFixed(1)));
                      }
                    }}
                    className={`flex-1 rounded-full transition-all cursor-pointer ${
                      active
                        ? 'bg-gradient-to-t from-cyan-400 to-violet-400 opacity-100'
                        : 'bg-white/15 opacity-45 hover:opacity-70'
                    }`}
                    style={{ height: `${h}%` }}
                  />
                );
              })}
            </div>

            {/* Dual Range Sliders */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <label className="space-y-1.5 text-xs">
                <span className="text-slate-300 font-medium">Geser Titik Mulai ({formatTime(startSec)})</span>
                <input
                  type="range"
                  min={0}
                  max={Math.max(0, endSec - 0.5)}
                  step={0.1}
                  value={startSec}
                  onChange={(e) => setStartSec(Number(e.target.value))}
                  className="w-full accent-cyan-400"
                />
              </label>

              <label className="space-y-1.5 text-xs">
                <span className="text-slate-300 font-medium">Geser Titik Akhir ({formatTime(endSec)})</span>
                <input
                  type="range"
                  min={Math.min(audioBuffer.duration, startSec + 0.5)}
                  max={audioBuffer.duration}
                  step={0.1}
                  value={endSec}
                  onChange={(e) => setEndSec(Number(e.target.value))}
                  className="w-full accent-violet-400"
                />
              </label>
            </div>
          </div>

          {/* Controls & Export */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={togglePreview}
                className="ios-pill-btn rounded-2xl px-4 py-2.5 text-xs sm:text-sm font-semibold text-white flex items-center gap-2 cursor-pointer"
              >
                {isPlaying ? <Pause className="w-4 h-4 text-cyan-300" /> : <Play className="w-4 h-4 text-cyan-300" />}
                <span>{isPlaying ? 'Stop Preview' : 'Play Potongan'}</span>
              </button>

              <button
                onClick={() => setFadeIn((v) => !v)}
                className={`rounded-2xl px-3.5 py-2.5 text-xs font-semibold border transition-all cursor-pointer ${
                  fadeIn
                    ? 'bg-cyan-500/20 border-cyan-400/40 text-cyan-200'
                    : 'ios-well text-slate-400 border-white/10'
                }`}
              >
                Fade In: {fadeIn ? 'ON' : 'OFF'}
              </button>

              <button
                onClick={() => setFadeOut((v) => !v)}
                className={`rounded-2xl px-3.5 py-2.5 text-xs font-semibold border transition-all cursor-pointer ${
                  fadeOut
                    ? 'bg-violet-500/20 border-violet-400/40 text-violet-200'
                    : 'ios-well text-slate-400 border-white/10'
                }`}
              >
                Fade Out: {fadeOut ? 'ON' : 'OFF'}
              </button>
            </div>

            <button
              onClick={handleExport}
              className="ios-accent-btn rounded-2xl px-6 py-3 text-xs sm:text-sm font-bold text-white flex items-center gap-2 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Download Hasil (.WAV)</span>
            </button>
          </div>
        </div>
      )}
    </ToolLayout>
  );
}
