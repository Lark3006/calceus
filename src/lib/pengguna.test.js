import { describe, it, expect } from 'vitest'
import {
  DAFTAR_IZIN_PEGAWAI,
  izinBerubah,
  labelIzin,
  ringkasIzin,
  validasiPegawaiBaru,
} from './pengguna'

describe('daftar izin pegawai', () => {
  it('tidak memuat izin users dan setiap izin punya label', () => {
    const kunci = DAFTAR_IZIN_PEGAWAI.map((i) => i.key)
    expect(kunci).not.toContain('users')
    expect(kunci).toContain('sales')
    expect(new Set(kunci).size).toBe(kunci.length)
    expect(DAFTAR_IZIN_PEGAWAI.every((i) => i.label)).toBe(true)
  })

  it('labelIzin mengembalikan kuncinya jika tidak dikenal', () => {
    expect(labelIzin('sales')).toBeTruthy()
    expect(labelIzin('tidak_ada')).toBe('tidak_ada')
  })

  it('ringkasIzin menampilkan Tanpa izin atau daftar label', () => {
    expect(ringkasIzin([])).toBe('Tanpa izin')
    expect(ringkasIzin(['reports', 'sales']).split(', ').sort()).toEqual(
      [labelIzin('reports'), labelIzin('sales')].sort(),
    )
  })
})

describe('validasiPegawaiBaru', () => {
  const valid = { fullName: 'Budi', email: 'budi@toko.co', password: 'rahasia123' }

  it('lolos dan merapikan nama serta email', () => {
    const hasil = validasiPegawaiBaru({ fullName: ' Budi ', email: ' Budi@Toko.co ', password: 'rahasia123' })
    expect(hasil.galat).toEqual({})
    expect(hasil.data).toEqual(valid)
  })

  it('menolak nama kosong', () => {
    expect(validasiPegawaiBaru({ ...valid, fullName: '  ' }).galat.fullName).toBeTruthy()
  })

  it('menolak email yang formatnya salah', () => {
    expect(validasiPegawaiBaru({ ...valid, email: 'budi@toko' }).galat.email).toBeTruthy()
  })

  it('menolak password yang terlalu pendek', () => {
    expect(validasiPegawaiBaru({ ...valid, password: '1234567' }).galat.password).toMatch(/minimal 8/i)
  })

  it('menolak password yang terlalu panjang', () => {
    expect(validasiPegawaiBaru({ ...valid, password: 'a'.repeat(73) }).galat.password).toMatch(/maksimal 72/i)
  })
})

describe('izinBerubah', () => {
  it('membandingkan himpunan izin tanpa memperhatikan urutan', () => {
    expect(izinBerubah(['sales', 'reports'], ['reports', 'sales'])).toBe(false)
    expect(izinBerubah(['sales'], ['sales', 'reports'])).toBe(true)
    expect(izinBerubah([], [])).toBe(false)
  })
})