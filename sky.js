// Nền theo mùa phía sau mọi trang: trời chuyển màu, núi mờ trong sương và ít hạt rơi trong không gian 3D thật.
// Không có WebGL thì còn màu nền phẳng của CSS. Bật "giảm chuyển động" thì đứng yên.
import { program, buffer } from './gl.js';

const hex = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16) / 255);
// [trời trên, trời dưới, núi xa, núi gần, ba màu hạt], bản sáng rồi bản tối
const LOOK = {
  winter: [['#c6d9e8', '#eff6fa', '#d5e3ed', '#fbfdfe', '#ffffff', '#ffffff', '#f4faff'], ['#0b1520', '#13263a', '#172b3e', '#1f374c', '#dfeaf5', '#ffffff', '#c9dcee']],
  spring: [['#f9e3ea', '#fdf8f5', '#f6dde4', '#eef0df', '#f5a9bf', '#fac3d2', '#f8b6c6'], ['#17131f', '#241b2b', '#2b2032', '#34283a', '#e79ab2', '#f0b6c8', '#d98aa5']],
  summer: [['#bfe1ec', '#f0f9f6', '#cfe9e2', '#bfe1d3', '#ffffff', '#e3f7ff', '#fff4fb'], ['#06151b', '#0d2628', '#102c2d', '#153735', '#e9f58a', '#d3ef7a', '#fff3a0']],
  autumn: [['#f6e6d2', '#fdf9f2', '#f2dcc0', '#ebcba8', '#d65f3a', '#e4933f', '#d9ae48'], ['#18110d', '#271a13', '#302017', '#3b281b', '#cf5f3b', '#dd8f45', '#c79c42']],
};
const SHAPE = { winter: 0, spring: 1, autumn: 2, summer: 3 }; // hè: 3 bong bóng, 4 đom đóm khi nền tối
const COUNT = 44;

