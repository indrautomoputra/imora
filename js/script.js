// data icons are bare names ("fa-map") unless they carry their own style prefix ("fab fa-react")
const iconClass = icon => (icon.startsWith("fa-") ? "fas " : "") + icon;

let motionPaused = false; // read by js/scene.js

function tr(key) {
  if (currentLang === "id") return null;
  const keys = key.split(".");
  let val = en;
  for (const k of keys) {
    if (val == null) return null;
    if (Array.isArray(val)) {
      const idx = parseInt(k);
      if (isNaN(idx) || idx >= val.length) return null;
      val = val[idx];
    } else {
      val = val[k];
    }
  }
  return val;
}

function renderStats() {
  document.getElementById("stats-container").innerHTML = profile.stats.map((s, i) =>
    `<div class="stat"><p class="num" data-count="${parseInt(s.value)}">${s.value}</p><p class="stat-label mono">${tr(`stats.${i}`) || s.label}</p></div>`
  ).join("");
}

function renderFacts() {
  document.getElementById("facts").innerHTML = profile.facts.map((f, i) => {
    const t = tr(`facts.${i}`) || f;
    return `<div class="fact"><h3 class="mono">${t.title}</h3><ul class="fact-items">${t.items.map(x => `<li>${x}</li>`).join("")}</ul></div>`;
  }).join("");
}

function renderSkills() {
  document.getElementById("skills-groups").innerHTML = Object.entries(profile.skills).map(([group, items]) =>
    `<div class="skill-group"><h3 class="mono">${tr(`skillGroups.${group}`) || group}</h3>
      <ul>${items.map(s => `<li><i class="${iconClass(s.icon)}" aria-hidden="true"></i><span>${s.name}</span></li>`).join("")}</ul></div>`
  ).join("");
}

function renderCerts() {
  document.getElementById("cert-badges").innerHTML = (tr("certs") || certs).map(g =>
    `<div class="cert-group"><h3 class="mono">${g.title}</h3>
      <ul>${g.items.map(c => `<li>${c}</li>`).join("")}</ul></div>`
  ).join("");
}

function renderProducts() {
  document.getElementById("products-container").innerHTML = products.map((p, i) => {
    const name = tr(`products.${i}.name`) || p.name;
    const view = tr("lihat") || "Lihat proyek";
    const links = p.links
      ? `<p class="links-label mono">${tr("trainingSites") || "Situs pelatihan"}</p>
        <ul class="tags">${p.links.map(l => `<li><a href="${l.url}" target="_blank" rel="noopener noreferrer">${l.name}</a></li>`).join("")}</ul>`
      : "";
    const cta = p.url !== "#"
      ? `<a href="${p.url}" target="_blank" rel="noopener noreferrer" class="card-link" aria-label="${view}: ${name}">${view} <i class="fas fa-arrow-up-right-from-square" aria-hidden="true"></i></a>`
      : "";
    return `<article class="card">
      <div class="card-media"><img src="assets/previews/${p.img}" alt="" width="800" height="450" loading="lazy" /><span class="card-no mono">${String(i + 1).padStart(2, "0")}</span></div>
      <div class="card-body">
        <div class="meta mono"><span>${tr(`types.${p.type}`) || p.type}</span><span>${p.year}</span></div>
        <h3>${name}</h3>
        <p>${tr(`products.${i}.desc`) || p.desc}</p>
        ${links}${cta}
      </div>
    </article>`;
  }).join("");
}

function applyLang() {
  document.documentElement.lang = currentLang;

  document.querySelectorAll("[data-i18n]").forEach(el => {
    if (!el.dataset.i18nId) el.dataset.i18nId = el.textContent;
    el.textContent = tr(el.dataset.i18n) || el.dataset.i18nId;
  });

  document.querySelector("#lang-toggle span").textContent = currentLang === "id" ? "EN" : "ID";

  renderStats();
  renderFacts();
  renderSkills();
  renderCerts();
  renderProducts();
}

function switchLang() {
  currentLang = currentLang === "id" ? "en" : "id";
  // localStorage throws when the browser blocks site storage; the toggle still works, it just isn't remembered
  try { localStorage.setItem("lang", currentLang); } catch (e) {}
  applyLang();
}

// Generative space-ambient arpeggio (Web Audio), starts on first user interaction.
let audioCtx = null, musicGain = null, musicBus = null, musicStarted = false, arpStep = 0, chordIdx = 0, padVoices = [];
const PROG = [[146.83, 220, 293.66, 369.99], [123.47, 185, 246.94, 369.99], [98, 146.83, 196, 293.66], [110, 164.81, 220, 329.63]];
const ARP = [0, 1, 2, 3, 2, 1, 3, 1];

