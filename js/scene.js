// The fixed 3D background and everything driven by scroll position.
// One raw WebGL point cloud: each .stage in index.html shows one shape, and the points morph into the next
// shape over the end of the stage. Stage order = index in SHAPE / A / B / TILT / DIM; SHAPE picks the shader branch.
const CLOUD_VS = `
  precision highp float;
  attribute vec3 a;               // grid u, grid v, random
  uniform float k0, k1, m, t, aspect, tilt, spin, size;
  uniform vec2 mouse, off;
  varying float vh, vr;
  float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
  vec3 shape(float k) {
    vec2 g = (a.xy - .5) * 5.4;
    if (k < .5) {                 // globe
      float p = a.x * 6.28318, q = acos(1. - 2. * a.y);
      return (1.32 + .05 * sin(p * 5. + t) * sin(q * 6. + t * .7)) * vec3(sin(q) * cos(p), cos(q), sin(q) * sin(p));
    }
    if (k < 1.5) { float d = length(g); return vec3(g.x, .55 * sin(d * 6. - t * 3.2) * exp(-d * .65) - .3, g.y); }        // seismic ripple
    if (k < 2.5) return vec3(g.x, .2 * sin(g.x * 1.8 + t * 1.5) + .16 * sin(g.y * 2.6 + g.x + t * 1.9) + .07 * sin(g.x * 6. - t * 2.6) - .35, g.y); // flood
    if (k < 3.5) { float r = abs(sin(g.x * 1.5 + sin(g.y * 1.2) * 1.3)) * .55 + abs(sin(g.y * 2.1 + g.x * .7)) * .3; return vec3(g.x, .75 - r * 1.5, g.y); } // dry ridges
    if (k < 4.5) {                // data bars
      vec2 c = floor(a.xy * 14.), l = fract(a.xy * 14.) - .5;
      float h = .12 + 1.7 * pow(hash(c), 2.4) * (.85 + .15 * sin(t + hash(c + 3.) * 6.));
      vec2 q = ((c + .5) / 14. - .5) * 4.4 + l * .2;
      return vec3(q.x, a.z * h - .75, q.y);
    }
    float r = .5 + 2.5 * sqrt(a.y), w = a.x * 6.28318 + r * 1.6 + t * .12;                                                // spiral
    return vec3(r * cos(w), (a.z - .5) * .35, r * sin(w));
  }
  void main() {
    float f = smoothstep(0., 1., clamp(m * 1.6 - a.z * .6, 0., 1.)); // each point leaves at its own moment
    vec3 p = mix(shape(k0), shape(k1), f);
    p += sin(f * 3.14159) * .55 * (vec3(hash(a.xy), hash(a.yx + 1.), hash(a.xy + 2.)) - .5);
    vh = p.y;
    float y = spin + mouse.x * .25, x = tilt + mouse.y * .15;
    p.xz = mat2(cos(y), -sin(y), sin(y), cos(y)) * p.xz;
    p.yz = mat2(cos(x), sin(x), -sin(x), cos(x)) * p.yz;
    p.xy += off; p.z -= 4.3;
    gl_Position = vec4(p.x * 1.75 / max(aspect, .62), p.y * 1.75 * min(1., aspect / .62), -p.z * .5, -p.z);
    gl_PointSize = size * (.6 + a.z) * 4.3 / max(-p.z, .6);
    vr = smoothstep(.5, 1.6, -p.z) * (1. - smoothstep(4.5, 7.5, -p.z) * .75);
  }`;
const CLOUD_FS = `
  precision mediump float;
  varying float vh, vr; uniform vec3 ca, cb; uniform float dim;
  void main() {
    float d = length(gl_PointCoord - .5);
    gl_FragColor = vec4(mix(ca, cb, clamp(vh * .8 + .5, 0., 1.)), smoothstep(.5, .1, d) * vr * dim);
  }`;
const SKY_VS = `attribute vec2 a; varying vec2 u; void main() { u = a * .5 + .5; gl_Position = vec4(a, 0., 1.); }`;
const SKY_FS = `
  precision highp float;
  varying vec2 u; uniform vec3 ca, cb; uniform float t, dim;
  void main() {                   // aurora curtains: sharp lower edge, long fade upward
    vec3 c = vec3(.011, .04, .05) + cb * .035 * (1. - u.y);
    for (int i = 0; i < 3; i++) {
      float n = float(i), x = u.x * (1.5 + n * .6) + n * 1.9;
      float e = .46 + n * .13 + .11 * sin(x * 2.1 + t * .16) + .05 * sin(x * 5.3 - t * .23);
      float d = u.y - e;
      float glow = d > 0. ? exp(-d * 4.2) : exp(d * 26.);
      float ray = .62 + .38 * sin(x * 24. + sin(x * 7. + t * .35) * 3.);
      c += glow * ray * mix(ca, cb, clamp(d * 2.4 + n * .25, 0., 1.)) * .3 * (.55 + .45 * sin(x * 1.3 + t * .12 + n));
    }
    c += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5) - .5) / 160.; // hide banding
    gl_FragColor = vec4(c * mix(.7, 1., dim), 1.);
  }`;

