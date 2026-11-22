export const RENTANG_MAKS_HARI = 366
const POLA_TANGGAL = /^\d{4}-\d{2}-\d{2}$/

const FORMAT_WIB = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Jakarta',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
})

// Tanggal hari ini di WIB (YYYY-MM-DD), sama dengan batas hari di database
export function hariIniWib(sekarang = new Date()) {
  return FORMAT_WIB.format(sekarang)
}

export function geserHari(iso, jumlah) {
  const waktu = new Date(`${iso}T00:00:00Z`)
  waktu.setUTCDate(waktu.getUTCDate() + jumlah)
  return waktu.toISOString().slice(0, 10)
}

export function selisihHari(dari, sampai) {
  return Math.round((new Date(`${sampai}T00:00:00Z`) - new Date(`${dari}T00:00:00Z`)) / 86400000)
}

export function awalBulan(iso) {
  return `${iso.slice(0, 8)}01`
}

export const RENTANG_CEPAT = [
  { id: 'hari_ini', label: 'Hari ini' },
  { id: '7_hari', label: '7 hari' },
  { id: '30_hari', label: '30 hari' },
  { id: 'bulan_ini', label: 'Bulan ini' },
]

export function rentangCepat(id, sekarang = new Date()) {
  const hari = hariIniWib(sekarang)
  switch (id) {
    case '7_hari':
      return { dari: geserHari(hari, -6), sampai: hari }
    case '30_hari':
      return { dari: geserHari(hari, -29), sampai: hari }
    case 'bulan_ini':
      return { dari: awalBulan(hari), sampai: hari }
    default:
      return { dari: hari, sampai: hari }
  }
}

// Mengembalikan pesan galat, atau null jika rentang valid
export function validasiRentang(dari, sampai) {
  if (!POLA_TANGGAL.test(dari ?? '') || !POLA_TANGGAL.test(sampai ?? '')) {
    return 'Isi tanggal awal dan akhir.'
  }
  const selisih = selisihHari(dari, sampai)
  if (Number.isNaN(selisih)) return 'Tanggal tidak valid.'
  if (selisih < 0) return 'Tanggal awal tidak boleh setelah tanggal akhir.'
  if (selisih > RENTANG_MAKS_HARI) return `Rentang tanggal maksimal ${RENTANG_MAKS_HARI} hari.`
  return null
}

// Batas waktu untuk kueri tabel (WIB = UTC+7, tanpa waktu musim panas)
export function batasWaktuWib(dari, sampai) {
  return { awal: `${dari}T00:00:00+07:00`, akhir: `${sampai}T23:59:59.999+07:00` }
}

export function formatHariPendek(iso) {
  const [, bulan, hari] = iso.split('-')
  return `${hari}/${bulan}`
}

export function siapkanDataGrafik(baris) {
  return (baris ?? []).map((b) => ({
    hari: formatHariPendek(b.day),
    pendapatan: Number(b.total_sales),
    transaksi: Number(b.transaction_count),
  }))
}

// Perbandingan dengan periode sebelumnya, untuk catatan kecil di kartu angka
export function bandingkan(kini, lalu, satuan = 'kemarin') {
  const a = Number(kini) || 0
  const b = Number(lalu) || 0
  if (a === b) return { teks: `Sama dengan ${satuan}`, arah: 'netral' }
  if (b === 0) return { teks: `Naik dari 0 ${satuan}`, arah: 'naik' }
  const persen = Math.round(((a - b) / b) * 100)
  if (persen === 0) return { teks: `Hampir sama dengan ${satuan}`, arah: 'netral' }
  return persen > 0
    ? { teks: `↑ ${persen}% dari ${satuan}`, arah: 'naik' }
    : { teks: `↓ ${Math.abs(persen)}% dari ${satuan}`, arah: 'turun' }
}

// CSV untuk dibuka di Excel (pemisah titik koma agar cocok dengan Excel berbahasa Indonesia)
function selCsv(nilai) {
  const teks = String(nilai ?? '')
  return /[";\n]/.test(teks) ? `"${teks.replace(/"/g, '""')}"` : teks
}

export function buatCsvLaporan({ periode, ringkasan, harian, terlaris, transaksi, labelMetode }) {
  const baris = [
    ['Laporan Penjualan Calceus'],
    ['Periode', periode.dari, periode.sampai],
    [],
    ['Ringkasan'],
    ['Total pendapatan', Number(ringkasan.total_sales)],
    ['Jumlah transaksi', Number(ringkasan.transaction_count)],
    ['Unit terjual', Number(ringkasan.units_sold)],
    [],
    ['Penjualan per hari'],
    ['Tanggal', 'Pendapatan', 'Transaksi'],
    ...harian.map((h) => [h.day, Number(h.total_sales), Number(h.transaction_count)]),
    [],
    ['Produk terlaris'],
    ['Produk', 'Unit terjual', 'Pendapatan'],
    ...terlaris.map((p) => [p.product_name, Number(p.units_sold), Number(p.total_sales)]),
    [],
    ['Transaksi'],
    ['Nomor', 'Waktu', 'Metode', 'Total'],
    ...transaksi.map((t) => [
      t.transaction_number,
      t.transaction_date,
      labelMetode(t.payment_method),
      Number(t.total_amount),
    ]),
  ]
  return baris.map((b) => b.map(selCsv).join(';')).join('\r\n')
}

export function unduhCsv(namaBerkas, isi) {
  // BOM agar Excel membaca UTF-8 dengan benar
  const blob = new Blob(['﻿', isi], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = namaBerkas
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}