// Isi data toko di sini. Kolom yang dikosongkan tidak ditampilkan di situs.
export const TOKO = {
  nama: 'CALCEUS',
  tagline: 'Step Bold. Live Greater.',
  alamat: '',
  telepon: '',
  email: '',
  jamBuka: '',
  // Contoh: { nama: 'Instagram', url: 'https://www.instagram.com/akunmu' }
  mediaSosial: [],
    hero: {
    // Gambar (dan video) desain yang sudah memuat teks. Teks di bawah dipakai untuk layar kecil dan pembaca layar.
    gambar: '/media/hero-poster.png',
    // Kosongkan ('') jika videonya tidak memuat teks yang sama dengan gambar
    video: '/media/hero.mp4',
    alt: 'Calceus. Every step has a story. Step into greater possibilities with CALCEUS, where style meets performance.',
    eyebrow: 'MORE THAN JUST FOOTWEAR.',
    judul: 'EVERY STEP HAS A STORY.',
    subjudul: 'Step into greater possibilities with CALCEUS, where style meets performance.',
    tombol: 'Jelajahi Koleksi',
    // Posisi tombol yang tergambar di dalam gambar, dalam persen dari lebar dan tinggi gambar
    tombolArea: { kiri: 6.2, atas: 71.2, lebar: 20.9, tinggi: 7.7 },
  },
  // 'kategori' harus sama persis dengan nama kategori di database
  // Contoh: { nama: 'Casual Sneakers', kategori: 'Sneakers', foto: '/media/kategori-1.jpg' }
  kategori: [],
  brandStory: {
    gambar: '/media/brand-story.png',
    alt: 'Brand story Calceus. More than just footwear. At Calceus, we believe footwear is more than just a necessity, it is a statement of who you are.',
    judul: 'MORE THAN JUST FOOTWEAR.',
    paragraf: [
      'At Calceus, we believe footwear is more than just a necessity. It is a statement of who you are.',
      'Designed for modern life, crafted for lasting comfort, Calceus accompanies every step of your journey, from daily moves to greater pursuits.',
    ],
    tombol: 'Pelajari lebih lanjut',
    // Posisi tulisan "Discover our story" yang tergambar di dalam gambar (persen)
    tautanArea: { kiri: 56, atas: 76.5, lebar: 19, tinggi: 7 },
  },
}