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

const metaOf = p => {
  const type = tr(`types.${p.type}`) || p.type;
  return `${type[0].toUpperCase()}${type.slice(1)} • ${p.year}`;
};
const coverOf = p => `<span class="art" style="--c:${p.color}"><img src="assets/previews/${p.img}" alt="" width="800" height="500" /></span>`;

function renderProducts() {
  document.getElementById("products-container").innerHTML = products.map((p, i) => `<article class="card">
      ${coverOf(p)}
      <h3><button type="button" data-act="pick" data-i="${i}">${tr(`products.${i}.name`) || p.name}</button></h3>
      <p>${metaOf(p)}</p>
    </article>`).join("");
}

function renderWorks() {
  document.getElementById("works-container").innerHTML = works.map((w, i) => {
    const name = tr(`works.${i}.name`) || w.name;
    const links = w.links
      ? `<p class="links">${w.links.map(l => `<a href="${l.url}" ${newTab}>${l.name}</a>`).join("")}</p>`
      : "";
    return `<li>
      <h4>${w.url !== "#" ? `<a href="${w.url}" ${newTab}>${name}</a>` : name}</h4><span class="year">${w.year}</span>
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

  const toggle = document.getElementById("lang-toggle");
  toggle.textContent = currentLang === "id" ? "EN" : "ID";
  toggle.setAttribute("aria-label", currentLang === "id" ? "Switch to English" : "Ganti ke Bahasa Indonesia");
  document.querySelectorAll("[data-label]").forEach(el => el.setAttribute("aria-label", label(el.dataset.label)));

  renderStats();
  renderSkills();
  renderCerts();
  renderProducts();
  renderWorks();
  showTrack();
}

// localStorage throws when the browser blocks site storage; the toggles still work, they just aren't remembered
function save(key, value) { try { localStorage.setItem(key, value); } catch (e) {} }

function switchLang() {
  currentLang = currentLang === "id" ? "en" : "id";
  save("lang", currentLang);
  applyLang();
}

// ---------- Player: steps through the projects, TRACK_SECONDS each ----------
const TRACK_SECONDS = 14;
const now = document.getElementById("now");
let track = 0, elapsed = 0, playing = false, lastFrame = 0, musicOn = true;
try { musicOn = localStorage.getItem("music") !== "off"; } catch (e) {}

const labelsId = { menu: "Menu", player: "Pemutar proyek", prev: "Proyek sebelumnya", next: "Proyek berikutnya", play: "Putar", pause: "Jeda", details: "Lihat rincian proyek", close: "Tutup",
  light: "Pakai tema terang", dark: "Pakai tema gelap", musicOn: "Nyalakan musik", musicOff: "Matikan musik", musicBox: "Musik latar" };
const label = key => tr(`labels.${key}`) || labelsId[key];
const all = (sel, fn) => document.querySelectorAll(sel).forEach(fn);
const clock = s => `0:${String(Math.floor(s)).padStart(2, "0")}`;

function showTrack() {
  const p = products[track];
  document.documentElement.style.setProperty("--c", p.color);
  all(".t-name", el => { el.textContent = tr(`products.${track}.name`) || p.name; });
  all(".t-meta", el => { el.textContent = metaOf(p); });
  all(".cover", el => { el.innerHTML = coverOf(p); });
  all(".t-link", el => { el.hidden = p.url === "#"; el.href = p.url; });
  // one "lyric" line per phrase of the description
  document.getElementById("lyrics").innerHTML = (tr(`products.${track}.desc`) || p.desc).split(/(?<=[,:.])\s+/).map(l => `<span>${l}</span>`).join(" ");
  all(".card", (el, i) => el.classList.toggle("current", i === track));
  showState();
  showTime();
}

function showState() {
  document.documentElement.classList.toggle("playing", playing);
  all("[data-act=toggle]", el => {
    el.setAttribute("aria-label", label(playing ? "pause" : "play"));
    el.querySelector("use").setAttribute("href", playing ? "#i-pause" : "#i-play");
  });
  all("[data-act=music]", el => {
    el.setAttribute("aria-label", label(musicOn ? "musicOff" : "musicOn"));
    el.querySelector("use").setAttribute("href", musicOn ? "#i-note" : "#i-note-off");
  });
  const light = document.documentElement.dataset.theme === "light", theme = document.querySelector("[data-act=theme]");
  theme.setAttribute("aria-label", label(light ? "dark" : "light"));
  theme.querySelector("use").setAttribute("href", light ? "#i-moon" : "#i-sun");
  document.querySelector("meta[name=theme-color]").content = light ? "#f5f3f8" : "#0c0a0e";
}

function showTime() {
  const part = elapsed / TRACK_SECONDS, lines = document.getElementById("lyrics").children;
  document.documentElement.style.setProperty("--p", part);
  all(".t-time", el => { el.textContent = `${clock(elapsed)} / ${clock(TRACK_SECONDS)}`; });
  const line = lines[Math.min(lines.length - 1, Math.floor(part * lines.length))];
  if (line.classList.contains("on")) return;
  [...lines].forEach(l => l.classList.toggle("on", l === line));
  if (playing && now.open) line.scrollIntoView({ block: "nearest" }); // follows along when the text does not fit
}

function go(i) {
  track = (i + products.length) % products.length;
  elapsed = 0;
  showTrack();
  document.querySelector(".now-body").scrollTop = 0;
}

function setPlaying(on) {
  if (on && !playing) { lastFrame = performance.now(); requestAnimationFrame(tick); }
  playing = on;
  showState();
  syncMusic();
}

// ---------- Background music: the official YouTube player, loaded only when it is first needed ----------
const musicBox = document.getElementById("music");
// Where the side menu has no room for the video (it must stay visible), music plays only in the now playing view
const roomy = matchMedia("(min-width: 820px) and (min-height: 640px)");
let yt = null, ytReady = false;

function syncMusic() {
  const on = playing && musicOn && (roomy.matches || now.open);
  if (on && !yt) return loadMusic();
  if (ytReady) on ? yt.playVideo() : yt.pauseVideo();
  if (yt) showMusicBox(on);
}

function showMusicBox(on) {
  musicBox.hidden = !on;
  document.documentElement.classList.toggle("music", on);
}

function loadMusic() {
  yt = {}; // loading
  roomy.onchange = syncMusic;
  showMusicBox(true);
  window.onYouTubeIframeAPIReady = () => {
    yt = new YT.Player("yt", {
      host: "https://www.youtube-nocookie.com",
      width: 240, height: 200, videoId: musicVideo,
      playerVars: { playsinline: 1, loop: 1, playlist: musicVideo },
      events: { onReady: () => { ytReady = true; yt.setVolume(35); syncMusic(); }, onAutoplayBlocked: waitForClick, onError: dropMusic }
    });
  };
  const s = document.createElement("script");
  s.src = "https://www.youtube.com/iframe_api";
  s.onerror = dropMusic;
  document.head.append(s);
}

// Browsers block sound until the visitor has clicked something: show "paused" and start on the first click
function waitForClick() {
  setPlaying(false);
  document.addEventListener("click", () => { if (!playing && musicOn) setPlaying(true); }, { once: true });
}

// No connection or the video is gone: the projects keep playing without music
function dropMusic() { musicOn = false; showMusicBox(false); showState(); }

function toggleMusic() {
  musicOn = !musicOn;
  save("music", musicOn ? "on" : "off");
  showState();
  syncMusic();
}

function switchTheme() {
  const root = document.documentElement, next = root.dataset.theme === "light" ? "dark" : "light";
  root.dataset.theme = next;
  save("theme", next);
  showState();
}

// Not showModal(): that would cover the music box and block its controls. The page behind is made inert instead.
const behind = document.querySelectorAll("aside, .tools, main, #player");
function openNow() {
  if (!now.open) now.show();
  behind.forEach(el => { el.inert = true; });
  setPlaying(true);
}
function closeNow() {
  behind.forEach(el => { el.inert = false; });
  now.close();
  syncMusic();
}
document.addEventListener("keydown", e => { if (e.key === "Escape" && now.open) closeNow(); });

function tick(t) {
  if (!playing) return;
  elapsed += Math.min(0.25, Math.max(0, t - lastFrame) / 1000); // a hidden tab does not skip ahead
  lastFrame = t;
  if (elapsed >= TRACK_SECONDS) go(track + 1); else showTime();
  requestAnimationFrame(tick);
}

function setMenu(open) {
  document.querySelector("aside").classList.toggle("open", open);
  document.getElementById("menu-toggle").setAttribute("aria-expanded", open);
}

const actions = {
  prev: () => go(track - 1),
  next: () => go(track + 1),
  toggle: () => setPlaying(!playing),
  open: openNow,
  close: closeNow,
  theme: switchTheme,
  music: toggleMusic,
  pick: el => { go(+el.dataset.i); openNow(); }
};
document.addEventListener("click", e => {
  const el = e.target.closest("[data-act]");
  if (el) actions[el.dataset.act](el);
});
document.getElementById("menu-toggle").onclick = e => setMenu(e.currentTarget.getAttribute("aria-expanded") !== "true");
document.getElementById("menu").onclick = e => { if (e.target.closest("a")) setMenu(false); };

// Marks the menu item of the section in view; the last section is too short to reach the top
const sections = [...document.querySelectorAll("main > section")];
function markMenu() {
  const atEnd = innerHeight + scrollY >= document.documentElement.scrollHeight - 4;
  const here = atEnd ? sections.at(-1) : sections.findLast(s => s.getBoundingClientRect().top < innerHeight * 0.25) || sections[0];
  all("#menu a", a => { if (a.hash === `#${here.id}`) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); });
}
addEventListener("scroll", markMenu, { passive: true });

document.getElementById("year").textContent = new Date().getFullYear();
applyLang();
markMenu();
if (musicOn && roomy.matches) setPlaying(true); // music on arrival, unless the visitor turned it off
