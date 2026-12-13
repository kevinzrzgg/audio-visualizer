/** Canvas painters for the visualizer: four styles × four palettes, drawn from
 * the live analyser data. Nothing here touches the DOM outside the canvas. */

export type PaletteName = "gold" | "neon" | "sunset" | "mono";
export type StyleName = "bars" | "wave" | "ring" | "ribbon";

export type Pal = { bg: string; main: string; hi: string; dim: string; line: string };

export const PALETTE_COLORS: Record<PaletteName, Pal> = {
  gold: { bg: "#0e1420", main: "#ffc233", hi: "#fff3d6", dim: "#8a6d2f", line: "#2c3950" },
  neon: { bg: "#0b1020", main: "#3fd2c7", hi: "#b8fff7", dim: "#1b6f68", line: "#22364f" },
  sunset: { bg: "#140f0d", main: "#ff8a3d", hi: "#ffd166", dim: "#7a3a1c", line: "#3a2a20" },
  mono: { bg: "#10151f", main: "#eef2f7", hi: "#ffffff", dim: "#4a5568", line: "#2c3950" },
};

export function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
  ctx.fill();
}

/** The frame before a song plays: the chosen style in its palette, resting. */
export function drawIdle(ctx: CanvasRenderingContext2D, w: number, h: number, pal: Pal, style: StyleName) {
  ctx.fillStyle = pal.bg;
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = pal.line;
  ctx.lineWidth = Math.max(1, w / 1600);
  ctx.beginPath();
  for (let i = 1; i < 4; i++) {
    const y = (h * i) / 4;
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
  }
  ctx.stroke();
  ctx.fillStyle = pal.dim;
  ctx.strokeStyle = pal.dim;
  ctx.globalAlpha = 0.55;
  if (style === "wave") {
    ctx.lineWidth = Math.max(2, w / 480);
    ctx.beginPath();
    const mid = h * 0.62;
    for (let x = 0; x <= w; x += w / 90) {
      const y = mid + Math.sin(x / (w / 30)) * (h / 14);
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  } else if (style === "ring") {
    const cx = w / 2;
    const cy = h / 2;
    const r0 = Math.min(w, h) / 4.2;
    ctx.lineWidth = Math.max(2, w / 700);
    for (let i = 0; i < 72; i++) {
      const a = (i / 72) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
      ctx.lineTo(cx + Math.cos(a) * (r0 + Math.min(w, h) / 22), cy + Math.sin(a) * (r0 + Math.min(w, h) / 22));
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(cx, cy, r0, 0, Math.PI * 2);
    ctx.stroke();
  } else if (style === "ribbon") {
    ctx.lineWidth = Math.max(2, w / 500);
    for (let b = 0; b < 3; b++) {
      const y = h * (0.5 + b * 0.12);
      ctx.beginPath();
      for (let x = 0; x <= w; x += w / 80) {
        const yy = y + Math.sin(x / (w / 18) + b * 2) * (h / 30);
        if (x === 0) ctx.moveTo(x, yy);
        else ctx.lineTo(x, yy);
      }
      ctx.stroke();
    }
  } else {
    const n = 32;
    const bw = w / (n * 1.6);
    for (let i = 0; i < n; i++) {
      const bh = (h / 6) * (0.4 + 0.6 * Math.abs(Math.sin(i / 3)));
      roundRect(ctx, i * bw * 1.6 + bw * 0.3, h - bh - h / 8, bw, bh, bw / 2.4);
    }
  }
  ctx.globalAlpha = 1;
}

/** The live frame: spectrum bars, waveform, ring or ribbon from analyser data. */
export function drawStyle(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  style: StyleName,
  pal: Pal,
  freq: Uint8Array,
  wave: Uint8Array,
) {
  let bass = 0;
  for (let i = 0; i < 10; i++) bass += freq[i] ?? 0;
  bass = bass / (10 * 255);
  if (style === "bars") {
    const n = 48;
    const gap = w / (n * 1.35);
    for (let i = 0; i < n; i++) {
      const bin = Math.floor(Math.pow(i / n, 1.7) * (freq.length * 0.72));
      const v = (freq[bin] ?? 0) / 255;
      const bh = Math.max(h / 40, v * h * 0.72);
      const x = i * gap * 1.35 + gap * 0.2;
      ctx.fillStyle = pal.main;
      roundRect(ctx, x, h - bh - h / 10, gap, bh, gap / 2.4);
      if (v > 0.72) {
        ctx.fillStyle = pal.hi;
        roundRect(ctx, x, h - bh - h / 10, gap, Math.min(bh, h / 22), gap / 2.4);
      }
    }
  } else if (style === "wave") {
    const mid = h * 0.58;
    const amp = (h / 3.4) * (0.6 + bass * 0.8);
    const at = (x: number) => (wave[Math.floor((x / w) * wave.length)] ?? 128) / 128 - 0.5;
    ctx.fillStyle = pal.dim;
    ctx.globalAlpha = 0.35;
    ctx.beginPath();
    ctx.moveTo(0, mid);
    for (let x = 0; x <= w; x += 4) ctx.lineTo(x, mid + at(x) * amp);
    ctx.lineTo(w, mid);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = pal.main;
    ctx.lineWidth = Math.max(2, w / 420);
    ctx.beginPath();
    for (let x = 0; x <= w; x += 4) {
      const y = mid + at(x) * amp;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.strokeStyle = pal.hi;
    ctx.lineWidth = Math.max(1, w / 1200);
    ctx.stroke();
  } else if (style === "ring") {
    const cx = w / 2;
    const cy = h / 2;
    const r0 = (Math.min(w, h) / 4.2) * (1 + bass * 0.18);
    const n = 72;
    ctx.lineWidth = Math.max(3, w / 320);
    for (let i = 0; i < n; i++) {
      const bin = Math.floor(Math.pow(i / n, 1.5) * (freq.length * 0.6));
      const v = (freq[bin] ?? 0) / 255;
      const a = (i / n) * Math.PI * 2 - Math.PI / 2;
      const len = ((Math.min(w, h) / 6) * v) + Math.min(w, h) / 60;
      ctx.strokeStyle = v > 0.72 ? pal.hi : pal.main;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
      ctx.lineTo(cx + Math.cos(a) * (r0 + len), cy + Math.sin(a) * (r0 + len));
      ctx.stroke();
    }
    ctx.strokeStyle = pal.hi;
    ctx.lineWidth = Math.max(2, w / 700);
    ctx.beginPath();
    ctx.arc(cx, cy, r0, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    const bands: Array<[number, number, number, number]> = [
      [0, 6, 0.42, 0.0],
      [7, 40, 0.56, 0.05],
      [41, 120, 0.7, 0.1],
    ];
    bands.forEach(([lo, hi, yK, off], b) => {
      let sum = 0;
      for (let i = lo; i < hi; i++) sum += freq[i] ?? 0;
      const v = sum / ((hi - lo) * 255);
      const mid = h * yK;
      const amp = (h / 7) * (0.25 + v);
      const phase = performance.now() / 900 + b * 2 + off * 10;
      ctx.beginPath();
      for (let x = 0; x <= w; x += 6) {
        const y = mid + Math.sin(x / (w / 14) + phase) * amp * (0.7 + 0.3 * Math.sin(x / (w / 40) + phase * 1.7));
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = b === 1 ? pal.hi : pal.main;
      ctx.globalAlpha = b === 2 ? 0.7 : 1;
      ctx.lineWidth = Math.max(2, w / 380);
      ctx.stroke();
      ctx.globalAlpha = 1;
    });
  }
}

/** The free plan's 3-second outro card. */
export function drawOutro(ctx: CanvasRenderingContext2D, w: number, h: number, pal: Pal) {
  ctx.fillStyle = pal.bg;
  ctx.fillRect(0, 0, w, h);
  const cx = w / 2;
  const cy = h / 2;
  const bw = w / 90;
  const heights = [0.3, 0.55, 0.9, 0.55, 0.3];
  heights.forEach((k, i) => {
    const bh = h * 0.16 * k;
    ctx.fillStyle = i === 2 ? pal.main : pal.dim;
    roundRect(ctx, cx - (heights.length * bw * 1.9) / 2 + i * bw * 1.9, cy - bh / 2 - h * 0.06, bw, bh, bw / 2);
  });
  ctx.fillStyle = pal.hi;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `${Math.round(h / 16)}px "Hanken Grotesk", sans-serif`;
  ctx.fillText("Made with Audio Visualizer", cx, cy + h * 0.14);
  ctx.fillStyle = pal.dim;
  ctx.font = `${Math.round(h / 30)}px "Hanken Grotesk", sans-serif`;
  ctx.fillText("audio-visualizer.app", cx, cy + h * 0.2);
}
