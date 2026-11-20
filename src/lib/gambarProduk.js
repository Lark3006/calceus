export const BATAS_UNGGAH = 2 * 1024 * 1024
export const BATAS_BERKAS_MASUK = 15 * 1024 * 1024
export const TIPE_FOTO = ['image/jpeg', 'image/png', 'image/webp']

const EKSTENSI = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' }

// Galat dengan pesan yang aman ditampilkan apa adanya ke pengguna
export function buatGalatFoto(pesan) {
  const galat = new Error(pesan)
  galat.name = 'GalatFoto'
  return galat
}

// Mengembalikan pesan galat, atau null jika berkas boleh diproses
export function validasiBerkasGambar(berkas) {
  if (!berkas || !TIPE_FOTO.includes(berkas.type)) return 'Format foto harus JPEG, PNG, atau WebP.'
  if (berkas.size > BATAS_BERKAS_MASUK) return 'Ukuran foto maksimal 15 MB.'
  return null
}

// Mengecilkan dengan menjaga perbandingan sisi, dan tidak pernah memperbesar
export function hitungUkuranBaru(lebar, tinggi, maksSisi = 1600) {
  const terpanjang = Math.max(lebar, tinggi)
  if (terpanjang <= maksSisi) return { lebar, tinggi }
  const skala = maksSisi / terpanjang
  return {
    lebar: Math.max(1, Math.round(lebar * skala)),
    tinggi: Math.max(1, Math.round(tinggi * skala)),
  }
}

export function ekstensiDariTipe(tipe) {
  return EKSTENSI[tipe] ?? 'bin'
}

export function namaBerkasUnik(tipe, acak = crypto.randomUUID()) {
  return `${acak}.${ekstensiDariTipe(tipe)}`
}

// Path berkas di bucket dari alamat publiknya; null jika alamat bukan milik bucket kita
export function pathDariUrl(url, dasar) {
  if (!url || !url.startsWith(dasar)) return null
  const sisa = url.slice(dasar.length).split('?')[0]
  if (!sisa) return null
  try {
    return decodeURIComponent(sisa)
  } catch {
    return null
  }
}