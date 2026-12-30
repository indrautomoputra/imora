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

const newTab = `target="_blank" rel="noopener noreferrer"`;

function renderStats() {
  document.getElementById("stats-container").innerHTML = profile.stats.map((s, i) =>
    `<li><strong>${s.value}</strong> ${tr(`stats.${i}`) || s.label}</li>`
  ).join("");
}

function renderSkills() {
  document.getElementById("skills-groups").innerHTML = Object.entries(profile.skills).map(([group, items]) =>
    `<div><dt>${tr(`skillGroups.${group}`) || group}</dt><dd>${items.join(", ")}</dd></div>`
  ).join("");
}

function renderCerts() {
  document.getElementById("cert-badges").innerHTML = (tr("certs") || certs).map(g =>
    `<h3>${g.title}</h3><ul>${g.items.map(c => `<li>${c}</li>`).join("")}</ul>`
  ).join("");
}

function renderProducts() {
  const view = tr("lihat") || "Buka proyek";
  document.getElementById("products-container").innerHTML = products.map((p, i) => {
    const name = tr(`products.${i}.name`) || p.name;
    // the title link covers the whole card (see .card a::after)
    const title = p.url !== "#" ? `<a href="${p.url}" ${newTab}>${name}</a>` : name;
    return `<article class="card">
      <img src="assets/previews/${p.img}" alt="" width="800" height="500" loading="lazy" />
      <p class="meta">${tr(`types.${p.type}`) || p.type}, ${p.year}</p>
      <h3>${title}</h3>
      <p>${tr(`products.${i}.desc`) || p.desc}</p>
      ${p.url !== "#" ? `<span class="open" aria-hidden="true">${view}</span>` : ""}
    </article>`;
  }).join("");
}

function renderWorks() {
  document.getElementById("works-container").innerHTML = works.map((w, i) => {
    const name = tr(`works.${i}.name`) || w.name;
    const links = w.links
      ? `<p class="links">${w.links.map(l => `<a href="${l.url}" ${newTab}>${l.name}</a>`).join("")}</p>`
      : "";
    return `<li>
      <h4>${w.url !== "#" ? `<a href="${w.url}" ${newTab}>${name}</a>` : name}</h4><span class="meta">${w.year}</span>
      <p>${tr(`works.${i}.desc`) || w.desc}</p>${links}
    </li>`;
  }).join("");
}

function applyLang() {
  document.documentElement.lang = currentLang;

  document.querySelectorAll("[data-i18n]").forEach(el => {
    if (!el.dataset.i18nId) el.dataset.i18nId = el.textContent;
    el.textContent = tr(el.dataset.i18n) || el.dataset.i18nId;
  });

  document.getElementById("lang-toggle").textContent = currentLang === "id" ? "EN" : "ID";

  renderStats();
  renderSkills();
  renderCerts();
  renderProducts();
  renderWorks();
}

function switchLang() {
  currentLang = currentLang === "id" ? "en" : "id";
  // localStorage throws when the browser blocks site storage; the toggle still works, it just isn't remembered
  try { localStorage.setItem("lang", currentLang); } catch (e) {}
  applyLang();
}

document.getElementById("year").textContent = new Date().getFullYear();
applyLang();
