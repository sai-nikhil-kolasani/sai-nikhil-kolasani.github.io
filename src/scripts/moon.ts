export type MoonState = { yaw: number; light: number; tint: [number, number, number] };

const VS = `attribute vec2 p; void main(){ gl_Position = vec4(p,0.,1.); }`;
const FS = `precision mediump float;
uniform vec2 res; uniform float yaw; uniform float light; uniform vec3 tint;
float h31(vec3 p){ p=fract(p*.3183099+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float vnoise(vec3 x){ vec3 i=floor(x), f=fract(x); f=f*f*(3.-2.*f);
  return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z); }
float fbm(vec3 p){ float a=.5, s=0.; for(int i=0;i<4;i++){ s+=a*vnoise(p); p*=2.03; a*=.5; } return s; }
float craters(vec3 p, float sc){
  vec3 q=p*sc, i=floor(q); float h=0.;
  for(int x=-1;x<=1;x++) for(int y=-1;y<=1;y++) for(int z=-1;z<=1;z++){
    vec3 c=i+vec3(float(x),float(y),float(z));
    vec3 o=vec3(h31(c),h31(c+7.3),h31(c+13.1));
    float r=.18+.28*h31(c+3.7);
    float d=length(q-(c+o))/r;
    float bowl=-smoothstep(1.,0.,d)*.9;
    float rim=smoothstep(.7,1.,d)*smoothstep(1.5,1.,d)*.22;
    h+=(bowl+rim)*step(.45,h31(c+21.));
  } return h; }
float height(vec3 p){ return .35*fbm(p*3.)+.45*craters(p,3.5)+.16*craters(p,8.); }
void main(){
  vec2 uv=(gl_FragCoord.xy*2.-res)/min(res.x,res.y);
  float r2=dot(uv,uv); float R=.92;
  vec3 col=vec3(0.); float a=0.;
  if(r2<R*R){
    vec3 n=vec3(uv/R, sqrt(1.-r2/(R*R)));
    float cy=cos(yaw), sy=sin(yaw);
    vec3 p=vec3(cy*n.x+sy*n.z, n.y, -sy*n.x+cy*n.z);
    float e=.012; float h0=height(p);
    vec3 g=vec3(height(p+vec3(e,0,0))-h0,height(p+vec3(0,e,0))-h0,height(p+vec3(0,0,e))-h0)/e;
    g-=p*dot(g,p);
    vec3 pn=normalize(p-g*.05);
    vec3 nn=normalize(n+(vec3(cy*(pn.x-p.x)-sy*(pn.z-p.z),pn.y-p.y,sy*(pn.x-p.x)+cy*(pn.z-p.z)))*.8);
    vec3 L=normalize(vec3(sin(light)*.95,.28,cos(light)*.95+.12));
    float d=max(dot(nn,L),0.);
    float mare=smoothstep(.45,.62,fbm(p*1.7+3.));
    vec3 alb=mix(vec3(.80,.78,.74),vec3(.38,.38,.42),mare*.95)*(.85+.3*fbm(p*14.));
    float rim=pow(1.-n.z,3.);
    col=alb*(d*1.15+.035)+tint*(rim*.5*(.25+d))+tint*.05;
    a=smoothstep(R,R-.012,sqrt(r2));
  }
  float glow=exp(-3.2*max(sqrt(r2)-R,0.))*.22*step(R,sqrt(r2));
  col+=tint*glow; a=max(a,glow);
  gl_FragColor=vec4(col,a);
}`;

export function startMoon(canvas: HTMLCanvasElement, state: MoonState) {
  const gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: false, antialias: false }) as WebGLRenderingContext | null;
  if (!gl) return null;
  const sh = (t: number, s: string) => { const o = gl.createShader(t)!; gl.shaderSource(o, s); gl.compileShader(o); return gl.getShaderParameter(o, gl.COMPILE_STATUS) ? o : null; };
  const vs = sh(gl.VERTEX_SHADER, VS), fs = sh(gl.FRAGMENT_SHADER, FS);
  if (!vs || !fs) return null;
  const pr = gl.createProgram()!; gl.attachShader(pr, vs); gl.attachShader(pr, fs); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
  gl.useProgram(pr);
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(pr, "p"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const u = (n: string) => gl.getUniformLocation(pr, n);
  let raf = 0;
  const draw = () => {
    raf = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, canvas.clientWidth < 500 ? 1.5 : 2);
    const w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(u("res"), w, h); gl.uniform1f(u("yaw"), state.yaw); gl.uniform1f(u("light"), state.light);
    gl.uniform3f(u("tint"), ...state.tint);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  return {
    render() { if (!raf) raf = requestAnimationFrame(draw); },
    destroy() { if (raf) cancelAnimationFrame(raf); gl.getExtension("WEBGL_lose_context")?.loseContext(); },
  };
}
