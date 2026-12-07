import type { Point } from "./types";

/** Greyscale pixels, 0 = black, 255 = white. */
export interface Luma {
  readonly width: number;
  readonly height: number;
  readonly data: Uint8ClampedArray;
}

export interface TracedLine {
  readonly a: Point;
  readonly b: Point;
  /** Stroke thickness in pixels, measured across the line. */
  readonly thickness: number;
}

export function toLuma(image: { width: number; height: number; data: Uint8ClampedArray }): Luma {
  const out = new Uint8ClampedArray(image.width * image.height);
  for (let i = 0; i < out.length; i++) {
    const r = image.data[i * 4] as number;
    const g = image.data[i * 4 + 1] as number;
    const b = image.data[i * 4 + 2] as number;
    const alpha = (image.data[i * 4 + 3] as number) / 255;
    // Transparent pixels count as paper.
    out[i] = Math.round((0.299 * r + 0.587 * g + 0.114 * b) * alpha + 255 * (1 - alpha));
  }
  return { width: image.width, height: image.height, data: out };
}

/** Otsu's threshold: separates ink from paper whatever the scan's contrast. */
export function inkThreshold(luma: Luma): number {
  const histogram = new Array<number>(256).fill(0);
  for (const v of luma.data) histogram[v] = (histogram[v] ?? 0) + 1;
  const total = luma.data.length;
  let sum = 0;
  for (let i = 0; i < 256; i++) sum += i * (histogram[i] ?? 0);
  let sumB = 0;
  let weightB = 0;
  let best = 128;
  let bestVariance = -1;
  for (let t = 0; t < 256; t++) {
    weightB += histogram[t] ?? 0;
    if (weightB === 0) continue;
    const weightF = total - weightB;
    if (weightF === 0) break;
    sumB += t * (histogram[t] ?? 0);
    const meanB = sumB / weightB;
    const meanF = (sum - sumB) / weightF;
    const variance = weightB * weightF * (meanB - meanF) ** 2;
    if (variance > bestVariance) {
      bestVariance = variance;
      best = t;
    }
  }
  return best;
}

/**
 * Click-to-wall: finds the straight ink stroke under (or right next to) a click and returns its two
 * ends in image pixels. `sensitivity` (0..1) loosens the ink threshold and tolerates longer gaps,
 * which helps with faint scans and dashed door arcs at the price of running into furniture.
 */
export function traceLineAt(
  luma: Luma,
  click: Point,
  sensitivity = 0.5,
  threshold = inkThreshold(luma),
): TracedLine | null {
  const limit = threshold + (sensitivity - 0.5) * 60;
  const ink = (x: number, y: number): boolean => {
    const xi = Math.round(x);
    const yi = Math.round(y);
    if (xi < 0 || yi < 0 || xi >= luma.width || yi >= luma.height) return false;
    return (luma.data[yi * luma.width + xi] as number) <= limit;
  };

  const seed = nearestInk(ink, click, 12);
  if (!seed) return null;

  // Dominant direction of the ink around the seed (principal axis of the covariance).
  const radius = 14;
  let n = 0;
  let mx = 0;
  let my = 0;
  const samples: Point[] = [];
  for (let dy = -radius; dy <= radius; dy++) {
    for (let dx = -radius; dx <= radius; dx++) {
      if (dx * dx + dy * dy > radius * radius || !ink(seed.x + dx, seed.y + dy)) continue;
      samples.push({ x: dx, y: dy });
      mx += dx;
      my += dy;
      n++;
    }
  }
  if (n < 4) return null;
  mx /= n;
  my /= n;
  let sxx = 0;
  let syy = 0;
  let sxy = 0;
  for (const s of samples) {
    sxx += (s.x - mx) ** 2;
    syy += (s.y - my) ** 2;
    sxy += (s.x - mx) * (s.y - my);
  }
  let angle = 0.5 * Math.atan2(2 * sxy, sxx - syy);
  // Plans are drawn on a grid; pull nearly-axis-aligned strokes onto the axis.
  const quarter = Math.PI / 2;
  const snapped = Math.round(angle / quarter) * quarter;
  if (Math.abs(angle - snapped) < (4 * Math.PI) / 180) angle = snapped;
  const dir = { x: Math.cos(angle), y: Math.sin(angle) };
  const normal = { x: -dir.y, y: dir.x };

  // Centre the seed across the stroke and measure its thickness.
  const across = (p: Point, sign: number): number => {
    let k = 0;
    while (k < 80 && ink(p.x + normal.x * sign * (k + 1), p.y + normal.y * sign * (k + 1))) k++;
    return k;
  };
  const up = across(seed, 1);
  const down = across(seed, -1);
  const thickness = up + down + 1;
  const centre = { x: seed.x + normal.x * ((up - down) / 2), y: seed.y + normal.y * ((up - down) / 2) };

  const maxGap = Math.round(2 + sensitivity * 6);
  const half = Math.max(1, Math.floor(thickness / 2));
  const covered = (p: Point): boolean => {
    // The stroke continues if any pixel across its width is ink: tolerates slightly crooked lines.
    for (let k = -half; k <= half; k++) if (ink(p.x + normal.x * k, p.y + normal.y * k)) return true;
    return false;
  };
  const walk = (sign: number): Point => {
    let last = centre;
    let gap = 0;
    for (let step = 1; step < Math.max(luma.width, luma.height) * 2; step++) {
      const p = { x: centre.x + dir.x * sign * step, y: centre.y + dir.y * sign * step };
      if (covered(p)) {
        last = p;
        gap = 0;
      } else if (++gap > maxGap) break;
    }
    return last;
  };
  const a = walk(-1);
  const b = walk(1);
  if (Math.hypot(b.x - a.x, b.y - a.y) < Math.max(8, thickness * 2)) return null;
  return { a, b, thickness };
}

function nearestInk(ink: (x: number, y: number) => boolean, p: Point, radius: number): Point | null {
  for (let r = 0; r <= radius; r++) {
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
        if (ink(p.x + dx, p.y + dy)) return { x: Math.round(p.x + dx), y: Math.round(p.y + dy) };
      }
    }
  }
  return null;
}

/** Ends of a newly traced line snap onto nearby existing ends, so traced walls share corners. */
export function snapEnds(line: TracedLine, existing: readonly Point[], tolerance: number): TracedLine {
  const snapOne = (p: Point): Point => {
    let best = p;
    let bestDistance = tolerance;
    for (const q of existing) {
      const d = Math.hypot(q.x - p.x, q.y - p.y);
      if (d < bestDistance) {
        best = q;
        bestDistance = d;
      }
    }
    return best;
  };
  return { ...line, a: snapOne(line.a), b: snapOne(line.b) };
}
