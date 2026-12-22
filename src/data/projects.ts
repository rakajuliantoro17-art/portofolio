export type Project = {
  title: string;
  category: string;
  status: string;
  summary: string;
  details: string;
  cover: string;
  tags: string[];
  links: { label: string; url: string }[];
};

export const projects: Project[] = [
  {
    title: "PINTUKU",
    category: "Ekosistem Digital Sekolah",
    status: "Pengembangan",
    summary: "Portal sekolah untuk menghubungkan layanan, informasi, dan data dalam satu tempat.",
    details: "Pengembangan dilakukan per modul. Rincian fitur dan status implementasi mengikuti perkembangan yang sudah tersedia di repositori.",
    cover: "/images/projects/pintuku-cover.webp",
    tags: ["Portal sekolah", "Integrasi", "Layanan digital"],
    links: [{ label: "Repositori", url: "https://github.com/rakajuliantoro17-art/Kelulusan" }]
  },
  {
    title: "SARPRASIN",
    category: "Manajemen Sarana Prasarana",
    status: "Pengembangan",
    summary: "Sistem inventaris dan pengelolaan sarana prasarana sekolah.",
    details: "Fokus pada pencatatan aset, riwayat barang, pemeliharaan, pelaporan, dan transparansi informasi sesuai hak akses.",
    cover: "/images/projects/sarprasin-cover.webp",
    tags: ["Inventaris", "Firestore", "Pelaporan"],
    links: [{ label: "Repositori", url: "https://github.com/rakajuliantoro17-art/Sarprasin" }]
  },
  {
    title: "Digital Class — ITS × UNICEF",
    category: "Pendidikan dan Digital Skills",
    status: "Program berjalan",
    summary: "Pendampingan 30 peserta didik dalam program Digital Skills di SMAN 1 Sooko.",
    details: "Ruang dokumentasi untuk materi, aktivitas, identifikasi skill, proses belajar, proyek peserta, refleksi, dan perkembangan program. Detail capaian akan diisi berdasarkan bukti kegiatan.",
    cover: "/images/projects/digital-class-cover.webp",
    tags: ["Digital Skills", "Problem solving", "Project-based learning"],
    links: []
  },
  {
    title: "Eksplorasi AI, Desain & Fotografi",
    category: "Kreativitas Digital",
    status: "Berjalan",
    summary: "Eksperimen AI generatif, desain visual, dan fotografi untuk kebutuhan pembelajaran dan komunikasi.",
    details: "Contoh karya dan proses pengerjaan ditampilkan pada galeri ketika materi siap dipublikasikan.",
    cover: "/images/projects/creative-cover.webp",
    tags: ["Generative AI", "Prompt design", "Visual"],
    links: []
  }
];
