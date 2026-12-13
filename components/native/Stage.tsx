"use client";

/** The workbench: the visualizer spec (canvas, styles, playback) and the
 * mp4-export spec (format, resolution, recording) in the one card the approved
 * comp draws. The song is the shared field; export acts on the same canvas and
 * audio graph, so picking a song lights up both. */

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { drawIdle, drawOutro, drawStyle, PALETTE_COLORS, type PaletteName, type StyleName } from "./draw";
import { uiStringsFor } from "@/lib/ui-strings";

const STYLES: Array<{ value: StyleName; label: string }> = [
  { value: "bars", label: "Spectrum bars" },
  { value: "wave", label: "Waveform" },
  { value: "ring", label: "Ring" },
  { value: "ribbon", label: "Ribbon" },
];
const COLORS: Array<{ value: PaletteName; label: string }> = [
  { value: "gold", label: "Gold meter" },
  { value: "neon", label: "Neon" },
  { value: "sunset", label: "Sunset" },
  { value: "mono", label: "Mono" },
];
const ASPECTS: Array<{ value: "16:9" | "9:16" | "1:1"; label: string }> = [
  { value: "16:9", label: "16:9" },
  { value: "9:16", label: "9:16" },
  { value: "1:1", label: "1:1" },
];

const FREE_CAPS = { exports: 3, minutes: 3 };

function dimsOf(aspect: string, res: string): { w: number; h: number } {
  const k = res === "4k" ? 2 : 1;
  if (aspect === "9:16") return { w: 1080 * (k === 1 ? 1 : 2) === 1080 ? 1080 : 2160, h: k === 1 ? 1920 : 3840 };
  if (aspect === "1:1") return { w: k === 1 ? 1080 : 2160, h: k === 1 ? 1080 : 2160 };
  return { w: k === 1 ? 1920 : 3840, h: k === 1 ? 1080 : 2160 };
}

function fmtTime(s: number): string {
  if (!isFinite(s) || s < 0) s = 0;
  const m = Math.floor(s / 60);
  const r = Math.floor(s % 60);
  return `${m}:${String(r).padStart(2, "0")}`;
}

function monthKey(): string {
  const d = new Date();
  return `av-exports-${d.getFullYear()}-${d.getMonth() + 1}`;
}

