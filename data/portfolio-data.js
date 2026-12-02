const profile = {
  stats: [
    { label: "Tahun Pengalaman", value: "10+" },
    { label: "Penugasan", value: "40+" },
    { label: "Pelatihan", value: "30+" },
    { label: "Produk", value: "7+" }
  ],
  // Quick facts in the About section; en.facts translates them by index
  facts: [
    { title: "Pengalaman Respon", items: ["Gempa", "Tsunami", "Banjir", "Kekeringan", "Pandemi"] },
    { title: "Peran di Lapangan", items: ["Koordinator Posko", "Relief Distribusi", "Petugas IT"] },
    { title: "Keahlian Pendukung", items: ["GIS", "Dashboard", "Visualisasi Data"] }
  ],
  skills: {
    "GIS & Pemetaan": [
      { name: "QGIS", icon: "fa-map-marked-alt" },
      { name: "OpenStreetMap", icon: "fa-globe-asia" },
      { name: "JOSM", icon: "fa-draw-polygon" }
    ],
    "Data & Analisis": [
      { name: "Power BI", icon: "fa-chart-bar" },
      { name: "Microsoft 365", icon: "fa-laptop" },
      { name: "Kobo Collect", icon: "fa-mobile-alt" },
      { name: "Python", icon: "fa-code" },
      { name: "Dashboard Development", icon: "fa-tachometer-alt" },
      { name: "Google Sites", icon: "fa-globe" }
    ],
    "Manajemen Informasi": [
      { name: "Information Management", icon: "fa-database" },
      { name: "Report Writing", icon: "fa-file-alt" },
      { name: "Photoshop & Illustrator", icon: "fa-pen-nib" }
    ],
    "Web Development": [
      { name: "React.js", icon: "fab fa-react" },
      { name: "Node.js & Express", icon: "fa-server" },
      { name: "Tailwind CSS", icon: "fa-paint-brush" },
      { name: "PostgreSQL & Prisma", icon: "fa-layer-group" }
    ]
  }
};

const certs = [
  "BNSP - Operator Posko Kebencanaan",
  "BNSP - Koordinator Distribusi Bantuan Kemanusiaan",
  "Lokalatih GIS - PMI Pusat",
  "Emergency Areas & Camp Management - Italian Red Cross",
  "Orientasi CEA - PMI Pusat",
  "Disaster Impact Prediction - PMI Pusat (Pacmann.io)",
  "Training OSM - OpenStreetMap Indonesia",
  "Lokalatih Information Management - PMI Pusat",
  "ICRC - Pemulasaran Jenazah Covid-19",
  "12x Microsoft Learn - Power BI & Data Analytics",
  "Training of Fasilitator - PMI (2017)",
  "Pelatihan Spesialisasi Posko - PMI (2016)",
  "Orientasi KSR Dasar - PMI Kota Palopo (2015)"
];

const products = [
  { name: "Dashboard Pelatihan PMI Provinsi Sulsel", year: 2023, url: "#", type: "dashboard", desc: "Dashboard monitoring pelatihan KSR PMI berbasis Google Sites.", links: [
    { name: "Diklat KSR Jeneponto", url: "https://sites.google.com/view/diklat-ksr-pmi-jeneponto/peserta" },
    { name: "Diklat KSR Palopo", url: "https://sites.google.com/view/diklatksrpmipalopo2023/peserta" },
    { name: "Diklat KSR Selayar", url: "https://sites.google.com/view/diklatksrpmikepselayar/beranda" },
    { name: "First Aid Training", url: "https://sites.google.com/view/first-aid-training-basic-lvl/beranda" },
    { name: "Pelatihan Operator WASH", url: "https://sites.google.com/view/pelatihan-asesmen-pmi/beranda" },
    { name: "Training of Trainer (General)", url: "https://sites.google.com/view/tot-general-sulsel2024/beranda" }
  ] },
  { name: "Infografis Layanan Kekeringan Sulsel", year: 2023, url: "https://bit.ly/ops-kekeringan-sulsel2023", type: "infografis", desc: "Infografis operasi kekeringan Sulawesi Selatan - cakupan, personel, dan bantuan." },
  { name: "Pemetaan Markas PMI se Indonesia", year: 2024, url: "https://app.powerbi.com/view?r=eyJrIjoiNmRmNThjOWItM2E2My00NzIwLWE0NTAtNzEzYmFiN2UzOWQ0IiwidCI6IjFlNGUwNWViLTA1MDYtNDlmYy1iNjkzLTFhZGYwZTk1ZDE2MiIsImMiOjEwfQ%3D%3D", type: "dashboard", desc: "Kontribusi pemetaan markas PMI di seluruh Indonesia melalui OpenStreetMap." },
  { name: "E-Learning IM Cell PMI", year: 2025, url: "https://indrautomoputra.github.io/elearning-im/", type: "aplikasi", desc: "Platform pembelajaran Information Management untuk Tim IM Cell PMI. Praktik langsung, berguna di posko." },
  { name: "Simple Score", year: 2025, url: "https://simple-score.web.id", type: "aplikasi", desc: "Aplikasi skoring & pengaturan peminjaman berbasis web (React, Node.js, PostgreSQL)." },
  // Figures are a snapshot of the live dashboard (Nov 2026), rounded down
  { name: "Dashboard Operasi Kekeringan PMI 2026", year: 2026, url: "https://www.im-pmisulsel.site/", type: "dashboard", desc: "Dashboard interaktif operasi tanggap darurat kekeringan PMI: 8.000+ kegiatan, 43 juta+ liter air bersih, dan 2,5 juta+ penerima manfaat di 126 kabupaten/kota." },
  { name: "Jotly", year: 2026, url: "https://jotly.imora.site/", type: "aplikasi", desc: "Workspace pribadi berbasis web untuk mencatat dan mengatur pekerjaan di satu tempat." }
];
