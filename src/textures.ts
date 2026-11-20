import { PALETTES, type Theme } from "./style";

const SIZE = 256;

export const PATTERN_IDS = ["grain-day", "grain-night", "water-day", "water-night"];

function rng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function valueNoise(cells: number, seed: number): (x: number, y: number) => number {
  const rand = rng(seed);
  const grid = Array.from({ length: cells * cells }, () => rand() * 2 - 1);
  const at = (i: number, j: number) => grid[((j + cells) % cells) * cells + ((i + cells) % cells)];
  const smooth = (t: number) => t * t * (3 - 2 * t);
  return (x, y) => {
    const fx = (x / SIZE) * cells;
    const fy = (y / SIZE) * cells;
    const i = Math.floor(fx);
    const j = Math.floor(fy);
    const u = smooth(fx - i);
    const v = smooth(fy - j);
    const top = at(i, j) * (1 - u) + at(i + 1, j) * u;
    const bottom = at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u;
    return top * (1 - v) + bottom * v;
  };
}

function hex(color: string): [number, number, number] {
  const n = Number.parseInt(color.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function paint(base: string, shade: (x: number, y: number) => number): ImageData {
  const [r, g, b] = hex(base);
  const data = new ImageData(SIZE, SIZE);
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      const d = shade(x, y);
      const o = (y * SIZE + x) * 4;
      data.data[o] = r + d;
      data.data[o + 1] = g + d;
      data.data[o + 2] = b + d;
      data.data[o + 3] = 255;
    }
  }
  return data;
}

export function makePattern(id: string): ImageData | null {
  const [kind, theme] = id.split("-") as [string, Theme];
  const palette = PALETTES[theme];
  if (!palette) return null;
  const grain = rng(7);
  if (kind === "grain") {
    const blotch = valueNoise(8, 11);
    const fine = valueNoise(32, 23);
    return paint(palette.land, (x, y) => blotch(x, y) * 7 + fine(x, y) * 3 + (grain() - 0.5) * 6);
  }
  if (kind === "water") {
    const swell = valueNoise(4, 31);
    const ripple = valueNoise(16, 41);
    return paint(palette.water, (x, y) => swell(x, y) * 6 + ripple(x, y * 2) * 4 + (grain() - 0.5) * 3);
  }
  return null;
}
