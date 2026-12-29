/* Agua en la foto de portada: el dedo o el ratón dejan ondas y un toque lanza una grande.
   La onda se calcula en una rejilla pequeña y sirve de mapa de desplazamiento en WebGL.
   Sin movimiento no gasta nada: el lienzo se oculta y queda la foto normal, igual que si no hay WebGL. */
(() => {
const hero = document.querySelector('.hero'), foto = hero?.querySelector('img'), calma = matchMedia('(prefers-reduced-motion:reduce)');
if (!foto) return;
const cv = document.createElement('canvas'), gl = cv.getContext('webgl', { alpha: false, antialias: false, depth: false });
if (!gl) return;
cv.className = 'agua'; cv.hidden = true; cv.setAttribute('aria-hidden', 'true'); foto.after(cv);
let U, W, H, C, w, h, a, b, px, rect, listo, viva = 0, antes = 0, resto = 0, ult = null;

const VS = 'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x+1.,1.-p.y)*.5;gl_Position=vec4(p,0,1);}';
const FS = `precision highp float;varying vec2 v;uniform sampler2D foto,mapa;uniform vec2 caja,tam,pos;
void main(){vec2 d=(texture2D(mapa,v).rg-.50196)*2.;
vec2 q=(v*caja-pos)/tam;
float mar=smoothstep(.3,.42,q.y)*(1.-smoothstep(.5,.78,q.x))*(1.-smoothstep(.72,.9,q.y));   // más fuerte en el mar que en la terraza
vec2 r=(v*caja-pos+d*mix(17.,44.,mar))/tam;
vec3 c=texture2D(foto,clamp(r,.002,.998)).rgb;
c+=vec3(.86,1.,1.)*clamp(-(d.x+d.y)*.5,-.12,.34);   // brillo de la cresta
gl_FragColor=vec4(c,1);}`;
function monta() {
  const pr = gl.createProgram();
  for (const [t, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); gl.attachShader(pr, o) }
  gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return false;
  gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const p = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(p); gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
  U = n => gl.getUniformLocation(pr, n);
  for (const i of [0, 1]) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR) }
  gl.uniform1i(U('foto'), 0); gl.uniform1i(U('mapa'), 1); return true;
}
function mide() {
  ({ width: W, height: H } = foto.getBoundingClientRect()); C = Math.max(4.5, Math.sqrt(W * H / 45000)); w = Math.ceil(W / C); h = Math.ceil(H / C);
  a = new Float32Array(w * h); b = new Float32Array(w * h); px = new Uint8Array(w * h * 4).fill(128);
  const r = Math.min(devicePixelRatio || 1, 2), iw = foto.naturalWidth, ih = foto.naturalHeight, s = Math.max(W / iw, H / ih), [ox, oy] = getComputedStyle(foto).objectPosition.split(' ').map(x => parseFloat(x) / 100);
  cv.width = Math.round(W * r); cv.height = Math.round(H * r); gl.viewport(0, 0, cv.width, cv.height);
  // Mismo encuadre que object-fit: cover
  gl.uniform2f(U('caja'), W, H); gl.uniform2f(U('tam'), iw * s, ih * s); gl.uniform2f(U('pos'), (W - iw * s) * ox, (H - ih * s) * oy);
  gl.activeTexture(gl.TEXTURE0); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, foto); gl.activeTexture(gl.TEXTURE1); listo = true;
}
function gota(x, y, radio, fuerza) {
  if (calma.matches || !U || !foto.complete || !foto.naturalWidth) return; if (!listo) mide();
  const R = radio / C, cx = x / C, cy = y / C;
  for (let j = Math.max(1, cy - R | 0); j <= Math.min(h - 2, cy + R); j++) for (let i = Math.max(1, cx - R | 0); i <= Math.min(w - 2, cx + R); i++) { const d = Math.hypot(i - cx, j - cy) / R; if (d < 1) a[j * w + i] -= fuerza * (Math.cos(d * Math.PI) + 1) / 2 }
  if (!viva) { viva = 1; antes = performance.now(); resto = 0; requestAnimationFrame(pinta) }
}
function paso() {
  for (let j = 1; j < h - 1; j++) for (let k = j * w + 1, f = k + w - 2; k < f; k++) b[k] = (2 * a[k] - b[k] + .35 * (a[k - 1] + a[k + 1] + a[k - w] + a[k + w] - 4 * a[k])) * .988;
  [a, b] = [b, a];
}
function para() { viva = 0; cv.hidden = true; a?.fill(0); b?.fill(0) }
function pinta(t) {
  if (!viva) return; if (!listo) return para();
  resto = Math.min(resto + t - antes, 50); antes = t; while (resto >= 8.33) { paso(); resto -= 8.33 }
  let max = 0;
  for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) { const k = j * w + i, x = a[k + 1] - a[k - 1], y = a[k + w] - a[k - w], m = Math.abs(x) + Math.abs(y); if (m > max) max = m; px[k * 4] = Math.max(0, Math.min(255, 128.5 + x * 127)); px[k * 4 + 1] = Math.max(0, Math.min(255, 128.5 + y * 127)) }
  if (max < .012 || calma.matches || scrollY > hero.offsetTop + hero.offsetHeight) return para();
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, px); gl.drawArrays(gl.TRIANGLES, 0, 3);
  cv.style.opacity = Math.min(1, max / .07); /* se funde con la foto al calmarse, sin salto */ cv.style.transform = foto.style.transform; cv.hidden = false; requestAnimationFrame(pinta);
}
const en = e => { rect = foto.getBoundingClientRect(); return [e.clientX - rect.left, e.clientY - rect.top] };
// Estela: gotas pequeñas a lo largo del recorrido, más fuertes cuanto más rápido
const estela = e => { const [x, y] = en(e); if (ult) { const d = Math.hypot(x - ult[0], y - ult[1]); if (d < 7) return; const n = Math.min(12, Math.ceil(d / 14)); for (let i = 1; i <= n; i++) gota(ult[0] + (x - ult[0]) * i / n, ult[1] + (y - ult[1]) * i / n, 20, Math.min(.34, .12 + d / 260)) } ult = [x, y] };
const op = { passive: true };
hero.addEventListener('pointermove', e => e.pointerType != 'touch' && estela(e), op); hero.addEventListener('pointerleave', () => ult = null);
hero.addEventListener('touchstart', () => ult = null, op); hero.addEventListener('touchmove', e => estela(e.touches[0]), op);
hero.addEventListener('click', e => { if (e.target.closest('a,button')) return; const [x, y] = en(e); [1.7, 1.2, .8, .45].forEach((f, i) => setTimeout(() => gota(x, y, 40, i % 2 ? -f : f), i * 95)) });
addEventListener('resize', () => { const r = foto.getBoundingClientRect(); if (r.width != W || r.height != H) listo = false });
foto.addEventListener('load', () => listo = false);
cv.addEventListener('webglcontextlost', () => { U = null; para() });
// Una sola gota al entrar, en el mar, para que se vea que la foto responde
if (monta()) setTimeout(() => { if (scrollY < 80 && !viva) gota(foto.offsetWidth * .5, foto.offsetHeight * .52, 34, 1.2) }, 900);
})();
