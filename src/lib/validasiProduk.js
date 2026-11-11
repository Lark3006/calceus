// numeric(12,2) di database: batas atas 9.999.999.999
export const HARGA_MAKS = 9999999999

// Menerima "1799000" atau "1.799.000". Menolak desimal, koma, huruf, dan negatif.
export function parseHarga(teks) {
  const mentah = String(teks ?? '').trim()
  if (!/^(\d+|\d{1,3}(\.\d{3})+)$/.test(mentah)) return null
  const angka = Number(mentah.replace(/\./g, ''))
  return angka <= HARGA_MAKS ? angka : null
}

export function validasiFormProduk(nilai) {
  const galat = {}

  const nama = (nilai.product_name ?? '').trim()
  if (!nama) galat.product_name = 'Nama produk wajib diisi.'
  else if (nama.length > 150) galat.product_name = 'Nama produk maksimal 150 karakter.'

  if (!nilai.category_id) galat.category_id = 'Kategori wajib dipilih.'
  if (!nilai.brand_id) galat.brand_id = 'Merek wajib dipilih.'

  const teksHarga = String(nilai.sale_price ?? '').trim()
  if (!teksHarga) {
    galat.sale_price = 'Harga wajib diisi.'
  } else {
    const harga = parseHarga(teksHarga)
    if (harga === null) galat.sale_price = 'Harga harus berupa bilangan bulat Rupiah, contoh 1799000.'
    else if (harga <= 0) galat.sale_price = 'Harga harus lebih dari 0.'
  }

  if ((nilai.description ?? '').length > 1000) galat.description = 'Deskripsi maksimal 1000 karakter.'
  return galat
}

export function siapkanPayloadProduk(nilai) {
  const deskripsi = (nilai.description ?? '').trim()
  return {
    product_name: nilai.product_name.trim(),
    category_id: nilai.category_id,
    brand_id: nilai.brand_id,
    sale_price: parseHarga(nilai.sale_price),
    description: deskripsi === '' ? null : deskripsi,
  }
}