import { readFileSync } from "node:fs";
import { geoOrthographic, geoEquirectangular, geoPath, geoDistance } from "d3-geo";
import { CHAPTER_VIEWS, INDIA, USA, NODES, ROUTES, OVERVIEW, slerp } from "./geo";
import { LANDMARKS } from "./landmarks";

const land = JSON.parse(readFileSync(`${process.cwd()}/public/data/land-110m.json`, "utf8"));
const india = JSON.parse(readFileSync(`${process.cwd()}/public/data/india-50m.json`, "utf8")) as { polygons: number[][][] };
const S = 640, C = S / 2, R = 0.86 * C;

const label = (x: number, y: number, text: string, accent: string, left: boolean) => {
  const w = text.length * 7.4 + 18;
  const x0 = left ? x - 16 - w : x + 16;
  return `<g><rect x="${x0.toFixed(1)}" y="${(y - 30).toFixed(1)}" width="${w.toFixed(1)}" height="24" rx="12" fill="rgba(12,16,24,.82)" stroke="${accent}" stroke-width="1.2"/><text x="${(x0 + 9).toFixed(1)}" y="${(y - 14).toFixed(1)}" fill="#F5F1E8" font-family="Inter,system-ui,sans-serif" font-size="13" font-weight="700">${text}</text></g>`;
};

