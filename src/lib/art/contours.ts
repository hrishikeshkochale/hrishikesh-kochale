import { curveBasis, curveBasisClosed, line } from 'd3-shape';

/**
 * Procedural topographic contours. Deterministic for a given seed, so the same
 * entry always gets the same "landscape". Rendered on the server as SVG paths.
 */

function hash(x: number, y: number, seed: number): number {
  let h = (x * 374761393 + y * 668265263 + seed * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967295;
}

const smooth = (t: number) => t * t * (3 - 2 * t);

function valueNoise(x: number, y: number, seed: number): number {
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const tx = smooth(x - x0);
  const ty = smooth(y - y0);
  const a = hash(x0, y0, seed);
  const b = hash(x0 + 1, y0, seed);
  const c = hash(x0, y0 + 1, seed);
  const d = hash(x0 + 1, y0 + 1, seed);
  return a + (b - a) * tx + (c - a) * ty + (a - b - c + d) * tx * ty;
}

function fbm(x: number, y: number, seed: number, octaves: number): number {
  let value = 0;
  let amplitude = 0.5;
  let frequency = 1;
  let norm = 0;
  for (let o = 0; o < octaves; o++) {
    value += amplitude * valueNoise(x * frequency, y * frequency, seed + o * 101);
    norm += amplitude;
    amplitude *= 0.5;
    frequency *= 2.03;
  }
  return value / norm;
}

export function seedFrom(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) % 100000;
}

type Options = {
  width?: number;
  height?: number;
  seed?: number;
  levels?: number;
  cols?: number;
  rows?: number;
  scale?: number;
  octaves?: number;
  /** Raises a "summit" toward this point (0 to 1 coordinates). */
  peak?: { x: number; y: number; strength: number };
};

// Segment table: pairs of edges (t, r, b, l) for each of the 16 cases.
const TABLE: Record<number, [string, string][]> = {
  1: [['l', 'b']],
  2: [['b', 'r']],
  3: [['l', 'r']],
  4: [['t', 'r']],
  5: [
    ['l', 't'],
    ['b', 'r'],
  ],
  6: [['t', 'b']],
  7: [['l', 't']],
  8: [['l', 't']],
  9: [['t', 'b']],
  10: [
    ['t', 'r'],
    ['l', 'b'],
  ],
  11: [['t', 'r']],
  12: [['l', 'r']],
  13: [['b', 'r']],
  14: [['l', 'b']],
};

const cache = new Map<string, string[]>();

export function contourPaths(options: Options = {}): string[] {
  const {
    width = 600,
    height = 400,
    seed = 1,
    levels = 12,
    cols = 60,
    rows = 40,
    scale = 3.2,
    octaves = 3,
    peak,
  } = options;
  const key = JSON.stringify([width, height, seed, levels, cols, rows, scale, octaves, peak]);
  const hit = cache.get(key);
  if (hit) return hit;

  const field: number[][] = [];
  for (let j = 0; j <= rows; j++) {
    const row: number[] = [];
    for (let i = 0; i <= cols; i++) {
      const u = i / cols;
      const v = j / rows;
      let value = fbm(u * scale * (width / height), v * scale, seed, octaves);
      if (peak) {
        const dx = u - peak.x;
        const dy = (v - peak.y) * (height / width);
        value += peak.strength * Math.exp(-(dx * dx + dy * dy) / 0.045);
      }
      row.push(value);
    }
    field.push(row);
  }

  let min = Infinity;
  let max = -Infinity;
  for (const row of field) for (const v of row) {
    if (v < min) min = v;
    if (v > max) max = v;
  }

  const cellW = width / cols;
  const cellH = height / rows;
  const result: string[] = [];

  for (let l = 1; l <= levels; l++) {
    const level = min + ((max - min) * l) / (levels + 1);
    const points = new Map<string, [number, number]>();
    const adjacency = new Map<string, string[]>();

    const edgePoint = (edge: string, i: number, j: number): string => {
      let k: string;
      let a: [number, number, number];
      let b: [number, number, number];
      if (edge === 't') {
        k = `h${i},${j}`;
        a = [i, j, field[j][i]];
        b = [i + 1, j, field[j][i + 1]];
      } else if (edge === 'b') {
        k = `h${i},${j + 1}`;
        a = [i, j + 1, field[j + 1][i]];
        b = [i + 1, j + 1, field[j + 1][i + 1]];
      } else if (edge === 'l') {
        k = `v${i},${j}`;
        a = [i, j, field[j][i]];
        b = [i, j + 1, field[j + 1][i]];
      } else {
        k = `v${i + 1},${j}`;
        a = [i + 1, j, field[j][i + 1]];
        b = [i + 1, j + 1, field[j + 1][i + 1]];
      }
      if (!points.has(k)) {
        const t = (level - a[2]) / (b[2] - a[2] || 1e-9);
        points.set(k, [(a[0] + (b[0] - a[0]) * t) * cellW, (a[1] + (b[1] - a[1]) * t) * cellH]);
      }
      return k;
    };

    const connect = (p: string, q: string) => {
      adjacency.set(p, [...(adjacency.get(p) ?? []), q]);
      adjacency.set(q, [...(adjacency.get(q) ?? []), p]);
    };

    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < cols; i++) {
        const tl = field[j][i] > level ? 8 : 0;
        const tr = field[j][i + 1] > level ? 4 : 0;
        const br = field[j + 1][i + 1] > level ? 2 : 0;
        const bl = field[j + 1][i] > level ? 1 : 0;
        const segments = TABLE[tl | tr | br | bl];
        if (!segments) continue;
        for (const [e1, e2] of segments) connect(edgePoint(e1, i, j), edgePoint(e2, i, j));
      }
    }

    const visited = new Set<string>();
    const chains: { pts: [number, number][]; closed: boolean }[] = [];
    const walk = (start: string) => {
      const chain = [start];
      visited.add(start);
      let current = start;
      for (;;) {
        const next = (adjacency.get(current) ?? []).find((n) => !visited.has(n));
        if (!next) break;
        visited.add(next);
        chain.push(next);
        current = next;
      }
      return chain;
    };
    // Open chains start at endpoints (degree 1); remaining ones are closed loops.
    for (const [k, n] of adjacency) if (n.length === 1 && !visited.has(k)) {
      chains.push({ pts: walk(k).map((id) => points.get(id)!), closed: false });
    }
    for (const k of adjacency.keys()) if (!visited.has(k)) {
      chains.push({ pts: walk(k).map((id) => points.get(id)!), closed: true });
    }

    const open = line<[number, number]>().curve(curveBasis).digits(1);
    const closed = line<[number, number]>().curve(curveBasisClosed).digits(1);
    const d = chains
      .filter((c) => c.pts.length > 2)
      .map((c) => (c.closed ? closed(c.pts) : open(c.pts)) ?? '')
      .join('');
    result.push(d);
  }

  cache.set(key, result);
  return result;
}
