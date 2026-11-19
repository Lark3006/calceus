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

function hapusNol(angka) {
  return String(Math.round(angka * 10) / 10).replace('.', ',')
}

// Ringkas angka untuk sumbu grafik: 1500000 -> "1,5 jt", 250000 -> "250 rb"
export function formatSingkat(angka) {
  const nilai = Number(angka)
  if (!Number.isFinite(nilai)) return '0'
  const mutlak = Math.abs(nilai)
  if (mutlak >= 1_000_000_000) return `${hapusNol(nilai / 1_000_000_000)} M`
  if (mutlak >= 1_000_000) return `${hapusNol(nilai / 1_000_000)} jt`
  if (mutlak >= 1_000) return `${hapusNol(nilai / 1_000)} rb`
  return String(nilai)
}