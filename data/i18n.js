const en = {
  nav: ["Home", "Portfolio", "About", "Skills", "Contact"],
  heroSub: "I build web apps and dashboards, mostly to support humanitarian work at PMI (Indonesian Red Cross) South Sulawesi.",
  sections: {
    portofolio: "Portfolio",
    tentang: "About",
    keahlian: "Skills",
    kontak: "Contact"
  },
  playAll: "Play portfolio",
  lihat: "Open project",
  labels: {
    menu: "Menu",
    player: "Project player",
    prev: "Previous project",
    next: "Next project",
    play: "Play",
    pause: "Pause",
    details: "Show project details",
    close: "Close",
    light: "Use light theme",
    dark: "Use dark theme",
    musicOn: "Turn music on",
    musicOff: "Turn music off",
    musicBox: "Background music"
  },
  lainnyaSub: "I joined PMI in 2015 and have been on the staff of PMI South Sulawesi since May 2022, handling information management, disaster response, and training.",
  water: {
    title: "Clean water delivered by PMI in South Sulawesi during drought responses",
    head: ["Year", "Clean water", "Beneficiaries"],
    liters: ["4.6+ million liters", "2.1+ million liters", "5+ million liters"],
    people: ["286,000+", "158,000+", "233,000+"]
  },
  worksTitle: "Dashboards, infographics, and mapping",
  certsTitle: "Certifications and training",
  about: "I work in Information Management at PMI South Sulawesi. Many of the apps here started from needs I met at the command post: collecting field reports, checking them, and presenting them for decisions.",
  stats: ["years of experience", "assignments", "trainings attended"],
  kontakSub: "For collaboration, app development, or humanitarian data needs.",
  skillGroups: {
    "GIS & Pemetaan": "GIS & Mapping",
    "Data & Analisis": "Data & Analysis",
    "Informasi Manajemen": "Information Management"
  },
  certs: [
    { title: "Competency Certifications (BNSP)", items: [
      "Humanitarian Aid Distribution Coordinator (2022, expired)",
      "Disaster Command Post Operator (2018, expired)"
    ] },
    { title: "Training", items: [
      "Information Management Training - PMI Pusat (2026)",
      "12x Microsoft Learn - Power BI & Data Analytics (2026)",
      "Disaster Impact Prediction - PMI Pusat, Pacmann.io (2024–2025)",
      "GIS Training - PMI Pusat (2023)",
      "CEA Orientation - PMI Pusat (2023)",
      "Online Workshop on Handling COVID-19 Deaths - ICRC & HFI (2020)",
      "Command Post Refresher and Internship - PMI Pusat, Banten (2020)",
      "Emergency Areas & Camp Management - Italian Red Cross (2018)",
      "Logistics & Command Post Simulation - PMI, Sigi (2018)",
      "Training of Facilitators - PMI North Luwu (2017)",
      "Command Post Specialization Training - PMI, Semarang (2016)",
      "Basic KSR Education and Training - PMI Palopo (2015)",
      "OSM Training - OpenStreetMap Indonesia"
    ] }
  ],
  products: [
    { name: "PMI South Sulawesi EOC", desc: "Disaster situation reporting app for PMI across South Sulawesi: report from a phone even without signal, approval by the provincial command post, and automatic dashboards and recaps. Account required." },
    { name: "PMI Drought Operation Dashboard 2026", desc: "Interactive dashboard for PMI's nationwide drought response in 2026: 8,500+ activities, 47+ million liters of clean water, and 2.6+ million beneficiaries across 128 districts/cities in 20 provinces." },
    { name: "ENA Toolkit", desc: "Step-by-step Emergency Needs Assessment (ENA) helper for PMI training: from objectives, data, and analysis to a print-ready report." },
    { name: "RC Style Guide", desc: "Public, AI-ready UI style guide: design tokens, copy-paste components, and an SVG icon library for interfaces and humanitarian work." },
    { name: "E-Learning IM Cell PMI", desc: "Information Management learning platform for PMI IM Cell team. Practical, field-ready materials." },
    { name: "Latih", desc: "Training app for PMR Wira (senior Red Cross Youth) preparing for BAKKO 2027: quizzes and try-outs with explanations, practical scoring, and readiness tracking." },
    { name: "Simple Score", desc: "Web-based scoring & loan management app (React, Node.js, PostgreSQL)." },
    { name: "Jotly", desc: "Web-based personal workspace for taking notes and organizing work in one place." },
    { name: "PMI South Sulawesi IM Website", desc: "Website introducing Information Management at PMI South Sulawesi: how field reports become decisions, a 2018–2026 disaster timeline, and its network of partner organizations." },
    { name: "AIOT IMORA", desc: "One-run Windows tool for setting up a laptop: install many apps at once, remove bloatware, apply optimizations, and manage Windows updates." }
  ],
  works: [
    { name: "PMI South Sulawesi Training Dashboard", desc: "Google Sites-based dashboard monitoring KSR PMI training across South Sulawesi." },
    { name: "South Sulawesi Drought Service Infographic", desc: "Infographic of South Sulawesi drought operation - coverage, personnel, and aid." },
    { name: "PMI Branch Mapping Across Indonesia", desc: "OpenStreetMap contribution mapping PMI branches throughout Indonesia." }
  ],
  types: {
    aplikasi: "app",
    panduan: "guide",
    situs: "website"
  }
};

let currentLang = "id";
try { currentLang = localStorage.getItem("lang") || "id"; } catch (e) {} // throws when site storage is blocked
