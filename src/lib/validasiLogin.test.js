import { describe, it, expect } from 'vitest'
import { validasiFormLogin, pesanErrorLogin } from './validasiLogin'

describe('validasiFormLogin', () => {
  it('lolos jika email dan password terisi dengan benar', () => {
    expect(validasiFormLogin({ email: 'a@b.co', password: 'rahasia' })).toEqual({})
  })

  it('menolak email dan password kosong', () => {
    const hasil = validasiFormLogin({ email: '', password: '' })
    expect(hasil.email).toBeTruthy()
    expect(hasil.password).toBeTruthy()
  })

  it('menolak format email yang salah', () => {
    expect(validasiFormLogin({ email: 'bukan-email', password: 'x' }).email).toBeTruthy()
  })

  it('mengabaikan spasi di sekitar email', () => {
    expect(validasiFormLogin({ email: '  a@b.co  ', password: 'x' })).toEqual({})
  })

  it('tidak membatasi panjang password saat login', () => {
    expect(validasiFormLogin({ email: 'a@b.co', password: 'x' })).toEqual({})
  })
})

describe('pesanErrorLogin', () => {
  it('mengembalikan null jika tidak ada error', () => {
    expect(pesanErrorLogin(null)).toBeNull()
  })

  it('pesan kredensial salah', () => {
    expect(pesanErrorLogin({ status: 400, code: 'invalid_credentials' })).toBe('Email atau password salah.')
  })

  it('pesan akun belum dikonfirmasi', () => {
    expect(pesanErrorLogin({ status: 400, code: 'email_not_confirmed' })).toMatch(/belum dikonfirmasi/i)
  })

  it('pesan kendala jaringan', () => {
    expect(pesanErrorLogin({ name: 'AuthRetryableFetchError', status: 0 })).toMatch(/terhubung/i)
  })

  it('pesan terlalu banyak percobaan', () => {
    expect(pesanErrorLogin({ status: 429 })).toMatch(/terlalu banyak/i)
  })

  it('pesan umum untuk error lain', () => {
    expect(pesanErrorLogin({ status: 500, code: 'unexpected_failure' })).toBe('Gagal masuk. Coba lagi beberapa saat.')
  })
})