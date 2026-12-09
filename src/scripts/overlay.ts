import { slerp, type LL } from "../geo";
import type { Globe } from "./globe";

export function arcAt(a: LL, b: LL, s: number, lift: number) {
  const p = slerp(a, b, s);
  return { lat: p.lat, lon: p.lon, h: lift * Math.pow(Math.sin(Math.PI * s), 0.7) };
}

export function strokeArc(ctx: CanvasRenderingContext2D, g: Globe, a: LL, b: LL, s0: number, s1: number, lift: number, steps = 48) {
  let pen = false;
  ctx.beginPath();
  for (let i = 0; i <= steps; i++) {
    const p = arcAt(a, b, s0 + ((s1 - s0) * i) / steps, lift);
    const q = g.project(p.lat, p.lon, p.h);
    if (q.visible) { pen ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y); pen = true; } else pen = false;
  }
  ctx.stroke();
}

export function drawPlane(ctx: CanvasRenderingContext2D, x: number, y: number, angle: number, scale: number) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(angle); ctx.scale(scale, scale);
  ctx.fillStyle = "#F5F1E8"; ctx.strokeStyle = "rgba(12,16,24,.9)"; ctx.lineWidth = 1.2; ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(11, 0); ctx.lineTo(3, -2); ctx.lineTo(-3, -10); ctx.lineTo(-6, -10); ctx.lineTo(-3, -1.6);
  ctx.lineTo(-8, -1.4); ctx.lineTo(-10, -4.5); ctx.lineTo(-12, -4.5); ctx.lineTo(-10, 0);
  ctx.lineTo(-12, 4.5); ctx.lineTo(-10, 4.5); ctx.lineTo(-8, 1.4); ctx.lineTo(-3, 1.6);
  ctx.lineTo(-6, 10); ctx.lineTo(-3, 10); ctx.lineTo(3, 2); ctx.closePath();
  ctx.fill(); ctx.stroke(); ctx.restore();
}
