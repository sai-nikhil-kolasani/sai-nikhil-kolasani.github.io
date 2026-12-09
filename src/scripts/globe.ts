export type View = { lon: number; lat: number; zoom: number };
export type Projected = { x: number; y: number; z: number; visible: boolean };
export type Globe = {
  view: View;
  w: number; h: number; radius: number;
  setView(v: Partial<View>): void;
  render(): void;
  project(lat: number, lon: number, h?: number): Projected;
  rot(v: [number, number, number]): [number, number, number];
  onDraw(cb: (ctx: CanvasRenderingContext2D, g: Globe) => void): void;
  destroy(): void;
};

const rad = Math.PI / 180;
const BASE_R = 0.86;
const VS = `attribute vec2 p; void main(){ gl_Position = vec4(p,0.,1.); }`;
const FS = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform sampler2D land; uniform vec2 res; uniform float lon0, lat0, R;
const vec3 L = vec3(-0.62, 0.30, 0.72);
float h31(vec3 p){ p=fract(p*.3183099+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float vn(vec3 x){ vec3 i=floor(x), f=fract(x); f=f*f*(3.-2.*f);
  return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z); }
float fbm(vec3 p){ float a=.5,s=0.; for(int i=0;i<4;i++){ s+=a*vn(p); p*=2.02; a*=.5; } return s; }
void main(){
  vec2 q=(gl_FragCoord.xy*2.-res)/min(res.x,res.y)/R;
  float r=length(q);
  vec3 Ln=normalize(L);
  vec3 col=vec3(0.); float a=0.;
  if(r<1.){
    vec3 n=vec3(q,sqrt(1.-r*r));
    float c=cos(lat0), s=sin(lat0);
    float y1=n.y*c+n.z*s, z1=-n.y*s+n.z*c;
    float cl=cos(lon0), sl=sin(lon0);
    vec3 w=vec3(n.x*cl+z1*sl, y1, -n.x*sl+z1*cl);
    vec2 uv=vec2(atan(w.x,w.z)/6.2831853+.5, .5+asin(clamp(w.y,-1.,1.))/3.14159265);
    float lm=smoothstep(.44,.56,texture2D(land,uv).r);
    float blur=(texture2D(land,uv+vec2(.003,0.)).r+texture2D(land,uv-vec2(.003,0.)).r+texture2D(land,uv+vec2(0.,.0055)).r+texture2D(land,uv-vec2(0.,.0055)).r)*.25;
    float lat=abs(w.y);
    float n1=fbm(w*7.), n2=fbm(w*3.+4.);
    float desert=smoothstep(.12,.45,lat)*(1.-smoothstep(.45,.62,lat))*smoothstep(.45,.7,n2);
    vec3 green=mix(vec3(.13,.34,.17),vec3(.26,.42,.2),n1);
    vec3 tan=mix(vec3(.60,.50,.30),vec3(.72,.60,.38),n1);
    vec3 landc=mix(green,tan,desert);
    landc=mix(landc,vec3(.9,.93,.96),smoothstep(.86,.93,lat));
    vec3 deep=mix(vec3(.02,.12,.30),vec3(.04,.22,.46),n2*.6);
    vec3 shallow=vec3(.10,.46,.62);
    vec3 ocean=mix(deep,shallow,smoothstep(.1,.7,blur)*(1.-lm)*.55);
    vec3 surf=mix(ocean,landc,lm);
    float cloud=smoothstep(.6,.8,fbm(w*3.4+vec3(1.7,0.,3.1)))*.42;
    float d=dot(n,Ln);
    float day=smoothstep(-.10,.22,d);
    vec3 R_=reflect(-Ln,n);
    float spec=pow(max(R_.z,0.),48.)*(1.-lm)*day*.7;
    vec3 lit=surf*(.12+1.0*max(d,0.))+spec*vec3(.9,.95,1.);
    lit=mix(lit,vec3(1.)*(.15+max(d,0.)),cloud*smoothstep(-.1,.3,d));
    float twi=exp(-pow(d/.14,2.));
    lit+=vec3(.55,.28,.12)*twi*.16*(lm*.6+.4);
    vec3 night=surf*vec3(.035,.05,.11)+vec3(.012,.02,.05);
    float lights=lm*smoothstep(.66,.8,fbm(w*38.))*smoothstep(.1,.5,desert*-1.+1.)*(1.-smoothstep(.62,.86,lat));
    night+=vec3(1.,.72,.38)*lights*.55;
    night=mix(night,night+vec3(.05,.07,.12),cloud);
    col=mix(night,lit,day);
    float rim=pow(1.-n.z,3.2);
    col+=vec3(.30,.58,1.)*rim*(.12+.85*smoothstep(-.35,.5,d));
    a=smoothstep(1.,.994,r);
  } else {
    float g=exp(-(r-1.)*20.)*.5;
    float side=smoothstep(-.55,.7,dot(normalize(q),normalize(Ln.xy)));
    col=vec3(.28,.55,1.)*g*(.25+.9*side); a=g*(.25+.9*side);
  }
  gl_FragColor=vec4(col,a);
}`;

export async function createGlobe(host: HTMLElement, initial: View, landUrl: string): Promise<Globe | null> {
  const glc = document.createElement("canvas"), ov = document.createElement("canvas");
  for (const c of [glc, ov]) { c.setAttribute("aria-hidden", "true"); c.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block;"; host.append(c); }
  const gl = glc.getContext("webgl", { alpha: true, premultipliedAlpha: false, antialias: false }) as WebGLRenderingContext | null;
  if (!gl) { glc.remove(); ov.remove(); return null; }
  const sh = (t: number, s: string) => { const o = gl.createShader(t)!; gl.shaderSource(o, s); gl.compileShader(o); return gl.getShaderParameter(o, gl.COMPILE_STATUS) ? o : null; };
  const vs = sh(gl.VERTEX_SHADER, VS), fs = sh(gl.FRAGMENT_SHADER, FS);
  const fail = () => { glc.remove(); ov.remove(); return null; };
  if (!vs || !fs) return fail();
  const pr = gl.createProgram()!; gl.attachShader(pr, vs); gl.attachShader(pr, fs); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return fail();

  // Land mask drawn from locally hosted Natural Earth 110m coastlines.
  let geo: { geometries: { type: string; coordinates: number[][][] | number[][][][] }[] };
  try { geo = await (await fetch(landUrl)).json(); } catch { return fail(); }
  const W = 2048, H = 1024, tc = document.createElement("canvas"); tc.width = W; tc.height = H;
  const t2 = tc.getContext("2d")!; t2.fillStyle = "#000"; t2.fillRect(0, 0, W, H); t2.fillStyle = "#fff";
  const ring = (r: number[][]) => { r.forEach(([lo, la], i) => { const x = (lo + 180) / 360 * W, y = (90 - la) / 180 * H; i ? t2.lineTo(x, y) : t2.moveTo(x, y); }); t2.closePath(); };
  for (const g of geo.geometries) {
    const polys = (g.type === "Polygon" ? [g.coordinates] : g.coordinates) as number[][][][];
    for (const p of polys) { t2.beginPath(); p.forEach(ring); t2.fill("evenodd"); }
  }
  gl.useProgram(pr);
  const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, tc);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(pr, "p"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = (n: string) => gl.getUniformLocation(pr, n);
  const octx = ov.getContext("2d")!;
  const draws: ((c: CanvasRenderingContext2D, g: Globe) => void)[] = [];
  let raf = 0;

  const g: Globe = {
    view: { ...initial }, w: 0, h: 0, radius: 0,
    setView(v) { Object.assign(g.view, v); },
    project(lat, lon, h = 0) {
      const v = g.view, k = 1 + h, la = lat * rad, lo = lon * rad;
      const wx = Math.cos(la) * Math.sin(lo) * k, wy = Math.sin(la) * k, wz = Math.cos(la) * Math.cos(lo) * k;
      const cl = Math.cos(v.lon * rad), sl = Math.sin(v.lon * rad), c = Math.cos(v.lat * rad), s = Math.sin(v.lat * rad);
      const x1 = wx * cl - wz * sl, z1 = wx * sl + wz * cl;
      const y2 = wy * c - z1 * s, z2 = wy * s + z1 * c;
      return { x: g.w / 2 + x1 * g.radius, y: g.h / 2 - y2 * g.radius, z: z2, visible: z2 > 0 };
    },
    rot(v) {
      const w = g.view, cl = Math.cos(w.lon * rad), sl = Math.sin(w.lon * rad), c = Math.cos(w.lat * rad), s = Math.sin(w.lat * rad);
      const x1 = v[0] * cl - v[2] * sl, z1 = v[0] * sl + v[2] * cl;
      return [x1, v[1] * c - z1 * s, v[1] * s + z1 * c];
    },
    onDraw(cb) { draws.push(cb); },
    render() { if (!raf) raf = requestAnimationFrame(frame); },
    destroy() { if (raf) cancelAnimationFrame(raf); gl.getExtension("WEBGL_lose_context")?.loseContext(); glc.remove(); ov.remove(); },
  };
  function frame() {
    raf = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, host.clientWidth < 500 ? 1.5 : 2);
    const cw = host.clientWidth, ch = host.clientHeight;
    if (!cw || !ch) return;
    const pw = Math.round(cw * dpr), ph = Math.round(ch * dpr);
    if (glc.width !== pw || glc.height !== ph) { glc.width = ov.width = pw; glc.height = ov.height = ph; }
    g.w = cw; g.h = ch; g.radius = BASE_R * g.view.zoom * Math.min(cw, ch) / 2;
    gl.viewport(0, 0, pw, ph); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(U("res"), pw, ph); gl.uniform1f(U("lon0"), g.view.lon * rad); gl.uniform1f(U("lat0"), g.view.lat * rad); gl.uniform1f(U("R"), BASE_R * g.view.zoom);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    octx.setTransform(dpr, 0, 0, dpr, 0, 0); octx.clearRect(0, 0, cw, ch);
    draws.forEach((d) => d(octx, g));
  }
  new ResizeObserver(() => g.render()).observe(host);
  g.render();
  return g;
}

export function pill(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, alpha: number, accent: string, side: "left" | "right" | "center" = "right") {
  ctx.save(); ctx.globalAlpha = alpha;
  ctx.font = "700 13px Inter, system-ui, sans-serif"; ctx.textBaseline = "middle";
  const w = ctx.measureText(text).width + 18, h = 24;
  if (side === "left") x -= w;
  if (side === "center") x = Math.max(4, Math.min(ctx.canvas.clientWidth - w - 4, x - w / 2));
  ctx.fillStyle = "rgba(12,16,24,.82)"; ctx.strokeStyle = accent; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.roundRect(x, y - h / 2, w, h, 12); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#F5F1E8"; ctx.fillText(text, x + 9, y + .5); ctx.restore();
}

export function dot(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string, glow: number) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r * glow);
  g.addColorStop(0, color); g.addColorStop(.35, color.replace(/[\d.]+\)$/, ".35)")); g.addColorStop(1, color.replace(/[\d.]+\)$/, "0)"));
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * glow, 0, 7); ctx.fill();
  ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
}

