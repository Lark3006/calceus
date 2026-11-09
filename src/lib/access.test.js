import { describe, it, expect } from 'vitest'
import { canAccess, MENU_KEYS } from './access'

const owner = { role: 'owner', is_active: true }
const employee = { role: 'employee', is_active: true }

describe('canAccess', () => {
  it('menolak jika profil belum ada', () => {
    expect(canAccess(null, [], 'dashboard')).toBe(false)
    expect(canAccess(undefined, [], 'dashboard')).toBe(false)
  })

  it('menolak akun nonaktif, termasuk Owner', () => {
    expect(canAccess({ ...owner, is_active: false }, [], 'dashboard')).toBe(false)
    expect(canAccess({ ...employee, is_active: false }, ['dashboard'], 'dashboard')).toBe(false)
  })

  it('Owner boleh mengakses semua menu', () => {
    for (const key of MENU_KEYS) {
      expect(canAccess(owner, [], key)).toBe(true)
    }
  })

  it('pegawai hanya boleh menu yang izinnya diberikan', () => {
    const izin = ['sales', 'products']
    expect(canAccess(employee, izin, 'sales')).toBe(true)
    expect(canAccess(employee, izin, 'products')).toBe(true)
    expect(canAccess(employee, izin, 'reports')).toBe(false)
  })

  it('pegawai tidak pernah boleh menu users, walau tercantum di daftar izin', () => {
    expect(canAccess(employee, ['users'], 'users')).toBe(false)
  })

  it('menolak kunci menu yang tidak dikenal', () => {
    expect(canAccess(owner, [], 'menu_palsu')).toBe(false)
  })

  it('menolak peran yang tidak dikenal', () => {
    expect(canAccess({ role: 'customer', is_active: true }, ['sales'], 'sales')).toBe(false)
  })

  it('menolak jika daftar izin bukan array', () => {
    expect(canAccess(employee, undefined, 'sales')).toBe(false)
    expect(canAccess(employee, null, 'sales')).toBe(false)
  })
})