// Fixed 2D starfield + a textured WebGL planet per slide, draggable in any direction.
// Stage order = hero, 2016, 2018, 2020, 2021, 2022, 2024, 2026, about..certificates, contact.
// Every planet is shown whole, anchored on the right side of the viewport.
const SCENE_POS = [[1, .5], [1, .5], [1, .5], [1, .5], [1, .5], [1, .5], [1, .5], [1, .5], [1, .5], [1, .5]];
const SCENE_SCALE = [.62, .94, .96, .97, .94, .99, .56, .6, .56, .78];
const SCENE_GLOW = [1, 1, 1, 1, 1, 1, 1, 1, .62, 1];
const MOBILE_Y = [.24, .3, .3, .3, .3, .3, .3, .3, .3, .3];
const MOBILE_SCALE = [.8, 1, 1, 1, 1, 1, 1, 1, .9, 1];

// One real body per slide, all within our solar system.
const BODIES = [
  { id: "sun", tex: "sun", glow: [1, .72, .36], atmo: 0, spec: 0, spin: .012, tiltX: 0, roll: 0, sun: 1 },
  { id: "mercury", tex: "mercury", glow: [.62, .6, .58], atmo: .12, spec: .04, spin: .1, tiltX: .03, roll: .02 },
  { id: "venus", tex: "venus", glow: [1, .86, .6], atmo: .6, spec: .08, spin: -.04, tiltX: .05, roll: .1 },
  { id: "earth", tex: "earth", clouds: "clouds", glow: [.35, .62, 1], atmo: 1.15, spec: .55, spin: .22, tiltX: .41, roll: 0,
    moons: [{ r: 1.85, s: .17, sp: .5, y: .55, ph: 0 }] },
  { id: "mars", tex: "mars", glow: [.95, .55, .36], atmo: .28, spec: .06, spin: .2, tiltX: .44, roll: .05,
    moons: [{ r: 1.55, s: .055, sp: .8, y: .4, ph: .4, tint: [.78, .7, .62] }, { r: 2.05, s: .045, sp: .45, y: .42, ph: 2.4, tint: [.72, .66, .6] }] },
  { id: "jupiter", tex: "jupiter", glow: [.95, .82, .62], atmo: .42, spec: .08, spin: .5, tiltX: .06, roll: -.05, detail: .5,
    moons: [{ r: 1.42, s: .055, sp: .8, y: .3, ph: .2, tint: [.95, .88, .7] }, { r: 1.7, s: .065, sp: .6, y: .3, ph: 1.7, tint: [.85, .82, .78] }, { r: 2.0, s: .08, sp: .45, y: .3, ph: 3.1, tint: [.8, .76, .68] }, { r: 2.35, s: .07, sp: .35, y: .3, ph: 4.6, tint: [.66, .64, .66] }] },
  { id: "saturn", tex: "saturn", glow: [.96, .86, .64], atmo: .38, spec: .06, spin: .55, tiltX: .47, roll: -.35, ring: 1, inner: 1.18, outer: 2.25, detail: .9,
    moons: [{ r: 2.62, s: .09, sp: .3, y: .3, ph: .9, tint: [.92, .78, .56] }] },
  { id: "uranus", tex: "uranus", glow: [.62, .88, .94], atmo: .42, spec: .16, spin: .42, tiltX: .42, roll: .95, ring: 2, inner: 1.18, outer: 1.86, detail: 1.8,
    moons: [{ r: 1.5, s: .055, sp: .6, y: .78, ph: .3, tint: [.72, .84, .88] }, { r: 1.9, s: .05, sp: .42, y: .78, ph: 2.6, tint: [.66, .76, .8] }] },
  { id: "neptune", tex: "neptune", glow: [.3, .5, 1], atmo: .45, spec: .16, spin: .38, tiltX: .38, roll: .32, ring: 3, inner: 1.18, outer: 1.82, detail: .85,
    moons: [{ r: 1.55, s: .095, sp: -.4, y: .45, ph: .8, tint: [.86, .78, .82] }, { r: 2.1, s: .04, sp: .3, y: .42, ph: 3.4, tint: [.7, .74, .82] }] },
  { id: "pluto", tex: "pluto", glow: [.78, .68, .58], atmo: .1, spec: .02, spin: .08, tiltX: .3, roll: .2,
    moons: [{ r: 1.85, s: .17, sp: .4, y: .55, ph: 0, tint: [.76, .72, .68] }] }
];
// [orbit fraction, radius factor, lit colour, dark colour, orbit squash]
const MINI = [
  [.4, .028, [.72, .7, .68], [.22, .2, .2], .36], [.49, .038, [.95, .8, .52], [.44, .27, .1], .42],
  [.58, .042, [.24, .5, .9], [.04, .1, .26], .4], [.67, .034, [.86, .45, .28], [.3, .12, .07], .38],
  [.76, .07, [.86, .74, .58], [.34, .2, .11], .4], [.85, .058, [.9, .82, .64], [.38, .28, .14], .36],
  [.93, .048, [.62, .86, .9], [.1, .3, .38], .42], [1, .046, [.24, .44, .88], [.04, .1, .3], .44]
];

