// Kunci menu harus sama dengan permission_key di tabel permissions
export const MENU_KEYS = [
  'dashboard',
  'products',
  'inventory',
  'goods_in',
  'sales',
  'reports',
  'users',
  'settings',
]

// Menu yang hanya untuk Owner; tidak pernah bisa diberikan ke pegawai
export const KHUSUS_OWNER = ['users', 'settings']

// Keputusan akses di sisi tampilan (UX). Keamanan sebenarnya tetap ditegakkan RLS di database.
export function canAccess(profile, permissionKeys, menuKey) {
  if (!profile || !profile.is_active) return false
  if (!MENU_KEYS.includes(menuKey)) return false

  if (profile.role === 'owner') return true

  if (profile.role === 'employee') {
    if (KHUSUS_OWNER.includes(menuKey)) return false
    return Array.isArray(permissionKeys) && permissionKeys.includes(menuKey)
  }

  return false
}