export function globeSvg(view: { lat: number; lon: number; zoom: number }, opts: { network?: boolean; journey?: boolean; focus?: "india" | "usa" | null } = {}) {
  const r = R * view.zoom;
  const proj = geoOrthographic().rotate([-view.lon, -view.lat]).scale(r).translate([C, C]).clipAngle(90).precision(0.3);
  const path = geoPath(proj);
  const center: [number, number] = [view.lon, view.lat];
  const vis = (p: { lat: number; lon: number }) => geoDistance([p.lon, p.lat], center) < 1.42;
  const pt = (p: { lat: number; lon: number }) => proj([p.lon, p.lat]) as [number, number];
  const line = (a: { lat: number; lon: number }, b: { lat: number; lon: number }) => ({ type: "LineString" as const, coordinates: [[a.lon, a.lat], [b.lon, b.lat]] });

  const lx = C - 0.48 * r, ly = C - 0.2 * r;
  let out = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${S} ${S}" role="img">
<defs>
<radialGradient id="o" cx="${lx}" cy="${ly}" r="${r * 1.6}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#2f8fd0"/><stop offset=".45" stop-color="#11508f"/><stop offset="1" stop-color="#061b3d"/></radialGradient>
<radialGradient id="s" cx="${lx}" cy="${ly}" r="${r * 1.55}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset=".5" stop-color="#030812" stop-opacity=".05"/><stop offset=".78" stop-color="#030812" stop-opacity=".72"/><stop offset="1" stop-color="#02040e" stop-opacity=".94"/></radialGradient>
<radialGradient id="a" cx="${C}" cy="${C}" r="${r * 1.14}" gradientUnits="userSpaceOnUse"><stop offset=".86" stop-color="#6fb2ff" stop-opacity="0"/><stop offset=".88" stop-color="#6fb2ff" stop-opacity=".6"/><stop offset="1" stop-color="#6fb2ff" stop-opacity="0"/></radialGradient>
<radialGradient id="rim" cx="${lx}" cy="${ly}" r="${r * 1.2}" gradientUnits="userSpaceOnUse"><stop offset=".8" stop-color="#7fbcff" stop-opacity="0"/><stop offset="1" stop-color="#7fbcff" stop-opacity=".45"/></radialGradient>
<clipPath id="c"><circle cx="${C}" cy="${C}" r="${r}"/></clipPath>
</defs>
<circle cx="${C}" cy="${C}" r="${r * 1.14}" fill="url(#a)"/>
<circle cx="${C}" cy="${C}" r="${r}" fill="url(#o)"/>
<g clip-path="url(#c)"><path d="${path(land)}" fill="#4d8c55" stroke="#9fd0a0" stroke-opacity=".5" stroke-width=".6"/>
<circle cx="${C}" cy="${C}" r="${r}" fill="url(#s)"/><circle cx="${C}" cy="${C}" r="${r}" fill="url(#rim)"/></g>`;

  const routes: [typeof NODES[0], typeof NODES[0]][] = opts.network ? ROUTES.map(([i, j]) => [NODES[i], NODES[j]]) : [];
  if (routes.length) {
    out += `<g fill="none" stroke="#76E2C2" stroke-opacity=".5" stroke-width="1.2" stroke-linecap="round">`;
    for (const [a, b] of routes) out += `<path d="${path(line(a, b)) ?? ""}"/>`;
    out += `</g><g fill="#76E2C2">`;
    NODES.slice(2).forEach((n) => { if (geoDistance([n.lon, n.lat], center) < 1.45) { const [x, y] = pt(n); out += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.4"/>`; } });
    out += `</g>`;
  }
  if (opts.journey) {
    out += `<path d="${path(line(INDIA, USA)) ?? ""}" fill="none" stroke="#76E2C2" stroke-width="2" stroke-dasharray="2 7" stroke-linecap="round"/>`;
  }
  const marks: [typeof INDIA, string, string][] = [[INDIA, "#76E2C2", "india"], [USA, "#B8AAFF", "usa"]];
  for (const [m, accent, key] of marks) {
    if (geoDistance([m.lon, m.lat], center) > 1.4) continue;
    const [x, y] = pt(m); const hi = opts.focus === key;
    out += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${hi ? 13 : 9}" fill="none" stroke="${accent}" stroke-width="${hi ? 2 : 1.4}"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${hi ? 5 : 4}" fill="#fff"/>`;
    out += label(x, y - 2, m.name, accent, x > C + r * 0.2);
  }
  if (!opts.journey) {
    const placed: [number, number][] = [];
    for (const m of LANDMARKS) {
      if (geoDistance([m.lon, m.lat], center) > 1.3) continue;
      const [x, y] = pt(m);
      out += `<g><ellipse cx="${x.toFixed(1)}" cy="${(y + 3).toFixed(1)}" rx="13" ry="6" fill="#F5F1E8" fill-opacity=".25"/><path d="M${(x - 9).toFixed(1)} ${(y + 4).toFixed(1)}h18l-3-9h-4l-2-8-2 8h-4z" fill="#F5F1E8" stroke="#0C1018" stroke-width="1" stroke-linejoin="round"/></g>`;
      const text = m.name, w = text.length * 6.6 + 14;
      let lx = Math.max(6, Math.min(S - w - 6, x - w / 2)), ly = y - 20;
      while (placed.some(([px, py]) => Math.abs(px - lx) < w && Math.abs(py - ly) < 18)) ly -= 20;
      placed.push([lx, ly]);
      out += `<g><rect x="${lx.toFixed(1)}" y="${(ly - 15).toFixed(1)}" width="${w.toFixed(1)}" height="20" rx="10" fill="rgba(12,16,24,.85)" stroke="#F5F1E8" stroke-opacity=".7"/><text x="${(lx + 7).toFixed(1)}" y="${(ly - 1).toFixed(1)}" fill="#F5F1E8" font-family="Inter,system-ui,sans-serif" font-size="11.5" font-weight="600">${text}</text></g>`;
    }
  }
  if (opts.journey) {
    const [x, y] = pt(USA); const [x0, y0] = pt(slerp(INDIA, USA, 0.93));
    const ang = (Math.atan2(y - y0, x - x0) * 180) / Math.PI;
    out += `<g transform="translate(${x.toFixed(1)} ${(y - 2).toFixed(1)}) rotate(${ang.toFixed(1)}) scale(1.5)" fill="#F5F1E8" stroke="#0C1018" stroke-width="1" stroke-linejoin="round"><path d="M11 0L3-2-3-10-6-10-3-1.6-8-1.4-10-4.5-12-4.5-10 0-12 4.5-10 4.5-8 1.4-3 1.6-6 10-3 10 3 2Z"/></g>`;
  }
  return out + `</svg>`;
}

export const VIEWS: Record<string, string> = {
  about: globeSvg(CHAPTER_VIEWS[0], { focus: "india" }),
  experience: globeSvg(CHAPTER_VIEWS[1], { focus: "usa" }),
  work: globeSvg(CHAPTER_VIEWS[2], { network: true }),
  contact: globeSvg(CHAPTER_VIEWS[3], { network: true }),
  journey: journeySvg(),
};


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
