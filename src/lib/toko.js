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