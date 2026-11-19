const PEMBANDING = new Intl.Collator('id', { numeric: true, sensitivity: 'base' })

export const URUTAN_KATALOG = [
  { id: 'nama', label: 'Nama A–Z' },
  { id: 'termurah', label: 'Harga terendah' },
  { id: 'termahal', label: 'Harga tertinggi' },
]

export function adaStok(produk) {
  return (produk.varian ?? []).some((v) => v.tersedia)
}

// Ukuran yang masih tersedia, tanpa duplikat, terurut secara numerik (9, 10, 42)
export function ringkasUkuran(varian) {
  const ukuran = [...new Set((varian ?? []).filter((v) => v.tersedia).map((v) => String(v.ukuran)))]
  return ukuran.sort(PEMBANDING.compare)
}

export function urutkanVarian(varian) {
  return [...(varian ?? [])].sort(
    (a, b) =>
      PEMBANDING.compare(String(a.ukuran), String(b.ukuran)) ||
      PEMBANDING.compare(a.warna ?? '', b.warna ?? ''),
  )
}

// Nilai unik yang tidak kosong dari satu kolom (untuk pilihan kategori dan merek)
export function daftarPilihan(produk, kunci) {
  const nilai = new Set()
  for (const p of produk ?? []) {
    if (p[kunci]) nilai.add(p[kunci])
  }
  return [...nilai].sort(PEMBANDING.compare)
}

export function saringKatalog(produk, { kata = '', kategori = '', merek = '' } = {}) {
  const kunci = kata.trim().toLowerCase()
  return (produk ?? []).filter((p) => {
    if (kategori && p.kategori !== kategori) return false
    if (merek && p.merek !== merek) return false
    if (!kunci) return true
    return `${p.nama} ${p.merek ?? ''}`.toLowerCase().includes(kunci)
  })
}

export function urutkanKatalog(produk, urutan = 'nama') {
  const salinan = [...(produk ?? [])]
  const nama = (a, b) => PEMBANDING.compare(a.nama, b.nama)
  if (urutan === 'termurah') return salinan.sort((a, b) => a.harga - b.harga || nama(a, b))
  if (urutan === 'termahal') return salinan.sort((a, b) => b.harga - a.harga || nama(a, b))
  return salinan.sort(nama)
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
    varian: perProduk.get(p.id) ?? [],
  }))
}