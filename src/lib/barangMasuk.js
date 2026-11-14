export const JUMLAH_MAKS = 100000
const SATU_HARI = 24 * 60 * 60 * 1000

// Bilangan bulat 1 sampai JUMLAH_MAKS
export function parseJumlah(teks) {
  const mentah = String(teks ?? '').trim()
  if (!/^\d+$/.test(mentah)) return null
  const angka = Number(mentah)
  return angka >= 1 && angka <= JUMLAH_MAKS ? angka : null
}

// Nilai awal untuk input datetime-local (waktu setempat)
export function tanggalLokal(sekarang = new Date()) {
  const dua = (n) => String(n).padStart(2, '0')
  return `${sekarang.getFullYear()}-${dua(sekarang.getMonth() + 1)}-${dua(sekarang.getDate())}T${dua(sekarang.getHours())}:${dua(sekarang.getMinutes())}`
}

export function tanggalKeIso(tanggal) {
  if (!tanggal) return null
  const waktu = new Date(tanggal)
  return Number.isNaN(waktu.getTime()) ? null : waktu.toISOString()
}

// Aturan sama dengan fungsi database; database tetap pemeriksa akhir
export function validasiPenerimaan({ tanggal, baris }, sekarang = new Date()) {
  const galat = {}
  const galatBaris = {}

  if (!baris || baris.length === 0) galat.umum = 'Tambahkan minimal satu baris barang.'

  if (tanggal) {
    const waktu = new Date(tanggal)
    if (Number.isNaN(waktu.getTime())) {
      galat.tanggal = 'Tanggal tidak valid.'
    } else if (waktu.getTime() > sekarang.getTime() + SATU_HARI) {
      galat.tanggal = 'Tanggal tidak boleh lebih dari 1 hari ke depan.'
    }
  }

  const sudahDipilih = new Set()
  for (const b of baris ?? []) {
    const g = {}
    if (!b.variant_id) g.variant_id = 'Pilih varian.'
    else if (sudahDipilih.has(b.variant_id)) g.variant_id = 'Varian ini sudah dipilih di baris lain.'
    else sudahDipilih.add(b.variant_id)

    if (parseJumlah(b.quantity) === null) {
      g.quantity = `Jumlah harus bilangan bulat 1 sampai ${JUMLAH_MAKS}.`
    }
    if (Object.keys(g).length > 0) galatBaris[b.id] = g
  }

  const valid = Object.keys(galat).length === 0 && Object.keys(galatBaris).length === 0
  return { valid, galat, galatBaris }
}

export function siapkanItem(baris) {
  return baris.map((b) => ({ variant_id: b.variant_id, quantity: parseJumlah(b.quantity) }))
}

export function ringkasPenerimaan(penerimaan) {
  const item = penerimaan?.goods_receipt_items ?? []
  return {
    jumlahBaris: item.length,
    totalPasang: item.reduce((jumlah, i) => jumlah + (i.quantity ?? 0), 0),
  }
}

export function labelVarian(varian) {
  return `${varian.products?.product_name ?? '-'} — ${varian.size} / ${varian.color}`
}

export function urutkanOpsiVarian(daftar) {
  return [...(daftar ?? [])].sort(
    (a, b) =>
      (a.products?.product_name ?? '').localeCompare(b.products?.product_name ?? '', 'id') ||
      a.size.localeCompare(b.size, 'id', { numeric: true }) ||
      a.color.localeCompare(b.color, 'id'),
  )
}