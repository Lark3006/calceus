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
    // Video tampil di sisi kanan dan menyatu ke teks lewat gradasi. Poster dipakai sebelum video siap.
    video: '/media/hero-bersih.mp4',
    poster: '/media/hero-poster.jpg',
    eyebrow: 'Koleksi Terbaru',
    judul: 'Every step',
    judulAksen: 'has a story.',
    subjudul: 'Step into greater possibilities with CALCEUS, where style meets performance.',
    tombol: 'Jelajahi Koleksi',
  },

  // Kosongkan agar kategori diambil otomatis dari produk di database (foto = foto produk pertama).
  // Isi manual jika ingin foto khusus. 'kategori' harus sama persis dengan nama kategori di database.
  // Contoh: { nama: 'Casual Sneakers', kategori: 'Sneakers', foto: '/media/kategori-1.jpg' }
  kategori: [],

  brandStory: {
    // Foto bersih tanpa teks; teks ditulis di bawah agar tajam dan bisa dibaca mesin pencari
    gambar: '/media/brand-story-foto.jpg',
    alt: 'Pria berjalan menaiki tangga beton dengan sepatu sneakers abu-abu',
    label: 'Brand Story',
    judul: 'More than just',
    judulAksen: 'footwear.',
    paragraf: [
      'At Calceus, we believe footwear is more than just a necessity. It is a statement of who you are.',
      'Designed for modern life, crafted for lasting comfort, Calceus accompanies every step of your journey, from daily moves to greater pursuits.',
    ],
    tombol: 'Discover Our Story',
  },

  // Isi halaman Tentang Kami. Silakan ganti teksnya sesuai cerita toko yang sebenarnya.
  tentangKami: {
    pengantar:
      'Calceus adalah toko sepatu yang memilih setiap pasang dengan satu pertanyaan sederhana: apakah sepatu ini enak dipakai seharian dan tetap terlihat baik?',
    cerita: [
      'Nama Calceus berasal dari bahasa Latin yang berarti sepatu. Kami memakainya sebagai pengingat bahwa sepasang sepatu yang baik itu sederhana: pas di kaki, nyaman dipakai, dan cocok dengan gaya pemakainya.',
      'Dari sneakers untuk aktivitas harian sampai sepatu formal untuk momen penting, koleksi kami dipilih agar kamu bisa menemukan sepasang yang pas tanpa harus berkeliling ke banyak tempat. Lihat katalognya di sini, cek ukuran yang tersedia, lalu coba langsung di toko.',
    ],
    nilai: [
      { judul: 'Nyaman', isi: 'Kenyamanan dipakai seharian jadi pertimbangan pertama setiap koleksi.' },
      { judul: 'Berkarakter', isi: 'Desain yang bersih dan modern, mudah dipadukan dengan gaya apa pun.' },
      { judul: 'Jujur', isi: 'Ukuran dan stok yang tampil di website sama dengan yang ada di toko.' },
    ],
    // Foto lifestyle (sepatu dalam aktivitas sehari-hari)
    galeri: [
      { src: '/media/lifestyle-1.jpg', alt: 'Berjalan di jembatan kota dengan sneakers hitam putih' },
      { src: '/media/lifestyle-2.jpg', alt: 'Close-up sneakers hitam putih di jalan yang basah' },
    ],
  },
}