// 0 globe, 1 earthquake ripple, 2 flood, 3 dry ridges, 4 data bars, 5 spiral
// Stages: hero, 2016, 2018, 2020, 2021, 2022, 2024, 2026, about to portfolio, contact
const SHAPE = [0, 3, 1, 2, 1, 5, 3, 4, 5, 0];
const A = [[.1,.85,.65], [.55,.4,.25], [1,.3,.22], [.08,.4,1], [.75,.25,.6], [.1,.7,.6], [1,.5,.12], [.1,.9,.6], [.1,.6,.75], [.1,.85,.65]];
const B = [[.35,.6,1], [.55,.95,.6], [1,.72,.3], [.4,.95,1], [1,.6,.5], [.6,.8,1], [1,.86,.5], [.75,1,.45], [.5,.5,1], [.95,.5,.8]];
const TILT = [.25, .42, .5, .4, .5, .8, .42, .48, .95, .2];
const DIM = [1, 1, 1, 1, 1, 1, 1, 1, .4, .35];

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
function mix(arr, s) {
  const i = Math.min(arr.length - 2, Math.floor(s)), f = s - i, x = arr[i], y = arr[i + 1];
  return Array.isArray(x) ? x.map((v, j) => v + (y[j] - v) * f) : x + (y - x) * f;
}

// Returns draw(stage, time, mouse), or null when WebGL is unavailable (the CSS gradient on #scene stays)
function createRenderer(cv) {
  const gl = cv.getContext("webgl", { alpha: false, antialias: false });
  if (!gl) return null;
  const program = (vs, fs) => {
    const p = gl.createProgram();
    [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(([type, src]) => {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src); gl.compileShader(sh); gl.attachShader(p, sh);
    });
    gl.linkProgram(p);
    const u = {};
    for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0; i < n; i++) {
      const { name } = gl.getActiveUniform(p, i);
      u[name] = gl.getUniformLocation(p, name);
    }
    return { p, u, a: gl.getAttribLocation(p, "a"), ok: gl.getProgramParameter(p, gl.LINK_STATUS) };
  };
  const buffer = data => {
    const b = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    return b;
  };
  const n = innerWidth < 700 ? 120 : 180, pts = new Float32Array(n * n * 3); // fewer points on phones
  for (let i = 0; i < n * n; i++) pts.set([(i % n + .5) / n, (Math.floor(i / n) + .5) / n, Math.random()], i * 3);
  const cloud = program(CLOUD_VS, CLOUD_FS), sky = program(SKY_VS, SKY_FS);
  if (!cloud.ok || !sky.ok) return null;
  const cloudBuf = buffer(pts), skyBuf = buffer(new Float32Array([-1, -1, 3, -1, -1, 3]));
  const use = (prog, buf, size) => {
    gl.useProgram(prog.p); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.enableVertexAttribArray(prog.a); gl.vertexAttribPointer(prog.a, size, gl.FLOAT, false, 0, 0);
  };
  const dpr = Math.min(devicePixelRatio, 1.5);
  cv.width = 0; // force a viewport update on the first draw, also after a restored context
  return (s, t, mouse) => {
    const w = Math.round(cv.clientWidth * dpr), h = Math.round(cv.clientHeight * dpr);
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; gl.viewport(0, 0, w, h); }
    const ca = mix(A, s), cb = mix(B, s), dim = mix(DIM, s), hero = clamp(1 - s), end = clamp(s - SHAPE.length + 2);
    const k = Math.min(SHAPE.length - 2, Math.floor(s));
    gl.disable(gl.BLEND);
    use(sky, skyBuf, 2);
    gl.uniform3fv(sky.u.ca, ca); gl.uniform3fv(sky.u.cb, cb); gl.uniform1f(sky.u.t, t); gl.uniform1f(sky.u.dim, dim);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
    use(cloud, cloudBuf, 3);
    const u = cloud.u;
    gl.uniform3fv(u.ca, ca); gl.uniform3fv(u.cb, cb); gl.uniform1f(u.dim, dim * .85);
    gl.uniform1f(u.k0, SHAPE[k]); gl.uniform1f(u.k1, SHAPE[k + 1]); gl.uniform1f(u.m, s - k); gl.uniform1f(u.t, t); gl.uniform1f(u.aspect, w / h); gl.uniform1f(u.tilt, mix(TILT, s));
    gl.uniform2f(u.off, w > h ? 1.15 * (hero + end) : 0, w > h ? 0 : .95 * (hero - end)); // globe sits beside the hero and contact text; on phones above the name, below the contacts
    gl.uniform1f(u.spin, t * .09 + s * .55); gl.uniform1f(u.size, 2.5 * dpr); gl.uniform2fv(u.mouse, mouse);
    gl.drawArrays(gl.POINTS, 0, n * n);
  };
}

