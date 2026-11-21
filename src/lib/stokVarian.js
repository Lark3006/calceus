export const STOK_MAKS = 1000000
export const ALASAN_MAKS = 500

// Bilangan bulat 0 sampai STOK_MAKS
export function parseStokAkhir(teks) {
  const mentah = String(teks ?? '').trim()
  if (!/^\d+$/.test(mentah)) return null
  const angka = Number(mentah)
  return angka <= STOK_MAKS ? angka : null
}

export function hitungSelisih(stokSaatIni, stokAkhirTeks) {
  const akhir = parseStokAkhir(stokAkhirTeks)
  return akhir === null ? null : akhir - stokSaatIni
}

export function formatSelisih(selisih) {
  if (selisih === null || selisih === undefined) return '-'
  return selisih > 0 ? `+${selisih}` : String(selisih)
}

// Aturan sama dengan fungsi database adjust_stock; database tetap pemeriksa akhir
export function validasiPenyesuaian({ stokAkhir, alasan }, stokSaatIni) {
  const galat = {}

  const akhir = parseStokAkhir(stokAkhir)
  if (akhir === null) galat.stokAkhir = `Stok akhir harus bilangan bulat 0 sampai ${STOK_MAKS}.`
  else if (akhir === stokSaatIni) galat.stokAkhir = 'Stok akhir sama dengan stok saat ini.'

  const teks = (alasan ?? '').trim()
  if (!teks) galat.alasan = 'Alasan penyesuaian wajib diisi.'
  else if (teks.length > ALASAN_MAKS) galat.alasan = `Alasan maksimal ${ALASAN_MAKS} karakter.`

  return galat
}

// Menipis jika stok <= batas minimum (aturan di spesifikasi database)
export function statusStok(varian) {
  const stok = varian.stock_quantity?? 0
  if (stok <= 0) return 'habis'
  return stok <= (varian.minimum_stock ?? 0) ? 'menipis' : 'aman'
}

export function saringStok(daftar, { kata = '', hanyaMenipis = false } = {}) {
  const cari = kata.trim().toLowerCase()
  return (daftar ?? []).filter((v) => {
    if (hanyaMenipis && statusStok(v) === 'aman') return false
    if (!cari) return true
    const teks = `${v.products?.product_name ?? ''} ${v.size} ${v.color}`.toLowerCase()
    return teks.includes(cari)
  })
}

