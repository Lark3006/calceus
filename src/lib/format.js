const FORMAT_RUPIAH = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
})

export function formatRupiah(nilai) {
  if (nilai === null || nilai === undefined || nilai === '') return '-'
  const angka = Number(nilai)
  if (!Number.isFinite(angka)) return '-'
  return FORMAT_RUPIAH.format(angka)
}

const FORMAT_TANGGAL = new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short' })

export function formatTanggal(nilai) {
  if (!nilai) return '-'
  const waktu = new Date(nilai)
  return Number.isNaN(waktu.getTime()) ? '-' : FORMAT_TANGGAL.format(waktu)
}