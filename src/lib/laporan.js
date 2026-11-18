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