// Ukuran diurutkan numerik (8 < 36 < 42), lalu warna
export function urutkanVarian(daftar) {
  return [...(daftar ?? [])].sort(
    (a, b) =>
      a.size.localeCompare(b.size, 'id', { numeric: true }) ||
      a.color.localeCompare(b.color, 'id'),
  )
}

const normal = (teks) => String(teks ?? '').trim().toLowerCase()

// Database membedakan huruf besar dan kecil. Pengecekan ini tidak, supaya
// "Hitam" dan "hitam" tidak menjadi dua varian yang berbeda.
export function adaVarianKembar(daftar, ukuran, warna, kecualiId = null) {
  return (daftar ?? []).some(
    (v) => v.id !== kecualiId && normal(v.size) === normal(ukuran) && normal(v.color) === normal(warna),
  )
}