const BACK_V = 'attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}';
const BACK_F = `precision highp float;varying vec2 v;uniform vec3 top,low,far_,near_;uniform vec2 eye;uniform float asp,t;
float ridge(float x,float s){return sin(x*1.7+s)*.5+sin(x*3.1+s*2.3)*.26+sin(x*6.7+s*1.1)*.09;}
void main(){
  float x=v.x*asp;vec3 c=mix(low,top,smoothstep(.05,1.,v.y));
  float soft=.012;
  for(int i=0;i<3;i++){float k=float(i);float h=.235-k*.065+ridge(x*(.9-k*.17)+eye.x*(.05+k*.05),k*2.7+1.)*(.050-k*.008)+eye.y*(.010+k*.012);
    vec3 m=mix(far_,near_,k*.5);float d=smoothstep(h+soft,h-soft,v.y);
    float mist=smoothstep(h-.17,h,v.y);c=mix(c,mix(low,m,.25+.75*mist),d*.85);}
  c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;
  gl_FragColor=vec4(c,1.);
}`;
const BIT_V = `attribute vec2 q;attribute vec4 r;uniform float t,asp,shape,scroll,show;uniform vec2 eye;uniform vec3 c1,c2,c3;
varying vec2 v;varying vec3 col;varying float alpha,blur,seed;
void main(){
  float z=mix(1.5,6.,r.z),hh=z*1.25,hw=z*asp*.62+.6,k=r.w;
  float spd=shape<.5?mix(.13,.24,k):shape<2.5?mix(.15,.25,k):shape<3.5?-mix(.06,.12,k):0.;
  float x=r.x*2.*hw+t*(shape<.5?.03:shape<2.5?.09:.02),y=r.y*2.*hh+t*spd-scroll*.35;
  x=mod(x,2.*hw)-hw+sin(t*.35+k*40.)*.22+sin(t*.8+k*17.)*.06;y=hh-mod(y,2.*hh);
  if(shape>3.5){x+=sin(t*.23+k*60.)*.4;y+=sin(t*.31+k*33.)*.3;}
  float size=shape<.5?mix(.030,.058,k):shape<1.5?mix(.075,.105,k):shape<2.5?mix(.10,.145,k):shape<3.5?mix(.07,.19,k*k):.16;
  vec3 p=vec3(q*size,0.),n=vec3(0.,0.,1.);
  if(shape>.5&&shape<2.5){
    float a=t*mix(.25,.6,k)+k*30.,b=sin(t*mix(.4,.8,r.x)+k*50.)*1.15+k*2.,g=t*.3*(r.y-.5)+r.x*20.;
    if(shape>1.5){a=sin(a)*.85;b=sin(b*1.4)*.75;} // lá phong chao nghiêng, không lật ngang thành sợi mảnh
    mat3 X=mat3(1.,0.,0.,0.,cos(b),sin(b),0.,-sin(b),cos(b)),Y=mat3(cos(a),0.,-sin(a),0.,1.,0.,sin(a),0.,cos(a)),Z=mat3(cos(g),sin(g),0.,-sin(g),cos(g),0.,0.,0.,1.);
    mat3 R=Z*X*Y;p=R*p;n=R*n;
  }
  p+=vec3(x-eye.x*.10,y+eye.y*.06,z);
  gl_Position=vec4(p.x*1.65/asp,p.y*1.65,0.,p.z);
  float near=smoothstep(2.6,1.5,z),away=smoothstep(3.,6.,z);
  blur=.05+near*.42+away*.10;
  alpha=mix(.92,.34,away)*mix(1.,.42,near)*show;
  col=(k<.4?c1:k<.75?c2:c3)*(shape>.5&&shape<2.5?.86+.18*abs(n.z)+.06*n.y:1.);
  v=q;seed=k;
}`;
const BIT_F = `precision highp float;varying vec2 v;varying vec3 col;varying float alpha,blur,seed;uniform float shape,t;
void main(){
  float a=0.;vec3 c=col;float r=length(v);
  if(shape<.5)a=smoothstep(1.,.45-blur*.8,r);
  else if(shape<1.5){
    float w=.64*pow(max(0.,1.-v.y*v.y),.62)*(.80+.24*v.y);
    float d=max(abs(v.x)-w,v.y-(.74+.55*abs(v.x)));a=smoothstep(blur*.6,-blur*.6-.02,d);
    c=mix(c*vec3(.97,.84,.88),mix(c,vec3(1.),.28),smoothstep(-1.,.7,v.y));
  }else if(shape<2.5){
    float g=atan(v.x,v.y+.12);r=length(v+vec2(0.,.12));
    // Bảy thuỳ nhọn dính nhau ở gốc như lá phong thật
    float d=abs(fract(g/.82+.5)-.5)*2.,R=mix(1.,.44,pow(d,.80))*(1.-.05*g*g);if(abs(g)>2.87)R=.24;
    a=max(smoothstep(blur*.6,-blur*.6-.02,r-R*.95),smoothstep(.05+blur*.2,.0,abs(v.x))*step(v.y,-.1)*step(-.98,v.y));
    c*=.88+.18*smoothstep(0.,.9,r)-.10*smoothstep(.10,.0,d)*smoothstep(.8,.1,r);
  }else if(shape<3.5){
    float rim=smoothstep(.55,.90,r)*smoothstep(.97,.90-blur*.3,r),shine=smoothstep(.24+blur*.3,.0,length(v-vec2(-.36,.42)))+.5*smoothstep(.14+blur*.2,0.,length(v-vec2(.40,-.44)));
    a=rim*.90+shine+smoothstep(.95,.6,r)*.13;c=mix(c,mix(vec3(.72,.88,1.),vec3(1.,.80,.92),.5+.5*sin(v.x*3.+v.y*4.+seed*9.)),rim*.55);
  }else{
    float pulse=.25+.75*pow(.5+.5*sin(t*mix(.6,1.1,seed)+seed*50.),2.);a=(exp(-r*r*70.)+.34*exp(-r*r*9.))*smoothstep(1.,.6,r)*pulse;
  }
  a*=alpha;gl_FragColor=vec4(min(c,1.)*a,shape>3.5?a*.35:a);
}`;

const calm = matchMedia('(prefers-reduced-motion: reduce)');
const night = matchMedia('(prefers-color-scheme: dark)');
const slow = matchMedia('(pointer: coarse)').matches; // điện thoại: 30 hình/giây là đủ mượt và đỡ tốn pin
const canvas = document.createElement('canvas');
canvas.id = 'sky';
canvas.setAttribute('aria-hidden', 'true');
let gl, back, bits, frame = 0, before = 0, clock = 40, dead = false;
let want = null, shown = null, colors = null, show = 1, scroll = 0;
const aim = { x: 0, y: 0 }, eye = { x: 0, y: 0 };
const target = () => LOOK[want][night.matches ? 1 : 0].map(hex);

function start() {
  gl = canvas.getContext('webgl', { antialias: true, alpha: false, powerPreference: 'low-power' });
  if (!gl) throw new Error('webgl');
  back = { ...program(gl, BACK_V, BACK_F), b: buffer(gl, [-1, -1, 3, -1, -1, 3]) };
  // Rải đều theo ô để không vón cục; xếp xa trước, gần sau.
  const seeds = Array.from({ length: COUNT }, (_, i) => [(i * 0.61803) % 1, (i * 0.38197 * 1.7 + Math.random() * 0.06) % 1, 1 - (i + 0.5) / COUNT, Math.random()]);
  bits = { ...program(gl, BIT_V, BIT_F), b: buffer(gl, seeds.flatMap((s) => [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]].flatMap((q) => [...q, ...s]))) };
  document.body.prepend(canvas);
}

