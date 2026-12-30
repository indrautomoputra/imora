const profile = {
  stats: [
    { label: "Tahun Pengalaman", value: "11+" },
    { label: "Penugasan", value: "41+" },
    { label: "Pelatihan", value: "20+" },
    { label: "Produk", value: "14" }
  ],
  // Quick facts in the About section; en.facts translates them by index
  facts: [
    { title: "Pengalaman Respon", items: ["Gempa", "Tsunami", "Banjir", "Kekeringan", "Pandemi"] },
    { title: "Peran di Lapangan", items: ["PUSDATIN", "Informasi Manajemen (IM)"] },
    { title: "Keahlian Pendukung", items: ["GIS", "Dashboard", "Visualisasi Data", "Infografis", "Aplikasi Web", "E-Learning", "Desain UI"] }
  ],
  skills: {
    "GIS & Pemetaan": [
      { name: "QGIS", icon: "fa-map-marked-alt" },
      { name: "OpenStreetMap", icon: "fa-globe-asia" },
      { name: "JOSM", icon: "fa-draw-polygon" },
      { name: "Leaflet", icon: "fa-leaf" }
    ],
    "Data & Analisis": [
      { name: "Power BI", icon: "fa-chart-bar" },
      { name: "Microsoft 365", icon: "fa-laptop" },
      { name: "Kobo Collect", icon: "fa-mobile-alt" },
      { name: "Python", icon: "fa-code" },
      { name: "Dashboard Development", icon: "fa-tachometer-alt" },
      { name: "Google Sites", icon: "fa-globe" }
    ],
    "Informasi Manajemen": [
      { name: "Information Management", icon: "fa-database" },
      { name: "Report Writing", icon: "fa-file-alt" },
      { name: "Photoshop & Illustrator", icon: "fa-pen-nib" }
    ],
    "Web Development": [
      { name: "React.js", icon: "fab fa-react" },
      { name: "TypeScript", icon: "fa-file-code" },
      { name: "PostgreSQL & Prisma", icon: "fa-layer-group" },
      { name: "Next.js", icon: "fa-window-maximize" },
      { name: "Tailwind CSS", icon: "fa-paint-brush" },
      { name: "Node.js & Express", icon: "fa-server" }
    ]
  }
};

const certs = [
  { title: "Sertifikasi Kompetensi (BNSP)", items: [
    "Koordinator Distribusi Bantuan Kemanusiaan (2022, masa berlaku berakhir)",
    "Operator Posko Kebencanaan (2018, masa berlaku berakhir)"
  ] },
  { title: "Pelatihan", items: [
    "Lokalatih Information Management - PMI Pusat (2026)",
    "12x Microsoft Learn - Power BI & Data Analytics (2026)",
    "Disaster Impact Prediction - PMI Pusat, Pacmann.io (2024–2025)",
    "Lokalatih GIS - PMI Pusat (2023)",
    "Orientasi CEA - PMI Pusat (2023)",
    "Lokakarya Daring Pemulasaran Jenazah Covid-19 - ICRC & HFI (2020)",
    "Penyegaran dan Magang Posko - PMI Pusat, Banten (2020)",
    "Emergency Areas & Camp Management - Italian Red Cross (2018)",
    "Simulasi Logistik & Posko - PMI, Sigi (2018)",
    "Training of Fasilitator - PMI Luwu Utara (2017)",
    "Pelatihan Spesialisasi Posko - PMI, Semarang (2016)",
    "Pendidikan dan Pelatihan Dasar KSR - PMI Kota Palopo (2015)",
    "Training OSM - OpenStreetMap Indonesia"
  ] }
];

