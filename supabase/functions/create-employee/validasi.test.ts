import { describe, it, expect } from 'vitest'
import { validasiInputPegawai } from './validasi.ts'

const valid = { email: ' Budi@Toko.co ', password: 'rahasia123', full_name: ' Budi ' }
const hasilValid = {
  ok: true,
  data: { email: 'budi@toko.co', password: 'rahasia123', fullName: 'Budi' },
}

describe('validasiInputPegawai', () => {
  it('menerima input valid dan merapikan email serta nama', () => {
    expect(validasiInputPegawai(valid)).toEqual(hasilValid)
  })

  it('menolak body yang bukan objek', () => {
    expect(validasiInputPegawai(null).ok).toBe(false)
    expect(validasiInputPegawai('teks').ok).toBe(false)
  })

  it('menolak email yang tidak valid', () => {
    expect(validasiInputPegawai({ ...valid, email: 'bukan-email' })).toMatchObject({ ok: false })
  })

  it('menolak password kurang dari 8 karakter', () => {
    expect(validasiInputPegawai({ ...valid, password: '1234567' })).toMatchObject({ ok: false })
  })

  it('menolak password lebih dari 72 karakter', () => {
    expect(validasiInputPegawai({ ...valid, password: 'a'.repeat(73) })).toMatchObject({ ok: false })
  })

  it('menolak nama kosong atau hanya spasi', () => {
    expect(validasiInputPegawai({ ...valid, full_name: '   ' })).toMatchObject({ ok: false })
  })

  it('menolak nama lebih dari 100 karakter', () => {
    expect(validasiInputPegawai({ ...valid, full_name: 'a'.repeat(101) })).toMatchObject({ ok: false })
  })

  it('menolak tipe data yang salah', () => {
    expect(validasiInputPegawai({ ...valid, email: 123 })).toMatchObject({ ok: false })
  })

  it('mengabaikan field role dari klien', () => {
    expect(validasiInputPegawai({ ...valid, role: 'owner' })).toEqual(hasilValid)
  })
})