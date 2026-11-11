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