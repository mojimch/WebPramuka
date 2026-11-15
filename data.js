// ===== MASTER DATA =====
// Nanti bagian ini diganti ambil dari Supabase. Fungsi di script.js tidak perlu banyak berubah.

const _now = new Date();
const ACTIVE_MONTH = { year: _now.getFullYear(), month: _now.getMonth() + 1 };
const KELAS_LIST = [4, 5, 6];

const TEAMS = [
  // ---------- KELAS 4 ----------
  { id: "garuda", name: "Garuda", kelas: 4, gender: "putra", pinru: "Abdi", wapinru: "Hikam",
    members: ["Alwi", "Salman", "Sabiq", "Abidzar", "Aldi", "Devano", "Rama", "Hafis", "Rafa"] },
  { id: "elang", name: "Elang", kelas: 4, gender: "putra", pinru: "Izul", wapinru: "Kafi",
    members: ["Baim", "Syarof", "Farhan", "Samsu", "Zidan", "Alya", "Alvin", "Haikal"] },
  { id: "terompet", name: "Bunga Terompet", kelas: 4, gender: "putri", pinru: "Hanifah", wapinru: "Azqiya",
    members: ["Nadira", "Aira", "Ulfa", "Manda", "Alya"] },
  { id: "aster", name: "Bunga Aster", kelas: 4, gender: "putri", pinru: "Cantika", wapinru: "Aini",
    members: ["Zakiya", "Saqilah", "Naila", "Raisa"] },

  // ---------- KELAS 5 ----------
  { id: "singa", name: "Singa", kelas: 5, gender: "putra", pinru: "Ozan", wapinru: "Arka",
    members: ["Athala", "Al", "Syafiq", "Najwan", "Iqbal", "Azzam", "Hafiz"] },
  { id: "serigala", name: "Serigala", kelas: 5, gender: "putra", pinru: "Fariq", wapinru: "Bilal",
    members: ["Ali", "Nizam", "Wildan", "Zidan", "Aldebaran", "Nauval"] },
  { id: "lavender", name: "Bunga Lavender", kelas: 5, gender: "putri", pinru: "Izzana", wapinru: "Azzahra",
    members: ["Tasya", "Syifa", "Reva", "Nabila", "Okta"] },
  { id: "sepatu", name: "Bunga Sepatu", kelas: 5, gender: "putri", pinru: "Khalisa", wapinru: "Rahma",
    members: ["Yuki", "Novi", "Nurul", "Azza", "Khansa"] },

  // ---------- KELAS 6 ----------
  { id: "kuda", name: "Kuda", kelas: 6, gender: "putra", pinru: "Ramzil", wapinru: "Angga",
    members: ["Kahfi", "Anam", "Abiyu", "Arman", "Hasan", "Alfian"] },
  { id: "banteng", name: "Banteng", kelas: 6, gender: "putra", pinru: "Agus", wapinru: "Ali",
    members: ["Egy", "Abim", "Bilal", "Nihal", "Hilal"] },
  { id: "cempaka", name: "Bunga Cempaka", kelas: 6, gender: "putri", pinru: "Fana", wapinru: "Amel",
    members: ["Dyandra", "Bunga", "Akilah", "Tiara", "Hilya", "Marissa", "Sipa"] },
  { id: "teratai", name: "Bunga Teratai", kelas: 6, gender: "putri", pinru: "Pita", wapinru: "Aufa",
    members: ["Zakiyah", "Salsa", "Ais", "Annisa", "Putri", "Nadira"] }
];

const FOTO = [
  { src: "assets/1.jpg", alt: "Kegiatan malam dengan obor dan api unggun", pos: "50% 55%" },
  { src: "assets/2.jpg", alt: "Regu berbaris di halaman masjid", pos: "55% 50%" },
  { src: "assets/3.jpg", alt: "Permainan kelompok dengan terpal", pos: "50% 55%" },
  { src: "assets/4.jpg", alt: "Peserta beristirahat di taman", pos: "45% 50%" },
  { src: "assets/5.jpg", alt: "Pasukan putri baris-berbaris dengan tongkat", pos: "50% 40%" },
  { src: "assets/6.jpg", alt: "Pasukan putra baris-berbaris dengan tongkat", pos: "50% 45%" }
];