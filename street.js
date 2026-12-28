// Ảnh đường phố thật dựng thành 3D ở đầu trang: WebGL dò tia qua bản đồ chiều sâu, máy quay trôi nhẹ và theo con trỏ.
// Không có WebGL thì CSS vẫn hiện ảnh tĩnh ở cùng khung hình.

const PHOTO = 'img/tokyo-tram.webp', DEPTH = 'img/tokyo-tram-depth.webp'; // depth: R độ gần, G bầu trời, B chỗ phát sáng
const RATIO = 1920 / 1272;
const LIGHT = { // [đêm, đèn, màu phủ, trời trên, trời dưới, mức thay trời]
  morning: [0, 0, [1.10, 1.01, 0.90], [0.56, 0.76, 0.90], [1.00, 0.85, 0.66], 0.65],
  day: [0, 0, [1.06, 1.06, 1.06], [0.36, 0.64, 0.92], [0.78, 0.90, 0.98], 0.45],
  dusk: [0.38, 0.75, [1.14, 0.84, 0.72], [0.30, 0.27, 0.50], [1.00, 0.56, 0.34], 0.95],
  night: [1, 1, [0.62, 0.78, 1.12], [0.02, 0.05, 0.13], [0.13, 0.20, 0.38], 1],
};
const FALLING = { winter: [1, 1, 1], spring: [1, 0.72, 0.82], autumn: [0.93, 0.45, 0.18] }; // mùa hè không có

const QUAD = 'attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x,-a.y)*.5+.5;gl_Position=vec4(a,0.,1.);}';
const SCENE = `precision highp float;
varying vec2 v;uniform sampler2D photo,map;uniform vec4 crop;uniform vec3 cam;uniform float t,night,lamp,skyMix;uniform vec3 tint,sky1,sky2;
const vec2 VP=vec2(.36,.60);
vec2 off(float d){return cam.xy*(d-.22)-(crop.xy+v*crop.zw-VP)*cam.z*d;}
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){
  vec2 p=crop.xy+v*crop.zw,s=p;float d=1.,hit=0.,last=1.,lastGap=1.;
  for(int i=0;i<28;i++){d=1.-float(i)/27.;s=p+off(d);float gap=d-texture2D(map,s).r;if(gap<=0.){float k=lastGap/(lastGap-gap+1e-4);d=mix(last,d,k);break;}last=d;lastGap=gap;}
  s=clamp(p+off(d),.002,.998);
  vec3 m=texture2D(map,s).rgb,c=texture2D(photo,s).rgb;float l=dot(c,vec3(.3,.59,.11));
  vec3 lit=c*tint;
  vec3 dark=mix(vec3(l),c,.85)*tint*(.20+.42*l);
  lit=mix(lit,dark,night);
  float up=clamp(s.y/.55,0.,1.);
  vec3 sky=mix(sky1,sky2,up*up);
  float cloud=smoothstep(.48,.85,n(s*vec2(5.,11.)+vec2(t*.035,0.))*.65+n(s*vec2(13.,27.)+vec2(t*.06,3.))*.35);
  sky=mix(sky,mix(vec3(1.,.97,.93),sky2*1.35,night),cloud*mix(.55,.4,night));
  vec2 g=floor(s*vec2(170.,113.));float star=step(.991,h(g))*smoothstep(.45,.05,length(fract(s*vec2(170.,113.))-.5));
  sky+=star*night*(1.-cloud)*(1.-up)*(.6+.4*sin(t*1.7+h(g+4.)*40.));
  lit=mix(lit,sky*mix(.8+.25*l,1.,night),m.g*skyMix);
  lit+=m.b*lamp*(vec3(1.,.74,.40)*(.28+1.15*l));
  float asp=${RATIO.toFixed(4)};
  for(int i=0;i<2;i++){
    vec2 q=i==0?vec2(.7206,.7387):vec2(.8469,.7340);vec2 r=(s-q)*vec2(asp,1.);float e=dot(r,r);
    lit+=lamp*vec3(1.,.86,.62)*(.75*exp(-e*1500.)+.20*exp(-e*70.)+.10*exp(-abs(r.y)*150.-abs(r.x)*9.));
  }
  vec2 road=(s-vec2(.72,.93))*vec2(1.6,4.5);lit+=lamp*night*vec3(1.,.8,.5)*l*.55*exp(-dot(road,road)*2.2)*step(m.r,.95);
  lit=mix(lit,mix(sky2,vec3(.75,.82,.88),1.-night)*mix(1.,.7,night),(1.-m.g)*smoothstep(.16,.0,m.r)*.22);
  gl_FragColor=vec4(lit,1.);
}`;
const DOTS = `attribute vec4 a;uniform float t,scale,wide;uniform vec3 cam;varying float turn,alpha;
void main(){float z=.35+a.z*.65;float y=fract(a.y+t*(.018+.03*z));float x=fract(a.x+t*.008*z+.02*sin(t*.7+a.w*30.)+cam.x*z*2.);
gl_Position=vec4(x*2.-1.,1.1-y*2.2,0.,1.);gl_PointSize=scale*(4.+9.*z*z);turn=t*(.5+a.w)+a.w*20.;alpha=.30+.6*z;}`;
const DOT = `precision mediump float;varying float turn,alpha;uniform vec3 color;uniform float flat_;uniform float dim;
void main(){vec2 p=gl_PointCoord-.5;p=mat2(cos(turn),-sin(turn),sin(turn),cos(turn))*p;p.y*=1.+flat_*(.8+.7*abs(sin(turn*1.3)));float k=smoothstep(.5,mix(.05,.40,flat_),length(p));gl_FragColor=vec4(color*dim,1.)*k*alpha;}`;

