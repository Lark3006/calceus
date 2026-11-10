import { describe, it, expect } from 'vitest'
import { menuUntukPengguna, DAFTAR_MENU } from './menu'

const owner = { role: 'owner', is_active: true }
const pegawai = { role: 'employee', is_active: true }
const label = (menu) => menu.map((item) => item.label)

describe('menuUntukPengguna', () => {
  it('Owner melihat semua menu', () => {
    expect(menuUntukPengguna(owner, [])).toHaveLength(DAFTAR_MENU.length)
  })

  it('pegawai hanya melihat menu berizin dan Pengaturan', () => {
    expect(label(menuUntukPengguna(pegawai, ['sales']))).toEqual(['Transaksi Penjualan', 'Pengaturan'])
  })

  it('pegawai tidak pernah melihat menu Pengguna, walau izinnya tercantum', () => {
    expect(label(menuUntukPengguna(pegawai, ['users']))).not.toContain('Pengguna')
  })

  it('akun nonaktif tidak melihat menu apa pun', () => {
    expect(menuUntukPengguna({ ...owner, is_active: false }, [])).toEqual([])
  })

  it('tanpa profil tidak ada menu', () => {
    expect(menuUntukPengguna(null, [])).toEqual([])
  })

  it('urutan menu mengikuti daftar', () => {
    expect(label(menuUntukPengguna(owner, []))).toEqual(label(DAFTAR_MENU))
  })
})