function initScene() {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const cv = document.getElementById("scene"), bar = document.getElementById("scroll-bar");
  const stages = [...document.querySelectorAll(".stage")], chapters = [...document.querySelectorAll(".chapter")];
  const section = document.getElementById("portofolio"), ring = document.getElementById("products-container");
  if (!still) section.style.height = `${100 + products.length * 45}vh`;

  let draw = createRenderer(cv);
  cv.addEventListener("webglcontextlost", e => { e.preventDefault(); draw = null; });
  cv.addEventListener("webglcontextrestored", () => { draw = createRenderer(cv); });

  // 2.4 = stage 2, 40% of the way to the shape of stage 3
  function stageAt() {
    const mid = innerHeight / 2;
    let s = 0;
    stages.forEach((el, i) => {
      const r = el.getBoundingClientRect(), span = Math.min(innerHeight * .66, r.height * .3);
      if (r.top <= mid) s = i + (i < stages.length - 1 ? clamp((mid - r.bottom + span) / span) : 0);
    });
    return s;
  }

  function layout(mouse) {
    bar.style.transform = `scaleX(${scrollY / (document.documentElement.scrollHeight - innerHeight)})`;
    if (still) return;
    chapters.forEach(el => {
      const r = el.getBoundingClientRect(), q = -r.top / (r.height - innerHeight); // 0..1 while pinned
      if (q < -1 || q > 2) return;
      const inn = clamp((q + .45) / .4), out = clamp((q - .85) / .45), show = Math.min(inn, 1 - out), panel = el.querySelector(".panel");
      panel.style.opacity = show;
      panel.style.transform = `translateY(${(1 - inn) * 120 - out * 120}px) rotateX(${(inn - 1 + out) * 40}deg) rotateY(${mouse[0] * 7}deg) scale(${.85 + .15 * show})`;
      el.querySelector(".year").style.transform = `translateX(${(.5 - q) * 35}%)`;
    });
    const r = section.getBoundingClientRect();
    if (r.top > innerHeight || r.bottom < 0) return;
    const cards = [...ring.children], at = clamp(-r.top / (r.height - innerHeight)) * (cards.length - 1);
    cards.forEach((c, i) => {
      const d = i - at, far = Math.abs(d);
      c.style.transform = `translateX(${d * 82}%) translateZ(${-far * 190}px) rotateY(${clamp(d, -2, 2) * -32}deg)`;
      c.style.opacity = clamp(1.15 - far * .42);
      c.style.zIndex = 50 - Math.round(far * 5);
      c.style.pointerEvents = i === Math.round(at) ? "auto" : "none";
    });
  }

  // Tabbing into a card scrolls it to the front
  if (!still) ring.addEventListener("focusin", e => {
    if (!e.target.matches(":focus-visible")) return;
    const i = [...ring.children].indexOf(e.target.closest(".card"));
    const top = section.getBoundingClientRect().top + scrollY;
    scrollTo({ top: top + (section.offsetHeight - innerHeight) * i / (ring.children.length - 1), behavior: "instant" });
  });

  let s = stageAt(), t = 0, last = 0, target = [0, 0], mouse = [0, 0];
  if (!still) addEventListener("pointermove", e => {
    if (e.pointerType === "mouse") target = [e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1];
  }, { passive: true });

  function frame(now) {
    const dt = Math.min(.05, (now - last) / 1000), to = stageAt();
    last = now;
    if (!still && !motionPaused) {
      t += dt;
      mouse = mouse.map((v, i) => v + (target[i] - v) * Math.min(1, dt * 4));
    }
    s = still ? Math.round(to) : s + (to - s) * Math.min(1, dt * 7);
    layout(mouse);
    if (draw) draw(s, t, mouse);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