export function Stage({ aspect = "16:9", language = "en" }: { aspect?: "16:9" | "9:16" | "1:1"; language?: string }) {
  const t = useMemo(() => uiStringsFor(language), [language]);
  const [style, setStyle] = useState<StyleName>("bars");
  const [colors, setColors] = useState<PaletteName>("gold");
  const [frame, setFrame] = useState<"16:9" | "9:16" | "1:1">(aspect);
  const [format, setFormat] = useState<"mp4" | "webm">("mp4");
  const [res, setRes] = useState<"1080p" | "4k">("1080p");
  const [file, setFile] = useState<File | null>(null);
  const [fileName, setFileName] = useState("");
  const [duration, setDuration] = useState(0);
  const [current, setCurrent] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // export state machine: idle | working | done
  const [expState, setExpState] = useState<"" | "working" | "result" | "error">("");
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState<{ url: string; bytes: number; ext: string; name: string; size: string } | null>(null);
  const [limit, setLimit] = useState<null | "4k" | "length" | "quota">(null);
  const [waitNote, setWaitNote] = useState(false);
  const [expError, setExpError] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const ctxAudioRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const destRef = useRef<MediaStreamAudioDestinationNode | null>(null);
  const graphRef = useRef<MediaElementAudioSourceNode | null>(null);
  const rafRef = useRef(0);
  const recRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const expStreamRef = useRef<MediaStream | null>(null);
  const outroRef = useRef(false);
  const stateRef = useRef({ style, colors, res, frame, duration, current });
  stateRef.current = { style, colors, res, frame, duration, current };

  const dims = dimsOf(frame, res);
  const pal = PALETTE_COLORS[colors];

  // one rAF loop draws the canvas and, while recording, reports progress
  const paint = useCallback(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    const { w, h } = { w: cv.width, h: cv.height };
    const s = stateRef.current;
    if (outroRef.current) {
      drawOutro(ctx, w, h, PALETTE_COLORS[s.colors]);
    } else if (analyserRef.current && !audioRef.current?.paused) {
      const freq = new Uint8Array(analyserRef.current.frequencyBinCount);
      const wave = new Uint8Array(analyserRef.current.fftSize);
      analyserRef.current.getByteFrequencyData(freq);
      analyserRef.current.getByteTimeDomainData(wave);
      ctx.fillStyle = pal.bg;
      ctx.fillRect(0, 0, w, h);
      drawStyle(ctx, w, h, s.style, PALETTE_COLORS[s.colors], freq, wave);
    } else {
      drawIdle(ctx, w, h, PALETTE_COLORS[s.colors], s.style);
    }
    if (recRef.current && recRef.current.state === "recording") {
      const total = s.duration + (outroRef.current || !entitledRef.current ? 3 : 0) || 1;
      const done = s.current + (outroRef.current ? 3 : 0);
      setProgress(Math.min(99, Math.round((done / total) * 100)));
    }
    rafRef.current = requestAnimationFrame(paint);
  }, [pal.bg]);

  useEffect(() => {
    rafRef.current = requestAnimationFrame(paint);
    return () => cancelAnimationFrame(rafRef.current);
  }, [paint]);

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    cv.width = dims.w;
    cv.height = dims.h;
  }, [dims.w, dims.h]);

  const ensureGraph = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (!ctxAudioRef.current) {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new Ctx();
      const source = ctx.createMediaElementSource(audio);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 2048;
      const dest = ctx.createMediaStreamDestination();
      source.connect(analyser);
      analyser.connect(ctx.destination);
      analyser.connect(dest);
      graphRef.current = source;
      analyserRef.current = analyser;
      destRef.current = dest;
      ctxAudioRef.current = ctx;
    }
    void ctxAudioRef.current.resume();
  }, []);

  const onPick = useCallback(
    (f: File | null | undefined) => {
      if (!f) return;
      setError(null);
      setResult(null);
      setLimit(null);
      setExpState("");
      setExpError(null);
      const audio = audioRef.current;
      if (!audio) return;
      ensureGraph();
      if (audio.src) URL.revokeObjectURL(audio.src);
      audio.src = URL.createObjectURL(f);
      audio.load();
      setFile(f);
      setFileName(f.name);
      const onMeta = () => {
        setDuration(audio.duration || 0);
        void audio.play().catch(() => setPlaying(false));
      };
      audio.addEventListener("loadedmetadata", onMeta, { once: true });
      audio.play().catch(() => undefined);
    },
    [ensureGraph],
  );

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    const onTime = () => setCurrent(audio.currentTime);
    const onEnd = () => {
      if (recRef.current && recRef.current.state === "recording" && outroRef.current) {
        window.setTimeout(() => recRef.current?.stop(), 3000);
      }
    };
    const onErr = () => setError(t.decodeError);
    audio.addEventListener("play", onPlay);
    audio.addEventListener("pause", onPause);
    audio.addEventListener("timeupdate", onTime);
    audio.addEventListener("ended", onEnd);
    audio.addEventListener("error", onErr);
    return () => {
      audio.removeEventListener("play", onPlay);
      audio.removeEventListener("pause", onPause);
      audio.removeEventListener("timeupdate", onTime);
      audio.removeEventListener("ended", onEnd);
      audio.removeEventListener("error", onErr);
    };
  }, [t.decodeError]);

  const togglePlay = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || !file) return;
    ensureGraph();
    if (audio.paused) void audio.play();
    else audio.pause();
  }, [file, ensureGraph]);

  // Free-first launch (owner-accounts.md:25-28): no paid tier is active, so
  // the tool always runs the free caps (3-minute length, 1080p, 3 exports a
  // month, the 3-second outro card). No fetch into /api/pay on any page load.
  const entitledRef = useRef(false);

  const pickMime = (fmt: "mp4" | "webm"): string | null => {
    if (typeof MediaRecorder === "undefined") return null;
    const list =
      fmt === "mp4"
        ? ['video/mp4;codecs="avc1.42E01E,mp4a.40.2"', "video/mp4", 'video/webm;codecs="vp9,opus"', "video/webm"]
        : ['video/webm;codecs="vp9,opus"', "video/webm;codecs=vp8,opus", "video/webm"];
    return list.find((m) => MediaRecorder.isTypeSupported(m)) ?? null;
  };

  const estimatedMb = useMemo(() => {
    const mbps = (res === "4k" ? 35 : 12) + 0.128;
    const seconds = duration > 0 ? duration : 180;
    return Math.round((mbps * seconds) / 8);
  }, [res, duration]);

  const startExport = useCallback(() => {
    if (!file) return;
    const audio = audioRef.current;
    if (!audio) return;
    setLimit(null);
    setError(null);
    setExpError(null);
    if (res === "4k" && !entitledRef.current) return setLimit("4k");
    if (!entitledRef.current && duration > FREE_CAPS.minutes * 60) return setLimit("length");
    const used = Number(window.localStorage.getItem(monthKey()) ?? "0");
    if (!entitledRef.current && used >= FREE_CAPS.exports) return setLimit("quota");
    const cv = canvasRef.current;
    const mime = pickMime(format);
    if (!cv || !mime || typeof MediaRecorder === "undefined") {
      setExpState("error");
      setExpError(t.exportUnsupported);
      return;
    }
    expStreamRef.current?.getVideoTracks().forEach((tr) => tr.stop());
    const stream = cv.captureStream(30);
    expStreamRef.current = stream;
    const track = destRef.current?.stream.getAudioTracks()[0];
    if (track) stream.addTrack(track);
    try {
      const rec = new MediaRecorder(stream, {
        mimeType: mime,
        videoBitsPerSecond: res === "4k" ? 35_000_000 : 12_000_000,
        audioBitsPerSecond: 128_000,
      });
      chunksRef.current = [];
      rec.ondataavailable = (e) => {
        if (e.data.size) chunksRef.current.push(e.data);
      };
      rec.onstop = () => {
        recRef.current = null;
        outroRef.current = false;
        stream.getVideoTracks().forEach((tr) => tr.stop());
        if (!chunksRef.current.length) {
          setExpState("error");
          setResult(null);
          setExpError(t.exportEmpty);
          return;
        }
        const ext = rec.mimeType.includes("mp4") ? "mp4" : "webm";
        const blob = new Blob(chunksRef.current, { type: rec.mimeType });
        if (!entitledRef.current) {
          const n = Number(window.localStorage.getItem(monthKey()) ?? "0") + 1;
          window.localStorage.setItem(monthKey(), String(n));
        }
        setResult({
          url: URL.createObjectURL(blob),
          bytes: blob.size,
          ext,
          name: t.outroFileName(ext),
          size: `${Math.max(1, Math.round(blob.size / 1_000_000))} MB`,
        });
        setExpState("result");
        setWaitNote(false);
      };
      recRef.current = rec;
      setExpState("working");
      setProgress(0);
      setResult(null);
      outroRef.current = !entitledRef.current;
      audio.currentTime = 0;
      void audio.play();
      rec.start(250);
      if (!entitledRef.current) setWaitNote(true);
    } catch {
      setExpState("error");
      setExpError(t.exportUnsupported);
    }
  }, [file, format, res, duration, t]);

  const cancelExport = useCallback(() => {
    const rec = recRef.current;
    if (rec && rec.state === "recording") {
      rec.onstop = null as unknown as MediaRecorder["onstop"];
      rec.stop();
      chunksRef.current = [];
      outroRef.current = false;
      recRef.current = null;
      audioRef.current?.pause();
      setExpState("");
      setExpError(null);
      setProgress(0);
      setWaitNote(false);
      expStreamRef.current?.getVideoTracks().forEach((tr) => tr.stop());
    }
  }, []);

  const resLabel = res === "4k" ? "4K" : "1080p";
  const fmtLabel = format === "mp4" ? "MP4" : "WebM";
  const vizState = error ? "error" : playing ? "success" : "";
  const expRootState = expState === "working" ? "working" : expState === "result" ? "result" : expState === "error" ? "error" : "";
  const outRate = `${Math.max(1, Math.round(estimatedMb / (duration > 0 ? duration / 60 : 3)))} MB/min`;

  return (
    <div className="ss-stage" data-instrument="">
      <section
        className="viz"
        data-capability="visualizer"
        data-operation="tool-spec"
        data-state={vizState}
        data-error={error ? "decode-failed" : undefined}
        aria-label={t.visualizerAria}
        data-tool-output=""
      >
        <div className="ss-stage-grid">
          <div className="ss-canvas" style={{ aspectRatio: frame.replace(":", " / ") }}>
            <canvas ref={canvasRef} aria-label={t.canvasAria} role="img" />
            {file ? (
              <span className="ss-trackchip">
                {fileName} · {fmtTime(duration)} · {ASPECTS.find((a) => a.value === frame)?.label}
              </span>
            ) : (
              <span className="ss-hint">{t.dropHint}</span>
            )}
          </div>
          <div className="ss-ctrl">
            <div className="ss-fields">
              <label className="ss-field">
                <span>{t.styleLabel}</span>
                <select data-tool-input="style" value={style} onChange={(e) => setStyle(e.target.value as StyleName)} aria-label={t.styleLabel}>
                  {STYLES.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="ss-field">
                <span>{t.colorsLabel}</span>
                <select data-tool-input="colors" value={colors} onChange={(e) => setColors(e.target.value as PaletteName)} aria-label={t.colorsLabel}>
                  {COLORS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="ss-field">
                <span>{t.aspectLabel}</span>
                <select data-tool-input="aspect" value={frame} onChange={(e) => setFrame(e.target.value as typeof frame)} aria-label={t.aspectLabel}>
                  {ASPECTS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <label
              className={`ss-drop${file ? " has-file" : ""}`}
              onDragOver={(e) => {
                e.preventDefault();
                e.currentTarget.classList.add("drag-over");
              }}
              onDragLeave={(e) => e.currentTarget.classList.remove("drag-over")}
              onDrop={(e) => {
                e.preventDefault();
                e.currentTarget.classList.remove("drag-over");
                onPick(e.dataTransfer.files?.[0]);
              }}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true" className="ss-drop-icon">
                <path d="M4 14v5h16v-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                <rect x="6" y="4" width="2.6" height="8" rx="1.3" fill="currentColor" />
                <rect x="10.7" y="2" width="2.6" height="10" rx="1.3" fill="currentColor" />
                <rect x="15.4" y="6" width="2.6" height="6" rx="1.3" fill="currentColor" />
              </svg>
              <span className="ss-drop-text">{file ? fileName : t.dropzoneText}</span>
              <span className="ss-drop-btn">{t.chooseFile}</span>
              <input
                type="file"
                data-tool-input="song"
                aria-label={t.songLabel}
                accept="audio/*,.mp3,.wav,.m4a,.flac"
                onChange={(e) => onPick(e.target.files?.[0])}
              />
            </label>
            <button
              type="button"
              className={`ss-primary${file ? "" : " not-ready"}`}
              aria-disabled={file ? undefined : "true"}
              data-jtbd-action="play"
              onClick={() => {
                if (file) togglePlay();
                else audioRef.current?.focus();
              }}
            >
              {file ? (playing ? t.pause : t.playTheSong) : t.chooseSongFirst}
            </button>
            <p className="ss-privacy">{t.privacyNote}</p>
            <div className="ss-playrow" role="status">
              <span className="ss-time">
                {fmtTime(current)} / {fmtTime(duration)}
              </span>
            </div>
            {error ? (
              <p className="ss-error" role="alert">
                {error}
              </p>
            ) : null}
          </div>
        </div>
        <audio ref={audioRef} preload="metadata" />
      </section>

      <section
        className="ss-export"
        data-capability="mp4-export"
        data-operation="tool-spec"
        data-state={expRootState}
        data-error={expState === "error" ? "export-failed" : undefined}
        aria-label="MP4 export"
      >
        <div className="capability-actions ss-exp-row">
          <div className="ss-fields ss-exp-fields">
            <label className="ss-field">
              <span>{t.formatLabel}</span>
              <select data-tool-input="file-format" value={format} onChange={(e) => setFormat(e.target.value as typeof format)} aria-label={t.formatLabel}>
                <option value="mp4">MP4</option>
                <option value="webm">WebM</option>
              </select>
            </label>
            <label className="ss-field">
              <span>{t.resolutionLabel}</span>
              <select data-tool-input="resolution" value={res} onChange={(e) => setRes(e.target.value as typeof res)} aria-label={t.resolutionLabel}>
                <option value="1080p">1080p</option>
                <option value="4k">4K</option>
              </select>
            </label>
          </div>
          <button
            type="button"
            className={`ss-primary primary ss-exp-btn${file ? "" : " not-ready"}`}
            aria-disabled={file ? undefined : "true"}
            aria-busy={expState === "working" ? "true" : undefined}
            data-jtbd-action="export"
            onClick={() => {
              if (file) startExport();
              else audioRef.current?.focus();
            }}
          >
            {file ? t.exportNow(fmtLabel) : t.addSongToExport}
          </button>
        </div>
        <div className="ss-exp-out" data-tool-output="">
          {expState === "working" ? (
            <div className="ss-exp-working">
              <div className="ss-exp-stage">
                <strong>{t.exportingStage}…</strong>
                <span>
                  {progress}% · keep this tab open · {outRate}
                </span>
              </div>
              <div
                className="ss-bar"
                role="progressbar"
                aria-valuenow={progress}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={t.exportingStage}
              >
                <span style={{ width: `${progress}%` }} />
              </div>
              <button type="button" className="ss-secondary" onClick={cancelExport}>
                {t.cancelExport}
              </button>
              {waitNote ? (
                <p className="ss-wait-note">
                  {t.waitNoteText}
                  <button type="button" className="ss-dismiss" aria-label={t.dismiss} onClick={() => setWaitNote(false)}>
                    ×
                  </button>
                </p>
              ) : null}
            </div>
          ) : expState === "result" && result ? (
            <div className="ss-exp-done">
              <div className="ss-filecard">
                <strong>{result.name}</strong>
                <span>
                  {result.size} · {resLabel} · {fmtTime(duration)}
                </span>
                {!entitledRef.current ? <span className="ss-outro-tag">{t.outroNote}</span> : null}
              </div>
              <a className="ss-primary primary" href={result.url} download={result.name}>
                {t.download}
              </a>
            </div>
          ) : (
            <p className="ss-estimate">
              {t.estimateLine(estimatedMb, resLabel)} — {t.safariNote}
            </p>
          )}
          {expError ? (
            <p className="ss-error" role="alert">
              {expError}
            </p>
          ) : null}
          {limit === "4k" ? (
            <div className="ss-limit" data-tool-limit="4k" role="alert">
              <strong>{t.limit4kTitle}</strong>
              <span>{t.limit4kWorkaround}</span>
            </div>
          ) : limit === "length" ? (
            <div className="ss-limit" data-tool-limit="length" role="alert">
              <strong>{t.limitLengthTitle}</strong>
              <span>{t.limitLengthWorkaround}</span>
            </div>
          ) : limit === "quota" ? (
            <div className="ss-limit" data-tool-limit="quota" role="alert">
              <strong>{t.limitQuotaTitle}</strong>
              <span>{t.limitQuotaWorkaround}</span>
            </div>
          ) : null}
        </div>
      </section>
    </div>
  );
}