const calm = matchMedia('(prefers-reduced-motion: reduce)');
const canvas = document.createElement('canvas');
canvas.setAttribute('aria-hidden', 'true');
let gl, scene, dots, ready = false, frame = 0, visible = true, look = LIGHT.day, fall = null;
let clock = 0, before = 0;
const aim = { x: 0, y: 0 }, at = { x: 0, y: 0 };

function program(vs, fs) {
  const p = gl.createProgram();
  for (const [type, code] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
    const s = gl.createShader(type);
    gl.shaderSource(s, code); gl.compileShader(s); gl.attachShader(p, s);
  }
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || 'shader');
  const u = {};
  for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) - 1; i >= 0; i--) { const { name } = gl.getActiveUniform(p, i); u[name] = gl.getUniformLocation(p, name); }
  return { p, u, a: gl.getAttribLocation(p, 'a') };
}
function buffer(values) {
  const b = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(values), gl.STATIC_DRAW);
  return b;
}
async function texture(unit, src) {
  const img = new Image();
  img.src = src;
  await img.decode();
  gl.activeTexture(gl.TEXTURE0 + unit);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
  for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
}

let starting;
async function start() {
  gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
  if (!gl) throw new Error('webgl');
  scene = { ...program(QUAD, SCENE), b: buffer([-1, -1, 3, -1, -1, 3]) };
  dots = { ...program(DOTS, DOT), b: buffer(Array.from({ length: 46 * 4 }, Math.random)) };
  await Promise.all([texture(0, PHOTO), texture(1, DEPTH)]);
  ready = true;
}

