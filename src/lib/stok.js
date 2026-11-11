export function ringkasStok(varian) {
  const daftar = Array.isArray(varian) ? varian : []
  const total = daftar.reduce((jumlah, v) => jumlah + (v.stock_quantity ?? 0), 0)
  const menipis = daftar.filter((v) => (v.stock_quantity ?? 0) <= (v.minimum_stock ?? 0)).length
  return { jumlahVarian: daftar.length, total, menipis }
}