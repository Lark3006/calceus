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