function draw() {
  const box = canvas.parentElement;
  if (!box) return;
  const ratio = Math.min(devicePixelRatio || 1, 1.5);
  const w = Math.round(box.clientWidth * ratio), h = Math.round(box.clientHeight * ratio);
  if (!w || !h) return;
  if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
  // Cùng cách cắt với background-size: cover; background-position: 88% 52% trong CSS.
  const a = w / h, cw = Math.min(1, a / RATIO), ch = Math.min(1, RATIO / a);
  const zoom = 0.95, crop = [(1 - cw) * 0.88 + cw * (1 - zoom) / 2, (1 - ch) * 0.52 + ch * (1 - zoom) / 2, cw * zoom, ch * zoom];
  const still = calm.matches, t = clock;
  const cam = still ? [0, 0, 0] : [0.020 * Math.sin(t * 0.32) + at.x * 0.022, 0.006 * Math.sin(t * 0.23 + 1) + at.y * 0.010, 0.055 - 0.055 * Math.cos(t * 0.21)];
  const [night, lamp, tint, sky1, sky2, skyMix] = look;

  gl.viewport(0, 0, w, h);
  gl.disable(gl.BLEND);
  gl.useProgram(scene.p);
  gl.bindBuffer(gl.ARRAY_BUFFER, scene.b);
  gl.enableVertexAttribArray(scene.a);
  gl.vertexAttribPointer(scene.a, 2, gl.FLOAT, false, 0, 0);
  const u = scene.u;
  gl.uniform1i(u.photo, 0); gl.uniform1i(u.map, 1);
  gl.uniform4fv(u.crop, crop); gl.uniform3fv(u.cam, cam); gl.uniform1f(u.t, t);
  gl.uniform1f(u.night, night); gl.uniform1f(u.lamp, lamp); gl.uniform1f(u.skyMix, skyMix);
  gl.uniform3fv(u.tint, tint); gl.uniform3fv(u.sky1, sky1); gl.uniform3fv(u.sky2, sky2);
  gl.drawArrays(gl.TRIANGLES, 0, 3);

  if (!fall || still) return;
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.useProgram(dots.p);
  gl.bindBuffer(gl.ARRAY_BUFFER, dots.b);
  gl.enableVertexAttribArray(dots.a);
  gl.vertexAttribPointer(dots.a, 4, gl.FLOAT, false, 0, 0);
  gl.uniform1f(dots.u.t, t); gl.uniform1f(dots.u.scale, ratio); gl.uniform3fv(dots.u.cam, cam);
  gl.uniform3fv(dots.u.color, fall); gl.uniform1f(dots.u.flat_, fall === FALLING.winter ? 0 : 1); gl.uniform1f(dots.u.dim, 1 - night * 0.3);
  gl.drawArrays(gl.POINTS, 0, 46);
}

function loop(now) {
  frame = 0;
  if (!canvas.isConnected || document.hidden || !visible) return;
  const dt = Math.min(0.05, (now - before) / 1000 || 0);
  before = now;
  clock += dt;
  const ease = 1 - Math.exp(-dt * 3);
  at.x += (aim.x - at.x) * ease; at.y += (aim.y - at.y) * ease;
  draw();
  if (!calm.matches) frame = requestAnimationFrame(loop);
}
function wake() { if (ready && !frame) { before = performance.now(); frame = requestAnimationFrame(loop); } }

new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) wake(); }).observe(canvas);
new ResizeObserver(wake).observe(canvas);
document.addEventListener('visibilitychange', wake);
calm.addEventListener('change', wake);
addEventListener('pointermove', (e) => {
  if (e.pointerType !== 'mouse') return;
  aim.x = (e.clientX / innerWidth) * 2 - 1; aim.y = (e.clientY / innerHeight) * 2 - 1;
}, { passive: true });
canvas.addEventListener('webglcontextlost', () => { ready = false; canvas.remove(); });

/** Gắn cảnh vào khung. Dùng lại một canvas nên vẽ lại trang không bị nháy. */
export async function mountStreet(box, { time, season }) {
  if (!box) return;
  look = LIGHT[time];
  fall = FALLING[season] ?? null;
  try {
    await (starting ??= start());
    if (!ready || !box.isConnected) return;
    box.append(canvas);
    draw();
    canvas.classList.add('on');
    wake();
  } catch { /* giữ ảnh tĩnh */ }
}
