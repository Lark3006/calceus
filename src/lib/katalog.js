const PEMBANDING = new Intl.Collator('id', { numeric: true, sensitivity: 'base' })

export const URUTAN_KATALOG = [
  { id: 'terbaru', label: 'Terbaru' },
  { id: 'termurah', label: 'Harga Terendah' },
  { id: 'termahal', label: 'Harga Tertinggi' },
]

// Batas bawah termasuk, batas atas tidak termasuk
export const RENTANG_HARGA = [
  { id: 'semua', label: 'Semua harga', min: 0, maks: Infinity },
  { id: 'murah', label: 'Di bawah Rp 500.000', min: 0, maks: 500000 },
  { id: 'menengah', label: 'Rp 500.000 – Rp 1.000.000', min: 500000, maks: 1000000 },
  { id: 'atas', label: 'Rp 1.000.000 – Rp 1.500.000', min: 1000000, maks: 1500000 },
  { id: 'premium', label: 'Rp 1.500.000 ke atas', min: 1500000, maks: Infinity },
]

export function adaStok(produk) {
  return (produk.varian ?? []).some((v) => v.tersedia)
}

// Ukuran yang masih tersedia pada satu produk, tanpa duplikat, terurut numerik (9, 10, 42)
export function ringkasUkuran(varian) {
  const ukuran = [...new Set((varian ?? []).filter((v) => v.tersedia).map((v) => String(v.ukuran)))]
  return ukuran.sort(PEMBANDING.compare)
}

// Ukuran yang tersedia pada seluruh produk (untuk pilihan filter)
export function daftarUkuran(produk) {
  const ukuran = new Set()
  for (const p of produk ?? []) {
    for (const v of p.varian ?? []) {
      if (v.tersedia) ukuran.add(String(v.ukuran))
    }
  }
  return [...ukuran].sort(PEMBANDING.compare)
}

export function urutkanVarian(varian) {
  return [...(varian ?? [])].sort(
    (a, b) =>
      PEMBANDING.compare(String(a.ukuran), String(b.ukuran)) ||
      PEMBANDING.compare(a.warna ?? '', b.warna ?? ''),
  )
}

// Nilai unik yang tidak kosong dari satu kolom (untuk pilihan kategori)
export function daftarPilihan(produk, kunci) {
  const nilai = new Set()
  for (const p of produk ?? []) {
    if (p[kunci]) nilai.add(p[kunci])
  }
  return [...nilai].sort(PEMBANDING.compare)
}

export function saringKatalog(produk, { kata = '', kategori = '', ukuran = '', harga = 'semua' } = {}) {
  const kunci = kata.trim().toLowerCase()
  const rentang = RENTANG_HARGA.find((r) => r.id === harga) ?? RENTANG_HARGA[0]
  return (produk ?? []).filter((p) => {
    if (kategori && p.kategori !== kategori) return false
    if (ukuran && !(p.varian ?? []).some((v) => v.tersedia && String(v.ukuran) === ukuran)) return false
    if (p.harga < rentang.min || p.harga >= rentang.maks) return false
    if (!kunci) return true
    return `${p.nama} ${p.merek ?? ''}`.toLowerCase().includes(kunci)
  })
}

export function urutkanKatalog(produk, urutan = 'terbaru') {
  const salinan = [...(produk ?? [])]
  const nama = (a, b) => PEMBANDING.compare(a.nama, b.nama)
  const waktu = (p) => (p.dibuat ? Date.parse(p.dibuat) : 0)
  if (urutan === 'termurah') return salinan.sort((a, b) => a.harga - b.harga || nama(a, b))
  if (urutan === 'termahal') return salinan.sort((a, b) => b.harga - a.harga || nama(a, b))
  return salinan.sort((a, b) => waktu(b) - waktu(a) || nama(a, b))
}

// Mengubah baris view katalog menjadi bentuk internal; varian dikelompokkan per produk
export function petakanKatalog(produkRows, varianRows, ubahGambar = (nilai) => nilai) {
  const perProduk = new Map()
  for (const v of varianRows ?? []) {
    const daftar = perProduk.get(v.product_id) ?? []
    daftar.push({ id: v.id, ukuran: v.size, warna: v.color, tersedia: Boolean(v.in_stock) })
    perProduk.set(v.product_id, daftar)
  }
  return (produkRows ?? []).map((p) => ({
    id: p.id,
    nama: p.product_name,
    harga: Number(p.sale_price),
    kategori: p.category_name ?? null,
    merek: p.brand_name ?? null,
    gambar: p.image_url ? ubahGambar(p.image_url) : null,
    deskripsi: p.description ?? null,
    dibuat: p.created_at ?? null,
    diunggulkan: p.featured_at ?? null,
    varian: perProduk.get(p.id) ?? [],
  }))
}

// Kategori dari database: satu kartu per kategori, fotonya diambil dari produk pertama yang punya foto
export function kategoriDariProduk(produk) {
  const peta = new Map()
  for (const p of produk ?? []) {
    if (!p.kategori) continue
    const ada = peta.get(p.kategori)
    if (!ada) peta.set(p.kategori, { nama: p.kategori, kategori: p.kategori, foto: p.gambar ?? null, jumlah: 1 })
    else {
      ada.jumlah += 1
      if (!ada.foto && p.gambar) ada.foto = p.gambar
    }
  }
  return [...peta.values()].sort((a, b) => b.jumlah - a.jumlah).slice(0, 4)
}