import { readFileSync } from "node:fs";
import { geoEquirectangular, geoPath } from "d3-geo";

const land = JSON.parse(readFileSync(`${process.cwd()}/public/data/land-110m.json`, "utf8"));
const india = JSON.parse(readFileSync(`${process.cwd()}/public/data/india-50m.json`, "utf8")) as { polygons: number[][][] };

// Only the journey map is used (CareerJourney's reduced-motion and no-JS fallback).
export const VIEWS: Record<string, string> = { journey: journeySvg() };

// Static map for reduced motion: raised India, both endpoints and the illustrative route.
function journeySvg() {
  const W = 800, H = 500;
  const proj = geoEquirectangular().scale(195).center([-12, 33]).translate([W / 2, H / 2]);
  const path = geoPath(proj);
  const geom = { type: "MultiPolygon" as const, coordinates: india.polygons.map((r) => [r]) };
  const P = (lon: number, lat: number) => proj([lon, lat]) as [number, number];
  const pad = P(78.4, 17.7), gun = P(80.44, 16.31), wic = P(-97.34, 37.69), ctl = P(-8, 46);
  const dIndia = path(geom) ?? "";
  const layers = Array.from({ length: 7 }, (_, i) => `<path d="${dIndia}" transform="translate(0 ${-(i + 1)})" fill="${i < 3 ? "#17413f" : "#1E5A52"}"/>`).join("");
  const arc = `M${pad[0].toFixed(1)} ${(pad[1] - 7).toFixed(1)}Q${ctl[0].toFixed(1)} ${(ctl[1] - 100).toFixed(1)} ${wic[0].toFixed(1)} ${wic[1].toFixed(1)}`;
  const tag = (x: number, y: number, text: string, accent: string) => {
    const w = text.length * 7.4 + 18, x0 = Math.max(6, Math.min(W - w - 6, x - w / 2));
    return `<g><rect x="${x0.toFixed(1)}" y="${(y - 12).toFixed(1)}" width="${w.toFixed(1)}" height="24" rx="12" fill="rgba(12,16,24,.88)" stroke="${accent}" stroke-width="1.3"/><text x="${(x0 + 9).toFixed(1)}" y="${(y + 4.5).toFixed(1)}" fill="#F5F1E8" font-family="Inter,system-ui,sans-serif" font-size="13" font-weight="700">${text}</text></g>`;
  };
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img">
<defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#182235"/><stop offset="1" stop-color="#0C1018"/></linearGradient><linearGradient id="top" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5DD5B7"/><stop offset="1" stop-color="#2E8F7C"/></linearGradient></defs>
<rect width="${W}" height="${H}" fill="url(#bg)"/>
<path d="${path(land) ?? ""}" fill="#223553" stroke="#B8AAFF" stroke-opacity=".28" stroke-width=".8"/>
<path d="${dIndia}" transform="translate(4 5)" fill="#000" fill-opacity=".45"/>
${layers}
<path d="${dIndia}" transform="translate(0 -8)" fill="url(#top)" stroke="#B6F5E2" stroke-width="1.2"/>
<path d="${arc}" fill="none" stroke="#F5F1E8" stroke-opacity=".7" stroke-width="2" stroke-dasharray="6 7" stroke-linecap="round"/>
<circle cx="${gun[0].toFixed(1)}" cy="${(gun[1] - 8).toFixed(1)}" r="6" fill="none" stroke="#76E2C2" stroke-width="1.8"/><circle cx="${gun[0].toFixed(1)}" cy="${(gun[1] - 8).toFixed(1)}" r="3" fill="#fff"/>
${tag(gun[0] + 30, gun[1] + 24, "Guntur, Andhra Pradesh", "#76E2C2")}
<circle cx="${wic[0].toFixed(1)}" cy="${wic[1].toFixed(1)}" r="8" fill="none" stroke="#B8AAFF" stroke-width="2"/><circle cx="${wic[0].toFixed(1)}" cy="${wic[1].toFixed(1)}" r="3.5" fill="#fff"/>
${tag(wic[0] + 20, wic[1] + 30, "Wichita, United States", "#B8AAFF")}
<g transform="translate(${(wic[0] + 4).toFixed(1)} ${(wic[1] - 16).toFixed(1)}) rotate(40) scale(1.5)" fill="#F5F1E8" stroke="#0C1018" stroke-width="1" stroke-linejoin="round"><path d="M11 0L3-2-3-10-6-10-3-1.6-8-1.4-10-4.5-12-4.5-10 0-12 4.5-10 4.5-8 1.4-3 1.6-6 10-3 10 3 2Z"/></g>
</svg>`;
}
