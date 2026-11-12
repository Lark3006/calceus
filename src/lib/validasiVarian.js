export const MINIMUM_MAKS = 100000

// Bilangan bulat 0 atau lebih
export function parseMinimum(teks) {
  const mentah = String(teks ?? '').trim()
  if (!/^\d+$/.test(mentah)) return null
  const angka = Number(mentah)
  return angka <= MINIMUM_MAKS ? angka : null
}

export function validasiFormVarian(nilai) {
  const galat = {}
  const ukuran = (nilai.size ?? '').trim()
  const warna = (nilai.color ?? '').trim()

  if (!ukuran) galat.size = 'Ukuran wajib diisi.'
  else if (ukuran.length > 20) galat.size = 'Ukuran maksimal 20 karakter.'

  if (!warna) galat.color = 'Warna wajib diisi.'
  else if (warna.length > 30) galat.color = 'Warna maksimal 30 karakter.'

  if (parseMinimum(nilai.minimum_stock) === null) {
    galat.minimum_stock = 'Batas minimum harus bilangan bulat 0 atau lebih.'
  }
  return galat
}

export function siapkanPayloadVarian(nilai) {
  return {
    size: nilai.size.trim(),
    color: nilai.color.trim(),
    minimum_stock: parseMinimum(nilai.minimum_stock),
  }
}