function setupMusic() {
  audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  musicGain = audioCtx.createGain();
  musicGain.gain.value = 0;
  musicGain.connect(audioCtx.destination);
  const lp = audioCtx.createBiquadFilter();
  lp.type = "lowpass"; lp.frequency.value = 1400; lp.Q.value = 0.5;
  lp.connect(musicGain);
  const delay = audioCtx.createDelay(1), fb = audioCtx.createGain(), wet = audioCtx.createGain();
  delay.delayTime.value = 0.42; fb.gain.value = 0.36; wet.gain.value = 0.28;
  delay.connect(fb); fb.connect(delay); delay.connect(wet); wet.connect(musicGain);
  musicBus = audioCtx.createGain(); musicBus.gain.value = 0.5;
  musicBus.connect(lp); musicBus.connect(delay);
  padVoices = PROG[0].map((f, i) => {
    const o = audioCtx.createOscillator(), g = audioCtx.createGain();
    o.type = "sine"; o.frequency.value = f / 2; g.gain.value = 0.05;
    o.connect(g); g.connect(musicBus); o.start();
    return { o, g };
  });
}

function pluck(f, when, vol) {
  const o = audioCtx.createOscillator(), g = audioCtx.createGain();
  o.type = "triangle"; o.frequency.value = f;
  g.gain.setValueAtTime(0, when);
  g.gain.linearRampToValueAtTime(vol, when + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, when + 1.8);
  o.connect(g); g.connect(musicBus); o.start(when); o.stop(when + 1.9);
}

function arpTick() {
  const now = audioCtx.currentTime;
  const c = PROG[chordIdx];
  if (arpStep % 32 === 0 && arpStep > 0) {
    chordIdx = (chordIdx + 1) % PROG.length;
    padVoices.forEach((v, i) => v.o.frequency.setTargetAtTime(PROG[chordIdx][i] / 2, now, 1.6));
  }
  if (arpStep % 2 === 0 || Math.random() < 0.25) pluck(c[ARP[arpStep % 8]] * 2, now, arpStep % 8 === 0 ? 0.05 : 0.032);
  if (arpStep % 16 === 0) pluck(c[0] / 2, now, 0.07);
  arpStep++;
}

function startMusic() {
  if (musicStarted) return;
  musicStarted = true;
  try {
    setupMusic();
    audioCtx.resume();
    musicGain.gain.setTargetAtTime(0.14, audioCtx.currentTime, 0.8);
    setInterval(arpTick, 390);
    arpTick();
  } catch (e) { musicStarted = false; }
}

function toggleMobileMenu() {
  const open = !document.getElementById("mobile-menu").classList.toggle("hidden");
  const btn = document.getElementById("menu-toggle");
  btn.setAttribute("aria-expanded", open);
  btn.querySelector("i").className = open ? "fas fa-xmark" : "fas fa-bars";
}

function closeMobileMenu() {
  if (!document.getElementById("mobile-menu").classList.contains("hidden")) toggleMobileMenu();
}

// Counts up inside the element's own text, so "4,6 juta+ liter" and "4.6+ million liters" keep their wording
function countUp(el) {
  const target = +el.dataset.count, digits = target % 1 ? 1 : 0, shown = el.textContent;
  Motion.animate(0, target, {
    duration: 1.6, ease: [0.2, 0.8, 0.2, 1],
    onUpdate: v => {
      const text = el.dataset.i18n ? tr(el.dataset.i18n) || el.dataset.i18nId : shown;
      el.textContent = text.replace(/[\d.,]+/, v.toLocaleString(currentLang, { minimumFractionDigits: digits, maximumFractionDigits: digits }));
    }
  });
}

// One-off entrance animations (Motion). Skipped entirely under prefers-reduced-motion;
// the CSS only hides [data-reveal]/[data-stagger] when motion is allowed, so content is never stuck hidden.
function initMotion() {
  if (!window.Motion) { document.documentElement.classList.remove("js"); return; }
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const { animate, inView, stagger } = Motion;
  const ease = [0.2, 0.75, 0.2, 1];

  // Name lands letter by letter; the label keeps it one name for screen readers
  const name = document.getElementById("hero-name");
  const words = name.textContent.trim().split(/\s+/);
  name.setAttribute("aria-label", words.join(" "));
  name.innerHTML = words.map(w => `<span class="word" aria-hidden="true">${[...w].map(c => `<span class="char">${c}</span>`).join("")}</span>`).join(" ");
  name.style.opacity = 1;
  animate(name.querySelectorAll(".char"), { opacity: [0, 1], y: [70, 0], filter: ["blur(10px)", "blur(0px)"] }, { duration: 0.9, ease, delay: stagger(0.035) });

  document.querySelectorAll("[data-reveal]").forEach(el => {
    inView(el, () => { animate(el, { opacity: [0, 1], y: [28, 0] }, { duration: 0.7, ease }); }, { amount: 0.15 });
  });

  document.querySelectorAll("[data-stagger]").forEach(el => {
    inView(el, () => {
      animate(el.children, { opacity: [0, 1], y: [26, 0] }, { duration: 0.65, ease, delay: stagger(0.05) })
        .then(() => el.classList.add("is-in"));
    }, { amount: 0.05 });
  });

  document.querySelectorAll("[data-count]").forEach(el => {
    inView(el, () => { countUp(el); }, { amount: 0.6 });
  });
}

document.addEventListener("DOMContentLoaded", function () {
  document.getElementById("year").textContent = new Date().getFullYear();
  ["pointerdown", "keydown", "touchstart", "wheel"].forEach(ev => addEventListener(ev, startMusic, { once: true, passive: true }));

  applyLang();
  initMotion();
  initScene();
});
