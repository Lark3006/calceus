// tel: dari nomor yang ditulis bebas (spasi, tanda hubung); null jika tidak ada angka
export function tautanTelepon(nomor) {
  const teks = (nomor ?? '').trim()
  const digit = teks.replace(/\D/g, '')
  if (!digit) return null
  return `tel:${teks.startsWith('+') ? '+' : ''}${digit}`
}

export function tautanPeta(alamat) {
  const teks = (alamat ?? '').trim()
  return teks ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(teks)}` : null
}

// Hanya tautan http(s) bernama yang dipakai; skema lain (misalnya javascript:) dibuang
export function sosialValid(daftar) {
  return (daftar ?? []).filter((s) => s && s.nama && /^https?:\/\//i.test(s.url ?? ''))
}

export function adaKontak(toko) {
  return Boolean(
    (toko.alamat ?? '').trim() ||
      (toko.telepon ?? '').trim() ||
      (toko.email ?? '').trim() ||
      sosialValid(toko.mediaSosial).length > 0,
  )
}

export const MAKS_SOSIAL = 6

// Validasi formulir Pengaturan; kunci hasil = nama kolom, sosial_<i> untuk baris media sosial
export function validasiInfoToko(info) {
  const galat = {}
  if (info.alamat.trim().length > 300) galat.alamat = 'Alamat maksimal 300 karakter.'
  const telepon = info.telepon.trim()
  if (telepon && !/^\+?[\d\s-]{6,30}$/.test(telepon)) {
    galat.telepon = 'Gunakan angka, spasi, tanda hubung, atau awalan +.'
  }
  const email = info.email.trim()
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) galat.email = 'Format email tidak valid.'
  if (info.jamBuka.trim().length > 120) galat.jamBuka = 'Jam buka maksimal 120 karakter.'
  info.mediaSosial.forEach((s, i) => {
    if (!s.nama.trim()) galat[`sosial_${i}`] = 'Nama wajib diisi.'
    else if (!/^https?:\/\/\S+$/i.test(s.url.trim())) galat[`sosial_${i}`] = 'Tautan harus diawali http:// atau https://'
  })
  return galat
}