function draw() {
  const ratio = Math.min(devicePixelRatio || 1, 1.25);
  const w = Math.round(canvas.clientWidth * ratio), h = Math.round(canvas.clientHeight * ratio);
  if (!w || !h) return;
  if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
  const asp = w / h;
  gl.viewport(0, 0, w, h);
  gl.disable(gl.BLEND);
  gl.useProgram(back.p);
  gl.bindBuffer(gl.ARRAY_BUFFER, back.b);
  gl.enableVertexAttribArray(back.a.a);
  gl.vertexAttribPointer(back.a.a, 2, gl.FLOAT, false, 0, 0);
  ['top', 'low', 'far_', 'near_'].forEach((name, i) => gl.uniform3fv(back.u[name], colors[i]));
  gl.uniform2f(back.u.eye, eye.x, eye.y); gl.uniform1f(back.u.asp, asp);
  gl.drawArrays(gl.TRIANGLES, 0, 3);

  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.useProgram(bits.p);
  gl.bindBuffer(gl.ARRAY_BUFFER, bits.b);
  gl.enableVertexAttribArray(bits.a.q); gl.vertexAttribPointer(bits.a.q, 2, gl.FLOAT, false, 24, 0);
  gl.enableVertexAttribArray(bits.a.r); gl.vertexAttribPointer(bits.a.r, 4, gl.FLOAT, false, 24, 8);
  const u = bits.u, shape = shown === 'summer' && night.matches ? 4 : SHAPE[shown];
  gl.uniform1f(u.t, clock); gl.uniform1f(u.asp, asp); gl.uniform1f(u.shape, shape); gl.uniform1f(u.scroll, scroll); gl.uniform1f(u.show, show);
  gl.uniform2f(u.eye, eye.x, eye.y);
  [u.c1, u.c2, u.c3].forEach((at, i) => gl.uniform3fv(at, LOOK[shown][night.matches ? 1 : 0].slice(4).map(hex)[i]));
  // Tuyết nhỏ nên cần nhiều hạt hơn; màn hẹp thì bớt đi.
  const share = [1, 0.6, 0.45, 0.4, 0.55][shape] * (asp < 1 ? 0.7 : 1), n = Math.round(COUNT * share);
  // Lấy cách quãng để vẫn đủ cả gần lẫn xa.
  for (let i = 0; i < n; i++) gl.drawArrays(gl.TRIANGLES, Math.floor((i * COUNT) / n) * 6, 6);
}

function loop(now) {
  frame = 0;
  if (dead || document.hidden) return;
  if (slow && now - before < 30) { frame = requestAnimationFrame(loop); return; }
  const dt = Math.min(0.06, (now - before) / 1000 || 0), still = calm.matches;
  before = now;
  if (!still) clock += dt;
  const ease = still ? 1 : 1 - Math.exp(-dt * 2.2);
  eye.x += (aim.x - eye.x) * ease; eye.y += (aim.y - eye.y) * ease;
  scroll += (scrollY / innerHeight - scroll) * (still ? 0 : 1 - Math.exp(-dt * 6));
  // Đổi mùa: hạt cũ tan đi, màu trời chuyển dần, hạt mới hiện ra.
  const goal = target();
  colors = colors.map((c, i) => c.map((x, j) => x + (goal[i][j] - x) * ease));
  if (shown !== want) { show = still ? 0 : show - dt * 1.8; if (show <= 0) { show = 0; shown = want; } } else show = still ? 1 : Math.min(1, show + dt * 0.9);
  draw();
  if (!still) frame = requestAnimationFrame(loop);
}
function wake() { if (want && !dead && !frame) { before = performance.now(); frame = requestAnimationFrame(loop); } }

/** season: winter | spring | summer | autumn */
export function setSky(season) {
  if (dead) return;
  want = season;
  try {
    if (!gl) { start(); shown = season; colors = target(); draw(); }
    wake();
  } catch { dead = true; canvas.remove(); }
}

document.addEventListener('visibilitychange', wake);
addEventListener('resize', wake);
for (const q of [calm, night]) q.addEventListener('change', wake);
addEventListener('pointermove', (e) => {
  if (e.pointerType !== 'mouse' || calm.matches) return;
  aim.x = (e.clientX / innerWidth) * 2 - 1; aim.y = (e.clientY / innerHeight) * 2 - 1;
}, { passive: true });
canvas.addEventListener('webglcontextlost', () => { dead = true; canvas.remove(); });
