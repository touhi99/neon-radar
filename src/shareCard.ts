import type { Map as MapLibreMap } from "maplibre-gl";
import type { LabelLang } from "./style";

const W = 1080;
const H = 1350;

export interface CardInfo {
  place: string;
  area: string;
  explored: number | null;
}

interface PhotonReverse {
  features: { properties: { name?: string; district?: string; city?: string; county?: string; state?: string; country?: string } }[];
}

export async function placeName(at: [number, number], lang: LabelLang): Promise<{ place: string; area: string }> {
  const url = new URL("https://photon.komoot.io/reverse");
  url.searchParams.set("lon", at[0].toFixed(5));
  url.searchParams.set("lat", at[1].toFixed(5));
  if (lang === "en") url.searchParams.set("lang", "en");
  try {
    const res = await fetch(url);
    const body = (await res.json()) as PhotonReverse;
    const p = body.features[0]?.properties ?? {};
    const city = p.city ?? p.county ?? p.state ?? "";
    return { place: p.district ?? city ?? p.name ?? "Somewhere", area: [p.district ? city : "", p.country].filter(Boolean).join(", ") };
  } catch {
    return { place: "My city", area: "" };
  }
}

export function captureMap(map: MapLibreMap): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    map.once("render", () => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error("Map capture failed"));
      img.src = map.getCanvas().toDataURL("image/png");
    });
    map.triggerRepaint();
  });
}

function cover(ctx: CanvasRenderingContext2D, img: HTMLImageElement) {
  const scale = Math.max(W / img.width, H / img.height);
  const w = img.width * scale;
  const h = img.height * scale;
  ctx.drawImage(img, (W - w) / 2, (H - h) / 2, w, h);
}

function fitText(ctx: CanvasRenderingContext2D, text: string, max: number, size: number, font: (s: number) => string): number {
  let s = size;
  ctx.font = font(s);
  while (ctx.measureText(text).width > max && s > 40) {
    s -= 4;
    ctx.font = font(s);
  }
  return s;
}

export async function drawCard(map: HTMLImageElement, info: CardInfo): Promise<HTMLCanvasElement> {
  await Promise.all([
    document.fonts.load('italic 800 100px "Barlow Condensed"'),
    document.fonts.load('700 100px "Barlow Condensed"'),
    document.fonts.load('600 40px "Barlow Condensed"'),
  ]);
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas is not available");
  cover(ctx, map);

  const top = ctx.createLinearGradient(0, 0, 0, 360);
  top.addColorStop(0, "rgba(6,7,12,0.85)");
  top.addColorStop(1, "rgba(6,7,12,0)");
  ctx.fillStyle = top;
  ctx.fillRect(0, 0, W, 360);
  const bottom = ctx.createLinearGradient(0, H - 520, 0, H);
  bottom.addColorStop(0, "rgba(6,7,12,0)");
  bottom.addColorStop(0.45, "rgba(6,7,12,0.82)");
  bottom.addColorStop(1, "rgba(6,7,12,0.96)");
  ctx.fillStyle = bottom;
  ctx.fillRect(0, H - 520, W, 520);

  const brand = ctx.createLinearGradient(64, 0, 560, 0);
  brand.addColorStop(0, "#ffb547");
  brand.addColorStop(0.55, "#ff3fa4");
  brand.addColorStop(1, "#b45cff");
  ctx.font = 'italic 800 96px "Barlow Condensed"';
  ctx.textBaseline = "top";
  ctx.fillStyle = "rgba(0,0,0,0.55)";
  ctx.fillText("NEON RADAR", 66, 70);
  ctx.fillStyle = brand;
  ctx.fillText("NEON RADAR", 64, 66);

  const date = new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }).toUpperCase();
  ctx.font = '600 34px "Barlow Condensed"';
  ctx.fillStyle = "rgba(255,255,255,0.8)";
  ctx.textAlign = "right";
  ctx.fillText(date, W - 64, 104);
  ctx.textAlign = "left";

  ctx.fillStyle = "#ff3fa4";
  ctx.fillRect(64, H - 390, 120, 8);

  const place = info.place.toUpperCase();
  const size = fitText(ctx, place, W - 128, 150, (s) => `700 ${s}px "Barlow Condensed"`);
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "#ffffff";
  ctx.fillText(place, 64, H - 390 + 30 + size * 0.85);

  ctx.font = '600 40px "Barlow Condensed"';
  ctx.fillStyle = "rgba(255,255,255,0.72)";
  if (info.area) ctx.fillText(info.area.toUpperCase(), 64, H - 390 + 30 + size * 0.85 + 58);

  if (info.explored !== null) {
    const km = info.explored < 10 ? info.explored.toFixed(1) : String(Math.round(info.explored));
    ctx.font = '700 44px "Barlow Condensed"';
    ctx.fillStyle = "rgba(255,255,255,0.85)";
    ctx.fillText("EXPLORED", 64, H - 92);
    const label = ctx.measureText("EXPLORED ").width;
    ctx.fillStyle = "#ff3fa4";
    ctx.fillText(`${km} KM²`, 64 + label, H - 92);
  }

  ctx.font = '500 26px "Barlow Condensed"';
  ctx.fillStyle = "rgba(255,255,255,0.5)";
  ctx.textAlign = "right";
  ctx.fillText("REAL STREETS © OPENSTREETMAP · UNOFFICIAL FAN PROJECT", W - 64, H - 46);
  ctx.textAlign = "left";
  return canvas;
}