// img: file in assets/previews (screenshot .webp, or .svg logo when the site is offline); url "#" hides the button
const products = [
  { name: "Dashboard Pelatihan PMI Provinsi Sulsel", img: "pelatihan.webp", year: "2023–2024", url: "#", type: "dashboard", desc: "Dashboard monitoring pelatihan KSR PMI berbasis Google Sites.", links: [
    { name: "Diklat KSR Jeneponto", url: "https://sites.google.com/view/diklat-ksr-pmi-jeneponto/peserta" },
    { name: "Diklat KSR Palopo", url: "https://sites.google.com/view/diklatksrpmipalopo2023/peserta" },
    { name: "Diklat KSR Selayar", url: "https://sites.google.com/view/diklatksrpmikepselayar/beranda" },
    { name: "First Aid Training", url: "https://sites.google.com/view/first-aid-training-basic-lvl/beranda" },
    { name: "Pelatihan Operator WASH", url: "https://sites.google.com/view/pelatihan-asesmen-pmi/beranda" },
    { name: "Training of Trainer (General)", url: "https://sites.google.com/view/tot-general-sulsel2024/beranda" }
  ] },
  { name: "Infografis Layanan Kekeringan Sulsel", img: "infografis.webp", year: 2023, url: "https://bit.ly/ops-kekeringan-sulsel2023", type: "infografis", desc: "Infografis operasi kekeringan Sulawesi Selatan - cakupan, personel, dan bantuan." },
  { name: "Pemetaan Markas PMI se Indonesia", img: "markas.webp", year: 2024, url: "https://app.powerbi.com/view?r=eyJrIjoiNmRmNThjOWItM2E2My00NzIwLWE0NTAtNzEzYmFiN2UzOWQ0IiwidCI6IjFlNGUwNWViLTA1MDYtNDlmYy1iNjkzLTFhZGYwZTk1ZDE2MiIsImMiOjEwfQ%3D%3D", type: "dashboard", desc: "Kontribusi pemetaan markas PMI di seluruh Indonesia melalui OpenStreetMap." },
  { name: "E-Learning IM Cell PMI", img: "elearning.webp", year: 2026, url: "https://elearning.im-pmisulsel.site/", type: "aplikasi", desc: "Platform pembelajaran Information Management untuk Tim IM Cell PMI. Praktik langsung, berguna di posko." },
  { name: "Simple Score", img: "simple-score.svg", year: 2026, url: "#", type: "aplikasi", desc: "Aplikasi skoring & pengaturan peminjaman berbasis web (React, Node.js, PostgreSQL)." },
  // Figures are a snapshot of the live dashboard (20 Dec 2026), rounded down
  { name: "Dashboard Operasi Kekeringan PMI 2026", img: "kekeringan.webp", year: 2026, url: "https://kekeringan.im-pmisulsel.site/", type: "dashboard", desc: "Dashboard interaktif operasi kekeringan PMI se-Indonesia tahun 2026: 8.500+ kegiatan, 47 juta+ liter air bersih, dan 2,6 juta+ penerima manfaat di 128 kabupaten/kota, 20 provinsi." },
  { name: "Jotly", img: "jotly.webp", year: 2026, url: "https://jotly.imora.site/", type: "aplikasi", desc: "Workspace pribadi berbasis web untuk mencatat dan mengatur pekerjaan di satu tempat." },
  { name: "Latih", img: "latih.webp", year: 2026, url: "https://latih.simple-score.web.id/", type: "aplikasi", desc: "Aplikasi latihan PMR Wira menuju BAKKO 2027: kuis dan try-out dengan pembahasan, penilaian praktik, dan pemantauan kesiapan peserta." },
  { name: "RC Style Guide", img: "rc-style-guide.webp", year: 2026, url: "https://style.im-pmisulsel.site/", type: "panduan", desc: "Panduan gaya UI publik yang siap dipakai AI: token desain, komponen siap salin, serta pustaka ikon SVG antarmuka dan kemanusiaan." },
  { name: "ENA Toolkit", img: "ena-toolkit.webp", year: 2026, url: "https://ena.im-pmisulsel.site/", type: "aplikasi", desc: "Alat bantu asesmen kebutuhan darurat (ENA) langkah demi langkah untuk pelatihan PMI: dari tujuan, data, analisis, hingga laporan siap cetak." },
  { name: "AIOT IMORA", img: "aiot-imora.webp", year: 2026, url: "https://github.com/indrautomoputra/aiot_imora", type: "aplikasi", desc: "Alat Windows sekali jalan untuk menyiapkan laptop: pasang banyak aplikasi sekaligus, bersihkan aplikasi bawaan, terapkan optimasi, dan atur pembaruan Windows." },
  { name: "EOC PMI Sulawesi Selatan", img: "eoc.webp", year: 2026, url: "https://eoc.im-pmisulsel.site/", type: "aplikasi", desc: "Aplikasi laporan situasi bencana PMI se-Sulawesi Selatan: lapor dari HP meski tanpa sinyal, pengesahan oleh posko provinsi, serta dashboard dan rekap otomatis. Perlu akun." },
  { name: "Situs IM PMI Sulawesi Selatan", img: "im-pmisulsel.webp", year: 2026, url: "https://im-pmisulsel.site/", type: "situs", desc: "Situs pengenalan kerja Information Management PMI Sulawesi Selatan: alur dari kabar lapangan menjadi keputusan, linimasa bencana 2018–2026, dan jejaring lembaganya." },
  { name: "Template Kerja Tim IM PMI", img: "kanban-template.webp", year: 2026, url: "https://github.com/indrautomoputra/kanban-template", type: "template", desc: "Template GitHub untuk tim IM saat latihan atau operasi respons bencana: formulir tugas, papan Kanban dengan progres otomatis, struktur folder, dan panduan singkat." }
];
