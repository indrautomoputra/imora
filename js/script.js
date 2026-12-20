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
    `<div class="tile"><p class="num" data-count="${parseInt(s.value)}">${s.value}</p><p>${tr(`stats.${i}`) || s.label}</p></div>`
  ).join("");
}

function renderFacts() {
  document.getElementById("facts").innerHTML = profile.facts.map((f, i) => {
    const t = tr(`facts.${i}`) || f;
    return `<div><h3>${t.title}</h3><ul class="tags">${t.items.map(x => `<li>${x}</li>`).join("")}</ul></div>`;
  }).join("");
}

function renderSkills() {
  document.getElementById("skills-groups").innerHTML = Object.entries(profile.skills).map(([group, items]) =>
    `<div class="tile"><h3>${tr(`skillGroups.${group}`) || group}</h3>
      <ul>${items.map(s => `<li><i class="${iconClass(s.icon)}" aria-hidden="true"></i>${s.name}</li>`).join("")}</ul></div>`
  ).join("");
}

function renderCerts() {
  document.getElementById("cert-badges").innerHTML = (tr("certs") || certs).map(g =>
    `<div><h3>${g.title}</h3>
      <ul>${g.items.map(c => `<li class="tile"><i class="fas fa-award" aria-hidden="true"></i><span>${c}</span></li>`).join("")}</ul></div>`
  ).join("");
}

// js/scene.js positions these cards as a 3D carousel on scroll
function renderProducts() {
  document.getElementById("products-container").innerHTML = products.map((p, i) => {
    const name = tr(`products.${i}.name`) || p.name;
    const view = tr("lihat") || "Lihat proyek";
    const links = p.links
      ? `<p class="links-label">${tr("trainingSites") || "Situs pelatihan"}</p>
        <ul class="tags">${p.links.map(l => `<li><a href="${l.url}" target="_blank" rel="noopener noreferrer">${l.name}</a></li>`).join("")}</ul>`
      : "";
    const cta = p.url !== "#"
      ? `<a href="${p.url}" target="_blank" rel="noopener noreferrer" class="btn" aria-label="${view}: ${name}">${view} <i class="fas fa-arrow-up-right-from-square" aria-hidden="true"></i></a>`
      : "";
    return `<article class="card">
      <div class="meta"><span>${tr(`types.${p.type}`) || p.type}</span><span>${p.year}</span></div>
      <img src="assets/previews/${p.img}" alt="" width="800" height="450" loading="lazy" />
      <h3>${name}</h3>
      <p>${tr(`products.${i}.desc`) || p.desc}</p>
      ${links}${cta}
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
  updateMotionToggle();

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

function updateMotionToggle() {
  const btn = document.getElementById("motion-toggle");
  btn.title = motionPaused ? tr("motion.play") || "Putar gerak" : tr("motion.pause") || "Jeda gerak";
  btn.setAttribute("aria-label", btn.title);
  btn.querySelector("i").className = motionPaused ? "fas fa-play" : "fas fa-pause";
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
  const spring = { type: "spring", stiffness: 160, damping: 20 };

  // Name lands letter by letter; the label keeps it one name for screen readers
  const name = document.getElementById("hero-name");
  const words = name.textContent.trim().split(/\s+/);
  name.setAttribute("aria-label", words.join(" "));
  name.innerHTML = words.map(w => `<span class="word" aria-hidden="true">${[...w].map(c => `<span class="char">${c}</span>`).join("")}</span>`).join(" ");
  name.style.opacity = 1;
  animate(name.querySelectorAll(".char"), { opacity: [0, 1], y: [80, 0], rotateX: [-90, 0], filter: ["blur(12px)", "blur(0px)"] }, { ...spring, delay: stagger(0.05) });

  document.querySelectorAll("[data-reveal]").forEach(el => {
    inView(el, () => { animate(el, { opacity: [0, 1], y: [50, 0] }, spring); }, { amount: 0.15 });
  });

  document.querySelectorAll("[data-stagger]").forEach(el => {
    inView(el, () => {
      animate(el.children, { opacity: [0, 1], y: [60, 0], rotateX: [-25, 0], scale: [0.94, 1] }, { ...spring, delay: stagger(0.05) })
        .then(() => el.classList.add("is-in"));
    }, { amount: 0.05 });
  });

  document.querySelectorAll("[data-count]").forEach(el => {
    inView(el, () => { countUp(el); }, { amount: 0.6 });
  });
}

document.addEventListener("DOMContentLoaded", function () {
  document.getElementById("year").textContent = new Date().getFullYear();
  document.getElementById("motion-toggle").onclick = () => { motionPaused = !motionPaused; updateMotionToggle(); };

  applyLang();
  initMotion();
  initScene();
});
