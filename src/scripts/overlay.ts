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
