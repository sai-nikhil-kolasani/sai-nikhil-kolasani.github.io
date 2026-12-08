import { readFileSync } from "node:fs";
import { geoOrthographic, geoPath, geoDistance } from "d3-geo";
import { CHAPTER_VIEWS, INDIA, USA, NODES, ROUTES, OVERVIEW, slerp } from "./geo";

const land = JSON.parse(readFileSync(`${process.cwd()}/public/data/land-110m.json`, "utf8"));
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
  journey: globeSvg(OVERVIEW, { journey: true }),
};
