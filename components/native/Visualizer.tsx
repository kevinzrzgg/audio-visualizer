"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { reportPresetApplied } from "@/lib/site-events";

/* The music visualizer: Web Audio API analyser on a local file, drawn to a canvas. */

type Ration = { value: string; w: number; h: number };
export const RATIOS: Ration[] = [
  { value: "16:9", w: 1280, h: 720 },
  { value: "9:16", w: 720, h: 1280 },
  { value: "1:1", w: 960, h: 960 },
];
export const STYLES: [string, string][] = [["bars", "Spectrum bars"], ["wave", "Waveform"], ["ring", "Ring"], ["ribbon", "Ribbon"], ["blocks", "Blocks"], ["particles", "Particles"], ["spiral", "Spiral"], ["mirror", "Mirror"], ["pulse", "Pulse"], ["dots", "Dot grid"], ["tunnel", "Tunnel"], ["static", "Line"]];
export const COLORS: [string, string][] = [["candy", "Candy"], ["neon", "Neon"], ["sunset", "Sunset"], ["ocean", "Ocean"], ["mono", "Mono"], ["fire", "Fire"]];
export const PALETTES: Record<string, string[]> = {
  candy: ["#ff8fc7", "#ffd166", "#7cf0ff", "#c77dff"],
  neon: ["#00ffd0", "#ff2bd6", "#ffe600", "#7b61ff"],
  sunset: ["#ff5e3a", "#ffb03a", "#ff2e88", "#ffd3a5"],
  ocean: ["#2fd4ff", "#3a7bff", "#9bf6ff", "#c0ffef"],
  mono: ["#f4eef6", "#d9cfe0", "#b5a7c2", "#8f819f"],
  fire: ["#ffd27a", "#ff8a3a", "#ff3d3d", "#fff1c9"],
};
const AUDIO_EXT = /\.(mp3|wav|ogg|oga|m4a|aac|flac|opus|webm|weba|aiff?|mid|wma|amr|3ga)$/;
const formatTime = (s: number) => {
  if (!Number.isFinite(s) || s < 0) s = 0;
  const m = Math.floor(s / 60);
  return `${m}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
};

function drawFrame(canvas: HTMLCanvasElement, style: string, palette: string[], freq: Uint8Array | null, wave: Uint8Array | null, time: number, idle: boolean) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const { width: W, height: H } = canvas;
  const pal = palette;
  const pick = (i: number) => pal[i % pal.length];
  if (style === "static") ctx.fillStyle = "#160b1c"; else ctx.fillStyle = "rgba(22,11,28,0.28)";
  ctx.fillRect(0, 0, W, H);
  const n = 64;
  const bars = new Array(n).fill(0);
  let level = 0;
  if (freq && !idle) {
    const usable = Math.floor(freq.length * 0.7);
    for (let i = 0; i < n; i++) {
      const a = Math.floor((i / n) * usable);
      const b = Math.max(a + 1, Math.floor(((i + 1) / n) * usable));
      let sum = 0;
      for (let k = a; k < b; k++) sum += freq[k] ?? 0;
      bars[i] = sum / (b - a) / 255;
      level += bars[i];
    }
    level /= n;
  } else {
    // idle: a gentle flat line so the window is never blank
    for (let i = 0; i < n; i++) bars[i] = 0.04 + 0.03 * Math.sin(i / 3 + time);
    level = 0.05;
  }
  const bass = (bars[0] + bars[1] + bars[2] + bars[3]) / 4;
  const cx = W / 2;
  const cy = H / 2;
  const m = Math.min(W, H);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  switch (style) {
    case "bars": {
      const gap = W / n;
      const bw = gap * 0.62;
      for (let i = 0; i < n; i++) {
        const h = Math.max(4, bars[i] * H * 0.82);
        const g = ctx.createLinearGradient(0, cy - h / 2, 0, cy + h / 2);
        g.addColorStop(0, pick(i % 2)); g.addColorStop(1, pick(2 + (i % 2)));
        ctx.fillStyle = g;
        const x = i * gap + (gap - bw) / 2;
        const r = bw / 2;
        ctx.beginPath(); ctx.roundRect(x, cy - h / 2, bw, h, r); ctx.fill();
      }
      break;
    }
    case "wave":
    case "static": {
      const data = wave && !idle ? wave : null;
      ctx.strokeStyle = style === "static" ? pal[0] : pal[0];
      ctx.lineWidth = Math.max(3, m * 0.006);
      ctx.shadowColor = pal[1]; ctx.shadowBlur = style === "static" ? 0 : 24 * (0.3 + level);
      ctx.beginPath();
      const len = data ? data.length : 256;
      for (let i = 0; i < len; i++) {
        const v = data ? (data[i] - 128) / 128 : Math.sin(i / 12 + time) * 0.05;
        const x = (i / (len - 1)) * W;
        const y = cy + v * H * 0.42;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.shadowBlur = 0;
      break;
    }
    case "ring": {
      const R = m * (0.22 + bass * 0.12);
      ctx.lineWidth = m * 0.012;
      ctx.strokeStyle = pal[1]; ctx.beginPath(); ctx.arc(cx, cy, R + m * 0.06, 0, Math.PI * 2); ctx.stroke();
      ctx.lineWidth = m * 0.02; ctx.strokeStyle = pal[0]; ctx.shadowColor = pal[0]; ctx.shadowBlur = 30;
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke(); ctx.shadowBlur = 0;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 - Math.PI / 2;
        const len = m * 0.03 + bars[i] * m * 0.25;
        ctx.strokeStyle = pick(i); ctx.lineWidth = (m / n) * 1.1;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * (R + m * 0.075), cy + Math.sin(a) * (R + m * 0.075));
        ctx.lineTo(cx + Math.cos(a) * (R + m * 0.075 + len), cy + Math.sin(a) * (R + m * 0.075 + len));
        ctx.stroke();
      }
      break;
    }
    case "ribbon": {
      for (let b = 0; b < 3; b++) {
        ctx.strokeStyle = pal[b]; ctx.lineWidth = m * (0.012 - b * 0.003);
        ctx.shadowColor = pal[b]; ctx.shadowBlur = 18;
        ctx.beginPath();
        for (let i = 0; i < n; i++) {
          const x = (i / (n - 1)) * W;
          const y = cy + (bars[(i + b * 9) % n] - 0.5) * H * 0.6 * (1 - b * 0.15) + Math.sin(i / 6 + time * 2 + b) * H * 0.06;
          if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      ctx.shadowBlur = 0;
      break;
    }
    case "blocks": {
      const cols = 12, rows = 6;
      const bw = W / cols, bh = H / rows;
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        const idx = ((c / cols) * n) | 0;
        const on = bars[idx] * (rows - r) / rows > 0.08 + r * 0.08;
        ctx.fillStyle = on ? pick(c + r) : "rgba(255,255,255,0.06)";
        const pad = bw * 0.12;
        ctx.beginPath(); ctx.roundRect(c * bw + pad, H - (r + 1) * bh + pad, bw - pad * 2, bh - pad * 2, bw * 0.14); ctx.fill();
      }
      break;
    }
    case "particles": {
      const count = 140;
      for (let i = 0; i < count; i++) {
        const seed = i * 12.9898;
        const speed = 0.3 + ((i * 37) % 100) / 100;
        const y = H - ((time * speed * H * 0.25 + i * 97) % H);
        const jitter = Math.sin(seed + time * 3) * W * 0.08 * (0.3 + level);
        const x = cx + Math.sin(seed * 0.7) * W * 0.45 + jitter;
        const r = 2 + bars[i % n] * m * 0.03;
        ctx.fillStyle = pick(i); ctx.globalAlpha = 0.35 + bars[(i * 3) % n] * 0.65;
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
      break;
    }
    case "spiral": {
      const turns = 5;
      ctx.lineWidth = m * 0.006;
      for (let i = 0; i < n * 2; i++) {
        const t = i / (n * 2);
        const a = t * Math.PI * 2 * turns + time * 0.6;
        const R = m * 0.06 + t * m * 0.4 + bars[i % n] * m * 0.08;
        ctx.strokeStyle = pick(i % 4); ctx.globalAlpha = 0.25 + t * 0.75;
        ctx.beginPath(); ctx.arc(cx, cy, R, a, a + 0.16); ctx.stroke();
      }
      ctx.globalAlpha = 1;
      break;
    }
    case "mirror": {
      const half = n / 2;
      const gap = W / half;
      const bw = gap * 0.5;
      for (let i = 0; i < half; i++) {
        const v = bars[half - 1 - i];
        const h = Math.max(4, v * H * 0.42);
        ctx.fillStyle = pick(i % 4);
        const x = i * gap + (gap - bw) / 2;
        ctx.beginPath(); ctx.roundRect(x, cy - h - m * 0.01, bw, h, bw / 2); ctx.fill();
        ctx.fillStyle = pick(3 - (i % 4));
        ctx.beginPath(); ctx.roundRect(x, cy + m * 0.01, bw, h, bw / 2); ctx.fill();
      }
      break;
    }
    case "pulse": {
      for (let k = 0; k < 5; k++) {
        const phase = (time * 0.5 + k / 5) % 1;
        ctx.strokeStyle = pal[k % 4]; ctx.globalAlpha = (1 - phase) * 0.9; ctx.lineWidth = m * 0.01;
        ctx.beginPath(); ctx.arc(cx, cy, m * (0.05 + phase * 0.42) * (1 + bass * 0.3), 0, Math.PI * 2); ctx.stroke();
      }
      ctx.globalAlpha = 1;
      ctx.fillStyle = "#fff"; ctx.shadowColor = pal[0]; ctx.shadowBlur = 40 * (0.4 + bass);
      ctx.beginPath(); ctx.arc(cx, cy, m * (0.07 + bass * 0.08), 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0;
      break;
    }
    case "dots": {
      const cols = 24, rows = Math.max(8, Math.round(cols * H / W));
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        const d = Math.hypot((c - cols / 2) / cols, (r - rows / 2) / cols);
        const v = bars[Math.min(n - 1, Math.floor(d * n * 2))] ;
        const rr = (W / cols) * 0.12 + v * (W / cols) * 0.38;
        ctx.fillStyle = pick(c + r);
        ctx.beginPath(); ctx.arc((c + 0.5) * (W / cols), (r + 0.5) * (H / rows), rr, 0, Math.PI * 2); ctx.fill();
      }
      break;
    }
    case "tunnel":
    default: {
      const count = 18;
      for (let k = 0; k < count; k++) {
        const phase = (time * 0.45 + k / count) % 1;
        const s = 0.04 + phase * 1.4;
        const v = bars[(count - 1 - k) % n];
        ctx.strokeStyle = pick(k); ctx.globalAlpha = (1 - phase) * (0.35 + v);
        ctx.lineWidth = m * (0.004 + v * 0.012);
        const rw = W * 0.5 * s * (1 + bass * 0.15), rh = H * 0.5 * s * (1 + bass * 0.15);
        ctx.beginPath(); ctx.roundRect(cx - rw, cy - rh, rw * 2, rh * 2, m * 0.08 * s + 4); ctx.stroke();
      }
      ctx.globalAlpha = 1;
      break;
    }
  }
}

export default function Visualizer() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const ctxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const urlRef = useRef<string | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const styleRef = useRef({ style: "bars", colors: "candy" });
  const [style, setStyle] = useState("bars");
  const [colors, setColors] = useState("candy");
  const [ratio, setRatio] = useState(RATIOS[0]);
  const [state, setState] = useState<"" | "playing" | "error">("");
  const [error, setError] = useState("");
  const [name, setName] = useState("");
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [fileLabel, setFileLabel] = useState("");
  styleRef.current = { style, colors };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let raf = 0;
    let t0 = performance.now();
    let freq: Uint8Array | null = null;
    let wave: Uint8Array | null = null;
    const loop = () => {
      const an = analyserRef.current;
      if (an && state === "playing") {
        if (!freq) { freq = new Uint8Array(an.frequencyBinCount); wave = new Uint8Array(an.fftSize); }
        an.getByteFrequencyData(freq as Uint8Array<ArrayBuffer>);
        an.getByteTimeDomainData(wave as Uint8Array<ArrayBuffer>);
      } else { freq = null; wave = null; }
      drawFrame(canvas, styleRef.current.style, PALETTES[styleRef.current.colors] ?? PALETTES.candy, freq, wave, (performance.now() - t0) / 1000, state !== "playing");
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [state]);

  const ensureGraph = () => {
    const audio = audioRef.current;
    if (!audio) return null;
    if (!ctxRef.current) {
      const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new Ctor();
      const src = ctx.createMediaElementSource(audio);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 2048;
      analyser.smoothingTimeConstant = 0.8;
      src.connect(analyser);
      analyser.connect(ctx.destination);
      ctxRef.current = ctx;
      analyserRef.current = analyser;
    }
    if (ctxRef.current.state === "suspended") void ctxRef.current.resume();
    return analyserRef.current;
  };

  const fail = (message: string) => { setError(message); setState("error"); setName(""); setFileLabel(""); };

  const loadFile = useCallback((file: File | undefined | null) => {
    const audio = audioRef.current;
    if (!audio || !file) return;
    const looksAudio = (file.type && (file.type.startsWith("audio/") || file.type === "video/webm" || file.type === "application/ogg")) || AUDIO_EXT.test(file.name);
    if (!looksAudio) {
      audio.pause();
      fail(`“${file.name}” is not an audio file. Choose an MP3, WAV, M4A, OGG or FLAC track from your device.`);
      return;
    }
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    const url = URL.createObjectURL(file);
    urlRef.current = url;
    setError(""); setState(""); setTime(0); setDuration(0);
    setName(file.name.replace(/\.[^.]*$/, ""));
    setFileLabel(file.name);
    audio.src = url;
    ensureGraph();
    // Drop-and-play: the song starts with its first note.
    const p = audio.play();
    setState("playing");
    if (p && typeof p.catch === "function") p.catch(() => { /* waits for the play button: the browser needs a gesture */ });
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    // A resume counts as playing only once the browser is really rendering sound ("playing"),
    // never on the bare request ("play").
    const onPlay = () => { if (!audio.paused && !audio.ended && audio.duration > 0) setState("playing"); };
    const onStop = () => setState((s) => (s === "error" || !(audio.duration > 0) ? s : ""));
    const onMeta = () => { if (Number.isFinite(audio.duration)) setDuration(audio.duration); };
    const onTime = () => setTime(audio.currentTime || 0);
    const onEnd = () => { setTime(0); };
    const onErr = () => fail(`This file could not be played as audio. Choose an audio file such as an MP3, WAV or M4A.`);
    audio.addEventListener("playing", onPlay);
    audio.addEventListener("pause", onStop); audio.addEventListener("ended", onStop);
    audio.addEventListener("loadedmetadata", onMeta); audio.addEventListener("durationchange", onMeta);
    audio.addEventListener("timeupdate", onTime); audio.addEventListener("ended", onEnd);
    audio.addEventListener("error", onErr);
    return () => {
      audio.removeEventListener("playing", onPlay);
      audio.removeEventListener("pause", onStop); audio.removeEventListener("ended", onStop);
      audio.removeEventListener("loadedmetadata", onMeta); audio.removeEventListener("durationchange", onMeta);
      audio.removeEventListener("timeupdate", onTime); audio.removeEventListener("ended", onEnd);
      audio.removeEventListener("error", onErr);
    };
  }, []);

  useEffect(() => () => { audioRef.current?.pause(); if (urlRef.current) URL.revokeObjectURL(urlRef.current); }, []);

  const toggle = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (state === "error" || !name) { setError(""); setState(""); fileRef.current?.click(); return; }
    if (playing) { audio.pause(); setState(""); }
    else { ensureGraph(); if (audio.ended) audio.currentTime = 0; void audio.play().catch(() => {}); }
  };

  const onInput = (e: React.ChangeEvent<HTMLInputElement>) => loadFile(e.target.files?.[0]);
  const onDrop = (e: React.DragEvent) => { e.preventDefault(); loadFile(e.dataTransfer.files?.[0]); };
  const playing = state === "playing";

  return (
    <div className="viz" data-tool="visualizer" data-capability="visualizer" data-operation="visualize" data-state={state}>
      <div className="viz-card" data-tool-output data-state={state} data-style={style} data-colors={colors} data-ratio={ratio.value}>
        <div className="viz-main">
          <div className={`viz-window${state === "error" ? " is-error" : ""}`} data-drop onDragOver={(e) => e.preventDefault()} onDrop={onDrop}>
            <canvas
              ref={canvasRef}
              data-canvas
              role="img"
              aria-label={`${STYLES.find(([v]) => v === style)?.[1] ?? style} visualization of the playing song`}
              width={ratio.w}
              height={ratio.h}
              data-style={style}
              data-colors={colors}
              data-ratio={ratio.value}
              style={{ aspectRatio: `${ratio.w} / ${ratio.h}` }}
            />
            {state === "error" ? (
              <div className="viz-message" role="alert" data-state-message>{error}</div>
            ) : !name ? (
              <div className="viz-message" data-state-message>Drop an audio file here, or choose one below.</div>
            ) : null}
          </div>
          <div className="viz-meta">
            <span className="viz-name" data-song>{name || "No song loaded"}</span>
            <span className="viz-time" data-time>{formatTime(time)} / {formatTime(duration)}</span>
          </div>
        </div>
        <div className="viz-controls">
          <div className="viz-row">
            <label className="viz-file" data-file>
              <span>{fileLabel ? "Replace song" : "Choose an audio file"}</span>
              <input ref={fileRef} type="file" name="song" data-tool-input="song" accept="audio/*,.mp3,.wav,.m4a,.ogg,.flac" onChange={onInput} aria-label="Choose an audio file" />
            </label>
            <button type="button" className="viz-play" data-play onClick={toggle} aria-label={playing ? "Pause" : "Play"}>
              <svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18" fill="currentColor">{playing ? <><rect x="3" y="2" width="4" height="14" rx="1" /><rect x="11" y="2" width="4" height="14" rx="1" /></> : <path d="M4 2.5v13a.8.8 0 0 0 1.2.7l11-6.5a.8.8 0 0 0 0-1.4l-11-6.5A.8.8 0 0 0 4 2.5z" />}</svg>
              <span>{playing ? "Pause" : "Play"}</span>
            </button>
          </div>
          <div className="viz-row viz-selects">
            <label>Style
              <select name="style" value={style} onChange={(e) => { setStyle(e.target.value); reportPresetApplied({ preset: e.target.value, kind: "style" }); }}>
                {STYLES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </label>
            <label>Colors
              <select name="colors" value={colors} onChange={(e) => { setColors(e.target.value); reportPresetApplied({ preset: e.target.value, kind: "colors" }); }}>
                {COLORS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </label>
            <label>Frame shape
              <select name="aspect" value={ratio.value} onChange={(e) => setRatio(RATIOS.find((r) => r.value === e.target.value) ?? RATIOS[0])}>
                {RATIOS.map((r) => <option key={r.value} value={r.value}>{r.value === "16:9" ? "16:9 YouTube" : r.value === "9:16" ? "9:16 TikTok, Reels" : "1:1 Square"}</option>)}
              </select>
            </label>
          </div>
          <p className="viz-hint">Plays from your device. Nothing is uploaded.</p>
        </div>
      </div>
      {/* The audio element the Web Audio API listens to. */}
      <audio ref={audioRef} preload="auto" className="sr-only" />
      <style>{vizCss}</style>
    </div>
  );
}

const vizCss = `
.viz-card{background:#ffe4ee;border-radius:18px;padding:18px;display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:18px;box-shadow:0 18px 50px rgba(122,18,85,.25)}
.viz-window{position:relative;background:#160b1c;border-radius:14px;overflow:hidden;display:flex;align-items:center;justify-content:center;transition:height .4s cubic-bezier(.3,0,.2,1)}
.viz-window[data-drop]{outline:2px dashed rgba(255,228,238,.35);outline-offset:-12px}
.viz-window:has(input:focus) , .viz-window.is-error{outline-color:#ff8fc7}
.viz-window canvas{display:block;max-width:100%;max-height:420px;width:auto;height:auto;transition:opacity .4s ease}
.viz-message{position:absolute;inset:auto 16px 14px;color:#ffe4ee;font-size:.95rem;text-align:center;pointer-events:none;text-shadow:0 1px 6px #160b1c}
.viz-meta{display:flex;justify-content:space-between;gap:1rem;margin-top:.7rem;font-variant-numeric:tabular-nums;font-weight:700}
.viz-time{color:#7a1255;white-space:nowrap}
.viz-controls{display:flex;flex-direction:column;gap:.9rem;justify-content:center}
.viz-row{display:flex;gap:.6rem;align-items:stretch}
.viz-selects{flex-direction:column;align-items:stretch}
.viz-selects label{display:grid;gap:.25rem;font-weight:700;font-size:.95rem}
.viz select,.viz-file{font:inherit;min-height:44px;border-radius:10px;border:1px solid rgba(43,20,54,.25);background:#fff8fa;color:#2b1436;padding:0 .8rem}
.viz select{width:100%}
.viz-file{display:grid;gap:.25rem;flex:1;min-width:0;font-weight:700;font-size:.95rem;padding:0;border:0;background:none}
.viz-file input{font:inherit;font-weight:600;min-height:44px;min-width:0;width:100%;border-radius:10px;border:1px solid rgba(43,20,54,.25);background:#fff8fa;color:#2b1436;padding:.5rem .8rem;cursor:pointer}
.viz-file input::file-selector-button{font:inherit;font-weight:700;border:0;border-radius:7px;background:#7a1255;color:#fff;padding:.35rem .8rem;margin-right:.7rem;cursor:pointer}
.viz-file:focus-within{outline:3px solid #160b1c;outline-offset:1px}
.viz-play{display:inline-flex;align-items:center;gap:.45rem;min-height:48px;padding:0 1.2rem;border:0;border-radius:10px;background:#7a1255;color:#fff;font:inherit;font-weight:700;cursor:pointer;transition:background .22s ease}
.viz-play:hover{background:#5e0d41}
.viz-play:focus-visible,.viz select:focus-visible{outline:3px solid #160b1c;outline-offset:2px}
.viz-hint{margin:0;font-size:.9rem;color:#5a127a}
@media (max-width:900px){.viz-card{grid-template-columns:1fr}.viz-controls{order:-1}}
@media (max-width:640px){.viz-card{padding:12px}.viz-window canvas{max-height:190px}.viz-selects{display:grid;grid-template-columns:1fr 1fr}.viz-selects label:last-child{grid-column:1/-1}}
`;
