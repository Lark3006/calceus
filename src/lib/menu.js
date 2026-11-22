import { canAccess } from './access'

// key = permission_key di database. key null = tersedia untuk semua pengguna aktif.
export const DAFTAR_MENU = [
  { key: 'dashboard', label: 'Dashboard', to: '/dashboard' },
  { key: 'products', label: 'Data Produk', to: '/produk' },
  { key: 'inventory', label: 'Manajemen Stok', to: '/stok' },
  { key: 'goods_in', label: 'Barang Masuk', to: '/barang-masuk' },
  { key: 'sales', label: 'Transaksi Penjualan', to: '/penjualan' },
  { key: 'reports', label: 'Laporan Penjualan', to: '/laporan' },
  { key: 'users', label: 'Pengguna', to: '/pengguna' },
  { key: 'settings', label: 'Pengaturan', to: '/pengaturan' },
]

export function menuUntukPengguna(profile, permissionKeys) {
  return DAFTAR_MENU.filter((item) => {
    if (item.key === null) return Boolean(profile && profile.is_active)
    return canAccess(profile, permissionKeys, item.key)
  })
}