const TAU = 6.2832;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
const mix = (a, b, f) => a + (b - a) * f;
const rgb = (c, a = 1) => `rgba(${Math.round(c[0] * 255)},${Math.round(c[1] * 255)},${Math.round(c[2] * 255)},${a})`;
const lighten = (c, k) => c.map(v => v + (1 - v) * k);

const FRAG_SRC = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 uRes;
uniform vec2 uCenter;
uniform float uRadius;
uniform sampler2D uTex;
uniform sampler2D uClouds;
uniform sampler2D uRingTex;
uniform float uHasClouds;
uniform float uRingKind;
uniform float uInner;
uniform float uOuter;
uniform float uTiltX;
uniform float uRoll;
uniform float uSpin;
uniform float uDetail;
uniform float uTime;
uniform float uAlpha;
uniform vec3 uLight;
uniform vec3 uGlowCol;
uniform float uAtmo;
uniform float uSpec;
uniform float uSun;
const float PI = 3.14159265;
const float TAU = 6.2831853;
vec3 rotX(vec3 v, float a){ float c=cos(a), s=sin(a); return vec3(v.x, c*v.y - s*v.z, s*v.y + c*v.z); }
vec3 rotZ(vec3 v, float a){ float c=cos(a), s=sin(a); return vec3(c*v.x - s*v.y, s*v.x + c*v.y, v.z); }
vec3 toLocal(vec3 v){ return rotZ(rotX(v, uTiltX), uRoll); }
float ringProfile(float r){
  float a = 0.0;
  if (uRingKind < 1.5) {
    a += smoothstep(0.045, 0.0, abs(r - 1.52)) * 0.55;
    a += smoothstep(0.03, 0.0, abs(r - 1.36)) * 0.32;
    a += smoothstep(0.025, 0.0, abs(r - 1.70)) * 0.4;
  } else {
    a += smoothstep(0.05, 0.0, abs(r - 1.44)) * 0.34;
    a += smoothstep(0.035, 0.0, abs(r - 1.68)) * 0.2;
  }
  return clamp(a, 0.0, 1.0);
}
void main(){
  vec2 p = (gl_FragCoord.xy - uCenter) / uRadius;
  float r2 = dot(p, p);
  float d = sqrt(r2);
  vec3 col = vec3(0.0);
  float a = 0.0;
  vec3 n = vec3(0.0, 0.0, 1.0);
  if (r2 <= 1.0) n = normalize(vec3(p, sqrt(max(0.0, 1.0 - r2))));
  float day = 0.0;
  float zS = r2 <= 1.0 ? sqrt(max(0.0, 1.0 - r2)) : -999.0;
  vec3 lp = vec3(0.0);
  bool ringHit = false;
  float ringR = 0.0;
  float ringZ = -999.0;
  if (uRingKind > 0.5) {
    float b = toLocal(vec3(0.0, 0.0, 1.0)).y;
    if (abs(b) > 0.0001) {
      float a0 = toLocal(vec3(p, 0.0)).y;
      float zr = -a0 / b;
      vec3 l = toLocal(vec3(p, zr));
      float r = length(l.xz);
      if (r > uInner && r < uOuter) { ringHit = true; ringR = r; ringZ = zr; lp = l; }
    }
  }
  if (uSun > 0.5) {
    if (r2 <= 1.0) {
      vec3 ln = toLocal(n);
      float lat = asin(clamp(ln.y, -1.0, 1.0));
      float lon = atan(ln.x, ln.z);
      vec2 uv = vec2(lon / TAU + 0.5 + uSpin, 0.5 - lat / PI);
      vec3 tex = texture2D(uTex, uv).rgb;
      col = tex * 1.5 + vec3(0.12, 0.05, 0.01);
      float rim = pow(1.0 - n.z, 2.5);
      col += vec3(1.0, 0.62, 0.24) * rim * 0.5;
      a = 1.0;
    } else {
      float e = d - 1.0;
      float ang = atan(p.y, p.x);
      float rays = 0.5 + 0.5 * sin(ang * 11.0 + uTime * 0.45) * sin(ang * 5.0 - uTime * 0.25);
      float g = exp(-e * 2.6) * 0.5 + exp(-e * 8.0) * 0.72 + exp(-e * 1.15) * 0.22 * rays;
      col = mix(vec3(1.0, 0.42, 0.08), vec3(1.0, 0.84, 0.48), exp(-e * 3.2));
      a = clamp(g, 0.0, 1.0);
    }
  } else {
    float aa = 1.5 / max(uRadius, 1.0);
    float cov = 1.0 - smoothstep(1.0 - aa, 1.0 + aa, d);
    float g = exp(-max(d - 1.0, 0.0) * 5.5) * uAtmo;
    float atmoA = clamp(g * 0.6, 0.0, 1.0);
    vec3 ns = d < 1.0 ? normalize(vec3(p, sqrt(max(1.0 - r2, 0.0)))) : normalize(vec3(normalize(p + vec2(1e-5)), 0.0));
    vec3 ln = toLocal(ns);
    float lat = asin(clamp(ln.y, -1.0, 1.0));
    float lon = atan(ln.x, ln.z);
    vec2 uv = vec2(lon / TAU + 0.5 + uSpin, 0.5 - lat / PI);
    vec3 tex = texture2D(uTex, uv).rgb;
    if (uDetail > 0.0) {
      float slon = lon + uSpin * TAU;
      float swirl = 0.10 * sin(slon * 3.0 + lat * 8.0) + 0.06 * sin(slon * 5.0 - lat * 13.0 + 1.3) + 0.03 * sin(slon * 8.0 + lat * 11.0 + 2.4);
      tex *= 1.0 + uDetail * swirl;
    }
    vec3 L = normalize(uLight);
    day = smoothstep(-0.2, 0.9, dot(ns, L));
    vec3 lit = tex * (0.05 + 0.9 * day * day);
    if (uHasClouds > 0.5) {
      vec2 cuv = vec2(lon / TAU + 0.5 + uSpin * 0.82 + uTime * 0.003, 0.5 - lat / PI);
      vec3 cl = texture2D(uClouds, cuv).rgb;
      float ca = smoothstep(0.1, 0.8, max(cl.r, max(cl.g, cl.b)));
      lit = mix(lit, vec3(1.0) * (0.035 + 0.9 * day * day), ca * 0.88);
    }
    float spec = pow(max(dot(reflect(-L, ns), vec3(0.0, 0.0, 1.0)), 0.0), 26.0);
    lit += vec3(1.0, 0.96, 0.88) * spec * uSpec * (0.12 + 0.48 * day);
    float fres = pow(1.0 - max(ns.z, 0.0), 3.0);
    lit += uGlowCol * fres * (0.18 + 0.82 * day) * uAtmo * 0.38;
    float limb = pow(1.0 - max(ns.z, 0.0), 2.6);
    lit += vec3(1.0, 0.82, 0.52) * limb * pow(max(ns.x, 0.0), 1.4) * 0.6;
    lit += tex * 0.012;
    float na = cov + atmoA * (1.0 - cov);
    col = na > 0.0001 ? (lit * cov + uGlowCol * atmoA * (1.0 - cov)) / na : vec3(0.0);
    a = clamp(na, 0.0, 1.0);
  }
  if (ringHit && (ringZ > zS + 0.002)) {
    float ra = 0.0;
    vec3 rc = vec3(0.0);
    vec3 Lloc = toLocal(normalize(uLight));
    float bq = dot(lp, Lloc);
    float cq = dot(lp, lp) - 1.0;
    float disc = bq * bq - cq;
    float sh = (bq < 0.0 && disc > 0.0) ? 0.2 : 1.0;
    if (uRingKind < 1.5) {
      float u = clamp((ringR - uInner) / (uOuter - uInner), 0.0, 1.0);
      vec4 rt = texture2D(uRingTex, vec2(u, 0.5));
      float ang = atan(lp.z, lp.x);
      float rings = 0.78 + 0.22 * sin(u * 53.0) * sin(u * 131.0 + 1.7);
      float streak = 0.5 + 0.5 * sin(ang * 9.0 - uSpin * 4.0 + u * 23.0) * sin(ang * 4.0 - uSpin * 1.7 + u * 11.0 + 2.1);
      float dens = 0.72 + 0.28 * streak;
      ra = rt.a * 1.35 * rings * dens;
      rc = rt.rgb * (0.72 + 0.55 * sh) * (0.8 + 0.3 * dens) * (0.85 + 0.3 * rings);
    } else {
      ra = ringProfile(ringR) * sh;
      rc = (uGlowCol * 1.25 + vec3(0.18)) * sh;
    }
    ra = clamp(ra, 0.0, 1.0);
    float na = ra + a * (1.0 - ra);
    col = (rc * ra + col * a * (1.0 - ra)) / max(na, 0.0001);
    a = na;
  }
  gl_FragColor = vec4(col, clamp(a * uAlpha, 0.0, 1.0));
}`;

function initScene() {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const cv = document.getElementById("scene"), bar = document.getElementById("scroll-bar");
  const ctx = cv.getContext("2d");
  const glCv = document.getElementById("planet-gl");
  const stages = [...document.querySelectorAll(".stage")], chapters = [...document.querySelectorAll(".chapter")];

  const grab = document.createElement("div");
  grab.id = "planet-grab";
  grab.setAttribute("aria-hidden", "true");
  document.body.appendChild(grab);
  const frontCv = document.getElementById("mini-fx");
  const fctx = frontCv ? frontCv.getContext("2d") : null;

  // ---------- WebGL renderer ----------
  let gl = null, prog = null, quad = null, U = {}, glOk = false;
  const texCache = {}, texReady = {}, texLoading = {};
  function initGL() {
    try {
      gl = glCv.getContext("webgl", { alpha: true, premultipliedAlpha: false, antialias: true });
      if (!gl) return;
      const vs = gl.createShader(gl.VERTEX_SHADER);
      gl.shaderSource(vs, "attribute vec2 aPos; void main(){ gl_Position = vec4(aPos, 0.0, 1.0); }");
      gl.compileShader(vs);
      const fs = gl.createShader(gl.FRAGMENT_SHADER);
      gl.shaderSource(fs, FRAG_SRC);
      gl.compileShader(fs);
      if (!gl.getShaderParameter(fs, gl.COMPILE_STATUS)) { console.error("scene shader:", gl.getShaderInfoLog(fs)); gl = null; return; }
      prog = gl.createProgram();
      gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { console.error("scene program:", gl.getProgramInfoLog(prog)); gl = null; return; }
      gl.useProgram(prog);
      quad = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, quad);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      const aPos = gl.getAttribLocation(prog, "aPos");
      gl.enableVertexAttribArray(aPos);
      gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
      for (const n of ["uRes", "uCenter", "uRadius", "uTex", "uClouds", "uRingTex", "uHasClouds", "uRingKind", "uInner", "uOuter", "uTiltX", "uRoll", "uSpin", "uDetail", "uTime", "uAlpha", "uLight", "uGlowCol", "uAtmo", "uSpec", "uSun"]) U[n] = gl.getUniformLocation(prog, n);
      gl.uniform1i(U.uTex, 0); gl.uniform1i(U.uClouds, 1); gl.uniform1i(U.uRingTex, 2);
      gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      glOk = true;
      for (const name of Object.keys(PLANET_TEXTURES || {})) loadTex(name);
    } catch (e) { console.error(e); gl = null; glOk = false; }
  }
  function loadTex(name) {
    if (!gl || texLoading[name]) return;
    texLoading[name] = true;
    const img = new Image();
    img.onload = () => {
      const t = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      const pot = (img.width & (img.width - 1)) === 0 && (img.height & (img.height - 1)) === 0;
      if (name === "ring") {
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      } else {
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        if (pot) {
          gl.generateMipmap(gl.TEXTURE_2D);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        } else gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      }
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      texCache[name] = t; texReady[name] = true;
    };
    img.onerror = () => { console.error("texture failed", name); };
    img.src = PLANET_TEXTURES[name];
  }

  let W = 0, H = 0, dpr = 1, stars = [];
  let mwW = 0, mwH = 0;
  function buildGalaxy() {
    if (Math.abs(W - mwW) < W * .15 && Math.abs(H - mwH) < H * .15) return;
    mwW = W; mwH = H;
    const gs = Math.min(1.15, Math.max(.55, Math.sqrt(1100000 / (W * H))));
    const c = document.createElement("canvas");
    c.width = Math.round(W * gs); c.height = Math.round(H * gs);
    const g = c.getContext("2d"), cw = c.width, ch = c.height;
    const S = Math.min(cw, ch), rnd = Math.random;
    const bg = g.createRadialGradient(cw * .7, ch * .2, 0, cw * .7, ch * .2, Math.max(cw, ch) * 1.05);
    bg.addColorStop(0, "#101731"); bg.addColorStop(.45, "#080b18"); bg.addColorStop(.78, "#06070d"); bg.addColorStop(1, "#04050a");
    g.fillStyle = bg; g.fillRect(0, 0, cw, ch);

    const cx = cw * .5, cy = ch * .48, ang = -.42, L = Math.hypot(cw, ch) * .62;
    g.save(); g.translate(cx, cy); g.rotate(ang); g.globalCompositeOperation = "lighter";
    g.save(); g.scale(1, .34);
    let gr = g.createRadialGradient(0, 0, 0, 0, 0, L * .98);
    gr.addColorStop(0, "rgba(88,108,196,.24)"); gr.addColorStop(.45, "rgba(58,74,150,.13)"); gr.addColorStop(1, "rgba(30,40,90,0)");
    g.fillStyle = gr; g.fillRect(-L, -L, L * 2, L * 2);
    gr = g.createRadialGradient(L * .16, 0, 0, L * .16, 0, L * .36);
    gr.addColorStop(0, "rgba(255,206,158,.34)"); gr.addColorStop(.4, "rgba(255,178,128,.13)"); gr.addColorStop(1, "rgba(255,160,110,0)");
    g.fillStyle = gr; g.fillRect(-L, -L, L * 2, L * 2);
    gr = g.createRadialGradient(-L * .24, 0, 0, -L * .24, 0, L * .3);
    gr.addColorStop(0, "rgba(150,112,224,.2)"); gr.addColorStop(1, "rgba(120,90,200,0)");
    g.fillStyle = gr; g.fillRect(-L, -L, L * 2, L * 2);
    g.restore();

    // dust lanes
    g.globalCompositeOperation = "source-over";
    for (let i = 0; i < 10; i++) {
      const x = (rnd() - .5) * L * 1.55, w = L * (.2 + rnd() * .3), h = S * (.03 + rnd() * .05);
      g.save(); g.translate(x, (rnd() - .5) * S * .12); g.rotate((rnd() - .5) * .3); g.scale(1, h / w);
      const dg = g.createRadialGradient(0, 0, 0, 0, 0, w);
      dg.addColorStop(0, "rgba(4,6,14,.34)"); dg.addColorStop(.55, "rgba(4,6,14,.17)"); dg.addColorStop(1, "rgba(4,6,14,0)");
      g.fillStyle = dg; g.beginPath(); g.arc(0, 0, w, 0, TAU); g.fill(); g.restore();
    }

    // star field concentrated along the band, plus a sparse halo
    g.globalCompositeOperation = "lighter";
    const bandStars = Math.round(Math.min(900, Math.max(320, (cw * ch) / 1900)));
    for (let i = 0; i < bandStars; i++) {
      const x = (rnd() * 2 - 1) * L * .92;
      const y = ((rnd() + rnd() + rnd() - 1.5) / 1.5) * S * .24;
      const k = rnd(), r = rnd() < .92 ? .35 + rnd() * .7 : 1 + rnd() * 1.1;
      const col = k < .5 ? "205,220,255" : k < .78 ? "255,236,212" : k < .92 ? "255,198,150" : "168,190,255";
      g.fillStyle = `rgba(${col},${.25 + rnd() * .55})`;
      g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
      if (r > 1.4) {
        const hg = g.createRadialGradient(x, y, 0, x, y, r * 5);
        hg.addColorStop(0, `rgba(${col},.22)`); hg.addColorStop(1, `rgba(${col},0)`);
        g.fillStyle = hg; g.beginPath(); g.arc(x, y, r * 5, 0, TAU); g.fill();
      }
    }
    g.restore();
    g.globalCompositeOperation = "lighter";
    for (let i = 0, n = Math.round(cw * ch / 9000); i < n; i++) {
      const x = rnd() * cw, y = rnd() * ch, r = .3 + rnd() * .7;
      g.fillStyle = `rgba(200,214,255,${.14 + rnd() * .3})`;
      g.fillRect(x, y, r, r);
    }
    cv.style.backgroundImage = `url(${c.toDataURL("image/jpeg", .88)})`;
  }
  function resize() {
    W = innerWidth; H = innerHeight;
    dpr = Math.min(devicePixelRatio || 1, 2);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (glCv) { glCv.width = Math.round(W * dpr); glCv.height = Math.round(H * dpr); }
    if (frontCv) {
      frontCv.width = Math.round(W * dpr); frontCv.height = Math.round(H * dpr);
      if (fctx) fctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    if (gl) gl.viewport(0, 0, glCv.width, glCv.height);
    buildGalaxy();
    const count = Math.min(190, Math.round(W * H / 12000));
    stars = Array.from({ length: count }, () => ({
      x: Math.random() * W, y: Math.random() * H, r: .5 + Math.random() * 1.3,
      depth: .2 + Math.random() * .8, phase: Math.random() * 6.28, speed: .5 + Math.random() * 1.6,
      warm: Math.random() < .25
    }));
  }

  // 2.4 = stage 2, 40% of the way to the configuration of stage 3
  function stageAt() {
    const mid = innerHeight / 2;
    let s = 0;
    stages.forEach((el, i) => {
      const r = el.getBoundingClientRect(), span = Math.min(innerHeight * .66, r.height * .3);
      if (r.top <= mid) s = i + (i < stages.length - 1 ? clamp((mid - r.bottom + span) / span) : 0);
    });
    return s;
  }
  function layout() {
    bar.style.transform = `scaleX(${scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)})`;
    if (still) return;
    chapters.forEach(el => {
      const r = el.getBoundingClientRect();
      const panel = el.querySelector(".panel");
      if (!panel) return;
      const span = r.height - innerHeight;
      if (span <= 0) { panel.style.opacity = 1; panel.style.transform = "none"; return; }
      const q = -r.top / span;
      // fade in just before the section pins; while pinned the panel stays put, then scrolls away with the section
      const inn = smooth(-.14, 0, q);
      panel.style.opacity = inn;
      panel.style.transform = `translateY(${(1 - inn) * 42}px)`;
    });
  }

  // ---------- rotate (trackball drag, no auto-spin) ----------
  const rot = BODIES.map(() => ({ yaw: 0, pitch: 0 }));
  let active = 0, drag = null;
  grab.addEventListener("pointerdown", e => {
    if (W < 900 || (active === 8 && W < 1300)) return;
    e.preventDefault();
    grab.setPointerCapture(e.pointerId);
    drag = { id: e.pointerId, idx: active, x: e.clientX, y: e.clientY };
    grab.classList.add("dragging");
  });
  grab.addEventListener("pointermove", e => {
    if (!drag || e.pointerId !== drag.id) return;
    const r = rot[drag.idx];
    r.yaw -= (e.clientX - drag.x) * .008;
    r.pitch = clamp(r.pitch + (e.clientY - drag.y) * .006, -2.6, 2.6);
    drag.x = e.clientX; drag.y = e.clientY;
  });
  const endDrag = e => {
    if (!drag || e.pointerId !== drag.id) return;
    drag = null;
    grab.classList.remove("dragging");
  };
  grab.addEventListener("pointerup", endDrag);
  grab.addEventListener("pointercancel", endDrag);
  grab.addEventListener("dblclick", e => {
    e.preventDefault();
    const r = rot[active];
    r.yaw = r.pitch = 0;
  });

  // ---------- 2D helpers ----------
  function drawMiniSystem(cx, cy, pr, t, alpha) {
    const mp = Math.min(pr, Math.min(W, H) * .28);
    const orbitMin = mp * 1.24;
    const orbitMax = Math.max(orbitMin + 6, Math.min(mp * 2.1, cx - 10));
    const spread = orbitMax - orbitMin, sizeMul = W < 760 ? 1.5 : 1;
    const at = (i, a) => {
      const m = MINI[i], rr = orbitMin + spread * m[0], rot = -.18 + i * .035;
      const ex = Math.cos(a) * rr, ey = Math.sin(a) * rr * m[4];
      return { x: cx + ex * Math.cos(rot) - ey * Math.sin(rot), y: cy + ex * Math.sin(rot) + ey * Math.cos(rot), front: Math.sin(a) > 0, rr, rot };
    };
    const disc = (g, x, y, r, m, k) => {
      const dx = cx - x, dy = cy - y, dl = Math.hypot(dx, dy) || 1;
      const gr = g.createRadialGradient(x + dx / dl * r * .45, y + dy / dl * r * .45, r * .05, x, y, r * 1.05);
      gr.addColorStop(0, rgb(lighten(m[2], .5))); gr.addColorStop(.5, rgb(m[2])); gr.addColorStop(1, rgb(m[3]));
      g.fillStyle = gr;
      g.beginPath(); g.arc(x, y, Math.max(.6, r * k), 0, TAU); g.fill();
    };

    ctx.save();
    ctx.globalAlpha = alpha;
    MINI.forEach((m, i) => {
      const rot = -.18 + i * .035, rr = orbitMin + spread * m[0];
      ctx.strokeStyle = `rgba(188,208,255,${.13 - i * .009})`; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.ellipse(cx, cy, rr, rr * m[4], rot, 0, TAU); ctx.stroke();
    });
    ctx.restore();

    MINI.forEach((m, i) => {
      const speed = .62 / Math.pow(1 + i * .28, 1.35);
      const a = t * speed + i * 1.7;
      const s = at(i, a), depth = .5 + .5 * Math.sin(a);
      const pick = front => (front && fctx) ? fctx : ctx;
      const r0 = Math.max(2.1, mp * m[1] * sizeMul);

      // soft trail behind the planet, split by depth like the orbit itself
      for (let j = 1; j <= 7; j++) {
        const ts = a - j * .05, st = at(i, ts), g = pick(st.front);
        g.save(); g.globalAlpha = alpha * (1 - j / 8) * .3 * (.35 + .65 * (.5 + .5 * Math.sin(ts)));
        g.fillStyle = rgb(lighten(m[2], .25));
        g.beginPath(); g.arc(st.x, st.y, Math.max(.5, r0 * (1 - j / 9) * .42 * sizeMul), 0, TAU); g.fill();
        g.restore();
      }

      const g = pick(s.front);
      if (i === 5) { // Saturn ring
        g.save(); g.globalAlpha = alpha * (.35 + .55 * depth);
        g.strokeStyle = rgb(lighten(m[2], .2)); g.lineWidth = Math.max(.8, r0 * .34);
        g.beginPath(); g.ellipse(s.x, s.y, r0 * 1.85, r0 * .58, s.rot + .32, 0, TAU); g.stroke();
        g.restore();
      }
      g.save(); g.globalAlpha = alpha * (.62 + .38 * depth);
      disc(g, s.x, s.y, r0 * (.84 + .2 * depth), m, 1);
      if (i === 2) { // Earth's moon
        const ma = t * 2.2 + a, mr = r0 * 2.3;
        g.globalAlpha = alpha * (.6 + .3 * Math.cos(ma));
        g.fillStyle = "rgba(226,228,236,.9)";
        g.beginPath(); g.arc(s.x + Math.cos(ma) * mr, s.y + Math.sin(ma) * mr * .55, Math.max(.7, r0 * .22), 0, TAU); g.fill();
      }
      g.restore();
    });
  }

  // Warm sun glare peeking out just behind the planet's left limb; the WebGL disc covers its right half.
  function drawFlare(cx, cy, pr, alpha) {
    if (alpha <= .002) return;
    const fx = cx + pr * 1.02, fy = cy + pr * .02;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.globalAlpha = alpha;
    const glow = (r, stops) => {
      const g = ctx.createRadialGradient(fx, fy, 0, fx, fy, r);
      for (const [o, c] of stops) g.addColorStop(o, c);
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(fx, fy, r, 0, TAU); ctx.fill();
    };
    glow(pr * 1.7, [[0, "rgba(255,150,64,.10)"], [.35, "rgba(255,120,40,.05)"], [1, "rgba(255,90,20,0)"]]);
    glow(pr * .55, [[0, "rgba(255,210,140,.30)"], [.3, "rgba(255,150,64,.15)"], [1, "rgba(255,110,30,0)"]]);
    glow(pr * .18, [[0, "rgba(255,238,200,.55)"], [.35, "rgba(255,190,110,.28)"], [1, "rgba(255,140,50,0)"]]);
    glow(pr * .055, [[0, "rgba(255,255,255,.95)"], [.5, "rgba(255,244,220,.6)"], [1, "rgba(255,200,130,0)"]]);
    ctx.save();
    ctx.translate(fx, fy);
    ctx.scale(pr * 1.9, pr * .04);
    const sg = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    sg.addColorStop(0, "rgba(255,240,210,.34)"); sg.addColorStop(.25, "rgba(255,190,120,.14)"); sg.addColorStop(1, "rgba(255,150,70,0)");
    ctx.fillStyle = sg;
    ctx.beginPath(); ctx.arc(0, 0, 1, 0, TAU); ctx.fill();
    ctx.restore();
    ctx.restore();
  }

  // Simple 2D fallback if WebGL or a texture is unavailable.
  function drawFallback(b, cx, cy, pr, alpha) {
    if (alpha <= .002) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    const col = b.glow;
    const halo = ctx.createRadialGradient(cx, cy, pr * .7, cx, cy, pr * 2.2);
    halo.addColorStop(0, rgb(col, b.sun ? .55 : .24)); halo.addColorStop(1, rgb(col, 0));
    ctx.fillStyle = halo;
    ctx.beginPath(); ctx.arc(cx, cy, pr * 2.2, 0, TAU); ctx.fill();
    if (b.ring) {
      ctx.strokeStyle = "rgba(226,206,170,.45)"; ctx.lineWidth = pr * .26;
      ctx.beginPath(); ctx.ellipse(cx, cy, pr * 1.7, pr * .5, b.roll || 0, 0, TAU); ctx.stroke();
    }
    const g = ctx.createRadialGradient(cx - pr * .35, cy - pr * .35, pr * .05, cx, cy, pr * 1.05);
    if (b.sun) { g.addColorStop(0, "#fff6df"); g.addColorStop(.55, "#ffbe58"); g.addColorStop(1, "#b85a1c"); }
    else { g.addColorStop(0, rgb(lighten(col, .45))); g.addColorStop(.55, rgb(col)); g.addColorStop(1, rgb(col.map(v => v * .28))); }
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(cx, cy, pr, 0, TAU); ctx.fill();
    ctx.restore();
  }

  // ---------- WebGL pass ----------
  function drawPass(b, cx, cy, pr, alpha, t, r) {
    if (!glOk || alpha <= .002) return false;
    if (!texReady[b.tex]) return false;
    r = r || { yaw: 0, pitch: 0 };
    const br = b.ring === 1 ? b.outer : b.ring ? 1.95 : 1.12;
    const ext = (b.sun ? 2.8 : Math.max(br, 1.7)) * pr * dpr;
    const gx = cx * dpr, gy = glCv.height - cy * dpr;
    gl.enable(gl.SCISSOR_TEST);
    gl.scissor(Math.max(0, Math.floor(gx - ext)), Math.max(0, Math.floor(gy - ext)), Math.ceil(ext * 2), Math.ceil(ext * 2));
    gl.uniform2f(U.uRes, glCv.width, glCv.height);
    gl.uniform2f(U.uCenter, gx, gy);
    gl.uniform1f(U.uRadius, pr * dpr);
    gl.uniform1f(U.uAlpha, alpha);
    gl.uniform1f(U.uTime, t);
    gl.uniform1f(U.uSpin, r.yaw);
    gl.uniform1f(U.uDetail, b.detail || 0);
    gl.uniform1f(U.uTiltX, (b.tiltX || 0) + r.pitch);
    gl.uniform1f(U.uRoll, b.roll || 0);
    gl.uniform3f(U.uGlowCol, b.glow[0], b.glow[1], b.glow[2]);
    gl.uniform1f(U.uAtmo, b.atmo || 0);
    gl.uniform1f(U.uSpec, b.spec || 0);
    gl.uniform1f(U.uSun, b.sun ? 1 : 0);
    // light comes from the page centre/top so the lit limb faces the text side
    let lx = .58, ly = .34, lz = .74;
    const ll = Math.hypot(lx, ly, lz);
    lx /= ll; ly /= ll; lz /= ll;
    gl.uniform3f(U.uLight, lx, ly, lz);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, texCache[b.tex]);
    gl.activeTexture(gl.TEXTURE1);
    const cl = b.clouds && texReady[b.clouds] ? texCache[b.clouds] : texCache[b.tex];
    gl.bindTexture(gl.TEXTURE_2D, cl);
    gl.uniform1f(U.uHasClouds, b.clouds && texReady[b.clouds] ? 1 : 0);
    gl.activeTexture(gl.TEXTURE2);
    const rt = b.ring === 1 && texReady.ring ? texCache.ring : texCache[b.tex];
    gl.bindTexture(gl.TEXTURE_2D, rt);
    gl.uniform1f(U.uRingKind, b.ring || 0);
    gl.uniform1f(U.uInner, b.inner || 0);
    gl.uniform1f(U.uOuter, b.outer || 0);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.disable(gl.SCISSOR_TEST);
    return true;
  }

  const moonBody = m => ({ tex: "moon", glow: m.tint || [.72, .72, .74], atmo: .05, spec: 0, tiltX: .12, roll: 0 });
  function drawBodyWithMoon(b, cx, cy, pr, alpha, t, index, r) {
    const moons = [];
    if (b.moons) for (const m of b.moons) {
      const a = t * m.sp + (m.ph || 0) + index * 1.3;
      const y = m.y || .45;
      moons.push({
        x: cx + Math.cos(a) * pr * m.r,
        y: cy + Math.sin(a) * pr * y + Math.cos(a) * pr * y * .45,
        r: Math.max(1.6, pr * m.s),
        behind: Math.sin(a) < 0,
        body: moonBody(m)
      });
    }
    if (!b.sun) drawFlare(cx, cy, pr, alpha);
    if (texReady.moon) for (const m of moons) if (m.behind) drawPass(m.body, m.x, m.y, m.r, alpha * .95, t, { yaw: t * .12, pitch: 0 });
    let ok = drawPass(b, cx, cy, pr, alpha, t, r);
    if (!ok) drawFallback(b, cx, cy, pr, alpha);
    if (texReady.moon) for (const m of moons) if (!m.behind) drawPass(m.body, m.x, m.y, m.r, alpha * .95, t, { yaw: t * .12, pitch: 0 });
  }

  let s = stageAt(), t = 0, last = 0;
  function frame(now) {
    const dt = Math.min(.05, (now - last) / 1000), to = stageAt();
    last = now;
    if (!still && !motionPaused) {
      t += dt;
      for (let i = 0; i < BODIES.length; i++) {
        if (drag && drag.idx === i) continue;
        rot[i].yaw += (BODIES[i].spin || 0) * dt * .35;
      }
    }
    s = still ? Math.round(to) : s + (to - s) * (1 - Math.exp(-dt * 8));
    layout();

    ctx.clearRect(0, 0, W, H);
    if (fctx) fctx.clearRect(0, 0, W, H);
    if (glOk) {
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
    }

    for (const st of stars) {
      const sy = ((st.y + scrollY * st.depth * .06) % (H + 12) + H + 12) % (H + 12) - 6;
      const a = (st.warm ? .5 : .65) * (.65 + .35 * Math.sin(t * st.speed + st.phase));
      ctx.fillStyle = st.warm ? `rgba(255,226,180,${a})` : `rgba(202,220,255,${a})`;
      ctx.fillRect(st.x, sy, st.r, st.r);
    }

    const N = BODIES.length;
    let i0 = Math.floor(clamp(s, 0, N - 1));
    let f = i0 >= N - 1 ? 0 : s - i0;
    const i1 = Math.min(N - 1, i0 + 1);
    const blend = smooth(.25, .75, f);

    let nextActive = active;
    if (f >= .75) nextActive = i1;
    else if (f <= .25) nextActive = i0;
    if (nextActive !== active) active = nextActive;

    const narrow = W < 900;
    const margin = Math.max(12, W * .016);
    const ay = narrow ? mix(MOBILE_Y[i0], MOBILE_Y[i1], blend) : mix(SCENE_POS[i0][1], SCENE_POS[i1][1], blend);
    const base = (narrow ? W * .46 : H * .47) * mix(SCENE_SCALE[i0], SCENE_SCALE[i1], blend) * (narrow ? mix(MOBILE_SCALE[i0], MOBILE_SCALE[i1], blend) : 1);
    const fade = mix(SCENE_GLOW[i0], SCENE_GLOW[i1], blend);
    const cy = H * ay;

    const drawOne = (idx, weight, scale) => {
      if (weight <= .002) return;
      const b = BODIES[idx];
      // whole planet stays inside the viewport, anchored to the right side
      const pr = narrow ? Math.min(base * scale, W * .47 - margin) : Math.min(base * scale, (H - margin * 2) / 2, W * (W < 1300 ? .27 : .36));
      const cx = W - pr - margin;
      if (idx === 0) drawMiniSystem(cx, cy, pr, t, weight * fade);
      drawBodyWithMoon(b, cx, cy, pr, weight * fade, t, idx, rot[idx]);
      if (idx === active) {
        const half = Math.max(28, pr * 1.06);
        // leave the contact links clear of the drag circle
        const gl = idx === 9 ? Math.max(cx - half, W - pr * .72) : cx - half;
        grab.style.left = `${gl}px`;
        grab.style.top = `${cy - half}px`;
        grab.style.width = `${cx + half - gl}px`;
        grab.style.height = `${half * 2}px`;
        grab.style.pointerEvents = (W < 900 || (active === 8 && W < 1300)) ? "none" : "auto";
      }
    };
    if (i0 === i1) drawOne(i0, 1, 1);
    else {
      drawOne(i0, 1 - blend, 1 - .06 * blend);
      drawOne(i1, blend, .94 + .06 * blend);
    }

    requestAnimationFrame(frame);
  }

  initGL();
  resize();
  addEventListener("resize", resize);
  requestAnimationFrame(frame);
}
