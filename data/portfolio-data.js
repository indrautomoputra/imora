const profile = {
  stats: [
    { label: "tahun pengalaman", value: "11+" },
    { label: "penugasan", value: "41+" },
    { label: "pelatihan diikuti", value: "20+" }
  ],
  skills: {
    "Web Development": ["React.js", "Next.js", "TypeScript", "Tailwind CSS", "Node.js & Express", "PostgreSQL & Prisma"],
    "Data & Analisis": ["Power BI", "Python", "Microsoft 365", "Kobo Collect", "Dashboard Development", "Google Sites"],
    "GIS & Pemetaan": ["QGIS", "OpenStreetMap", "JOSM", "Leaflet"],
    "Informasi Manajemen": ["Information Management", "Report Writing", "Photoshop & Illustrator"]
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

// The song that plays on arrival, before the portfolio starts. It belongs to no project.
const opening = { src: "", title: "", artist: "" };

// One song per project. Put the MP3 files in assets/audio/ and fill in the row, for example
// { src: "assets/audio/lagu.mp3", title: "Judul lagu", artist: "Nama band" }. Without src the song that is playing goes on.
// A project lasts as long as its song.
// The names on the left must match `name` in `products` below.
const songs = {
  "EOC PMI Sulawesi Selatan":              { src: "", title: "", artist: "" },
  "Dashboard Operasi Kekeringan PMI 2026": { src: "", title: "", artist: "" },
  "ENA Toolkit":                           { src: "", title: "", artist: "" },
  "RC Style Guide":                        { src: "", title: "", artist: "" },
  "E-Learning IM Cell PMI":                { src: "", title: "", artist: "" },
  "Latih":                                 { src: "", title: "", artist: "" },
  "Simple Score":                          { src: "", title: "", artist: "" },
  "Jotly":                                 { src: "", title: "", artist: "" },
  "Situs IM PMI Sulawesi Selatan":         { src: "", title: "", artist: "" },
  "AIOT IMORA":                            { src: "", title: "", artist: "" }
};

// Coding projects, in display order.
// img: file in assets/previews (screenshot .webp, or .svg logo when the site is offline); url "#" hides the link;
// color: cover and page backdrop while the project plays (dark enough for white text)
const products = [
  { name: "EOC PMI Sulawesi Selatan", img: "eoc.webp", color: "#1f5aa6", year: 2026, url: "https://eoc.im-pmisulsel.site/", type: "aplikasi", desc: "Aplikasi laporan situasi bencana PMI se-Sulawesi Selatan: lapor dari HP meski tanpa sinyal, pengesahan oleh posko provinsi, serta dashboard dan rekap otomatis. Perlu akun." },
  // Figures are a snapshot of the live dashboard (20 Dec 2026), rounded down
  { name: "Dashboard Operasi Kekeringan PMI 2026", img: "kekeringan.webp", color: "#b4532a", year: 2026, url: "https://kekeringan.im-pmisulsel.site/", type: "dashboard", desc: "Dashboard interaktif operasi kekeringan PMI se-Indonesia tahun 2026: 8.500+ kegiatan, 47 juta+ liter air bersih, dan 2,6 juta+ penerima manfaat di 128 kabupaten/kota, 20 provinsi." },
  { name: "ENA Toolkit", img: "ena-toolkit.webp", color: "#0f766e", year: 2026, url: "https://ena.im-pmisulsel.site/", type: "aplikasi", desc: "Alat bantu asesmen kebutuhan darurat (ENA) langkah demi langkah untuk pelatihan PMI: dari tujuan, data, analisis, hingga laporan siap cetak." },
  { name: "RC Style Guide", img: "rc-style-guide.webp", color: "#c0232f", year: 2026, url: "https://style.im-pmisulsel.site/", type: "panduan", desc: "Panduan gaya UI publik yang siap dipakai AI: token desain, komponen siap salin, serta pustaka ikon SVG antarmuka dan kemanusiaan." },
  { name: "E-Learning IM Cell PMI", img: "elearning.webp", color: "#8b2f6b", year: 2026, url: "https://elearning.im-pmisulsel.site/", type: "aplikasi", desc: "Platform pembelajaran Information Management untuk Tim IM Cell PMI. Praktik langsung, berguna di posko." },
  { name: "Latih", img: "latih.webp", color: "#a8620f", year: 2026, url: "https://latih.simple-score.web.id/", type: "aplikasi", desc: "Aplikasi latihan PMR Wira menuju BAKKO 2027: kuis dan try-out dengan pembahasan, penilaian praktik, dan pemantauan kesiapan peserta." },
  { name: "Simple Score", img: "simple-score.svg", color: "#3346a3", year: 2026, url: "#", type: "aplikasi", desc: "Aplikasi skoring & pengaturan peminjaman berbasis web (React, Node.js, PostgreSQL)." },
  { name: "Jotly", img: "jotly.webp", color: "#3f7a45", year: 2026, url: "https://jotly.imora.site/", type: "aplikasi", desc: "Workspace pribadi berbasis web untuk mencatat dan mengatur pekerjaan di satu tempat." },
  { name: "Situs IM PMI Sulawesi Selatan", img: "im-pmisulsel.webp", color: "#2c6c99", year: 2026, url: "https://im-pmisulsel.site/", type: "situs", desc: "Situs pengenalan kerja Information Management PMI Sulawesi Selatan: alur dari kabar lapangan menjadi keputusan, linimasa bencana 2018–2026, dan jejaring lembaganya." },
  { name: "AIOT IMORA", img: "aiot-imora.webp", color: "#5b5f77", year: 2026, url: "https://github.com/indrautomoputra/aiot_imora", type: "aplikasi", desc: "Alat Windows sekali jalan untuk menyiapkan laptop: pasang banyak aplikasi sekaligus, bersihkan aplikasi bawaan, terapkan optimasi, dan atur pembaruan Windows." }
];

// Work without code, shown as a short list under "Tentang"
const works = [
  { name: "Dashboard Pelatihan PMI Provinsi Sulsel", year: "2023–2024", url: "#", desc: "Dashboard monitoring pelatihan KSR PMI berbasis Google Sites.", links: [
    { name: "Diklat KSR Jeneponto", url: "https://sites.google.com/view/diklat-ksr-pmi-jeneponto/peserta" },
    { name: "Diklat KSR Palopo", url: "https://sites.google.com/view/diklatksrpmipalopo2023/peserta" },
    { name: "Diklat KSR Selayar", url: "https://sites.google.com/view/diklatksrpmikepselayar/beranda" },
    { name: "First Aid Training", url: "https://sites.google.com/view/first-aid-training-basic-lvl/beranda" },
    { name: "Pelatihan Operator WASH", url: "https://sites.google.com/view/pelatihan-asesmen-pmi/beranda" },
    { name: "Training of Trainer (General)", url: "https://sites.google.com/view/tot-general-sulsel2024/beranda" }
  ] },
  { name: "Infografis Layanan Kekeringan Sulsel", year: 2023, url: "https://bit.ly/ops-kekeringan-sulsel2023", desc: "Infografis operasi kekeringan Sulawesi Selatan - cakupan, personel, dan bantuan." },
  { name: "Pemetaan Markas PMI se Indonesia", year: 2024, url: "https://app.powerbi.com/view?r=eyJrIjoiNmRmNThjOWItM2E2My00NzIwLWE0NTAtNzEzYmFiN2UzOWQ0IiwidCI6IjFlNGUwNWViLTA1MDYtNDlmYy1iNjkzLTFhZGYwZTk1ZDE2MiIsImMiOjEwfQ%3D%3D", desc: "Kontribusi pemetaan markas PMI di seluruh Indonesia melalui OpenStreetMap." }
];
