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
  return type[0].toUpperCase() + type.slice(1);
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

// ---------- Player: steps through the projects, each as long as its song ----------
const TRACK_SECONDS = 14; // the length of a project when no song is set
const now = document.getElementById("now");
// track -1 is the opening song (`opening` in data/portfolio-data.js), which belongs to no project
let track = opening.src ? -1 : 0, elapsed = 0, playing = false, lastFrame = 0, musicOn = true;
try { musicOn = localStorage.getItem("music") !== "off"; } catch (e) {}

const labelsId = { menu: "Menu", player: "Pemutar proyek", prev: "Proyek sebelumnya", next: "Proyek berikutnya", play: "Putar", pause: "Jeda", details: "Lihat rincian proyek", close: "Tutup",
  light: "Pakai tema terang", dark: "Pakai tema gelap", musicOn: "Nyalakan musik", musicOff: "Matikan musik" };
const label = key => tr(`labels.${key}`) || labelsId[key];
const all = (sel, fn) => document.querySelectorAll(sel).forEach(fn);
const clock = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

function showTrack() {
  const intro = track < 0, p = intro ? { color: "#3b3346", url: "#" } : products[track];
  document.documentElement.style.setProperty("--c", p.color);
  all(".t-name", el => { el.textContent = intro ? opening.title : tr(`products.${track}.name`) || p.name; });
  all(".t-meta", el => { el.textContent = intro ? opening.artist : metaOf(p); });
  all(".cover", el => { el.innerHTML = intro ? '<span class="art"><img class="photo" src="assets/images/profile.jpg" alt="" width="880" height="880" /></span>' : coverOf(p); });
  all(".t-link", el => { el.hidden = p.url === "#"; el.href = p.url; });
  const desc = intro ? document.querySelector(".lead").textContent : tr(`products.${track}.desc`) || p.desc;
  document.getElementById("desc").textContent = desc;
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
  const length = song && audio.duration || TRACK_SECONDS;
  document.documentElement.style.setProperty("--p", Math.min(1, elapsed / length));
  all(".t-now", el => { el.textContent = clock(elapsed); });
  all(".t-length", el => { el.textContent = clock(length); });
  all(".t-time", el => { el.textContent = `${clock(elapsed)} / ${clock(length)}`; });
  const lines = [...document.getElementById("lyrics").children], line = lines.filter(l => l.dataset.t <= elapsed).pop();
  if (line) line.style.setProperty("--sung", Math.min(1, (elapsed - line.dataset.t) / (line.dataset.end - line.dataset.t)));
  if (!lines.length || line && line.classList.contains("on")) return;
  lines.forEach(l => l.classList.toggle("on", l === line));
  const box = document.getElementById("lyrics");
  box.scrollTop = line ? line.offsetTop - (box.clientHeight - line.offsetHeight) / 2 : 0;
}

function go(i) {
  track = i < 0 ? products.length - 1 : i % products.length;
  loadSong();
  elapsed = song && !audio.ended ? audio.currentTime : 0;
  showTrack();
  syncMusic();
  document.querySelector(".now-body").scrollTop = 0;
}

function setPlaying(on) {
  if (on && !playing) { lastFrame = performance.now(); requestAnimationFrame(tick); }
  playing = on;
  showState();
  syncMusic();
}

// ---------- Music: each project has its own song (`songs` in data/portfolio-data.js) ----------
const audio = new Audio(), hasMusic = [opening, ...Object.values(songs)].some(s => s.src);
let song = null; // the song that plays now
audio.volume = 0.35;
audio.onplay = audio.onpause = audio.onvolumechange = () => document.documentElement.classList.toggle("music", !audio.paused && !audio.muted);
audio.onended = () => go(track + 1);
audio.onerror = () => { song = null; elapsed = 0; audio.pause(); showSong(); if (track < 0) go(0); }; // file missing: go on without it
all(".song", el => {
  el.innerHTML = '<svg class="disc" viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="16" fill="#0b0a0c"/><circle cx="16" cy="16" r="14" fill="none" stroke="#8d8796" stroke-dasharray="14 30"/><circle cx="16" cy="16" r="10" fill="none" stroke="#8d8796" stroke-dasharray="10 21.4"/><circle cx="16" cy="16" r="6" fill="#e4002b"/><circle cx="16" cy="16" r="1.5" fill="#fff"/></svg><span class="names"><strong></strong><span></span></span>';
});
all("[data-act=music]", el => { el.hidden = !hasMusic; });

// A project without a song keeps the one that is playing, until that one ends; the opening song stops
function loadSong() {
  const next = track < 0 ? opening : songs[products[track].name];
  if (next && next.src) {
    if (next === song) return;
    song = next;
    audio.src = song.src;
  } else if (song === opening) song = null;
  showSong();
}
// Timed lyrics are optional: a .lrc file with the same name next to the MP3
async function loadLyrics() {
  const from = song, box = document.getElementById("lyrics");
  let text = "";
  box.replaceChildren();
  try {
    const res = from && await fetch(from.src.replace(/\.\w+$/, ".lrc"));
    if (res && res.ok) text = await res.text();
  } catch (e) {} // no lyrics then
  if (from !== song) return; // another song started meanwhile
  const rows = [...text.matchAll(/^\[(\d+):([\d.]+)\](.*)$/gm)].map(m => ({ t: m[1] * 60 + +m[2], text: m[3].trim() }));
  box.replaceChildren(...rows.flatMap((row, i) => {
    if (!row.text) return []; // an empty row only ends the one before it
    const line = document.createElement("span"), words = document.createElement("b");
    // shortcut: the file has no time per word, so the pace inside a line is a guess from its length; use per-word times if that is not close enough
    const end = Math.min(rows[i + 1] ? rows[i + 1].t : Infinity, row.t + Math.max(1.2, row.text.length * 0.14));
    Object.assign(line.dataset, { t: row.t, end });
    words.textContent = row.text;
    line.append(words);
    return line;
  }));

  showTime();
}
function showSong() {
  loadLyrics();
  all(".song", el => {
    el.hidden = !song;
    if (!song) return;
    el.querySelector("strong").textContent = song.title;
    el.querySelector(".names span").textContent = song.artist;
  });
}

// Turning music off only mutes it, so the song keeps the time
function syncMusic() {
  audio.muted = !musicOn;
  if (playing && song) audio.play().catch(e => { if (e.name === "NotAllowedError") waitForClick(); });
  else audio.pause();
}

// Browsers block sound until the visitor has clicked something: show "paused" and start on the first click
function waitForClick() {
  setPlaying(false);
  document.addEventListener("click", () => { if (!playing && musicOn) setPlaying(true); }, { once: true });
}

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

function openNow() {
  if (!now.open) now.showModal();
  all("#lyrics .on", el => el.classList.remove("on")); // the closed player has no height, so scroll to the line again
  setPlaying(true);
}
function closeNow() { now.close(); }

function tick(t) {
  if (!playing) return;
  elapsed = song ? audio.currentTime : elapsed + Math.min(0.25, Math.max(0, t - lastFrame) / 1000); // a hidden tab does not skip ahead
  lastFrame = t;
  if (!song && elapsed >= TRACK_SECONDS) go(track + 1); else showTime();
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
  start: () => { if (track < 0) go(0); openNow(); },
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
loadSong();
showSong();
applyLang();
markMenu();
if (hasMusic && musicOn) setPlaying(true); // music on arrival, unless the visitor turned it off
