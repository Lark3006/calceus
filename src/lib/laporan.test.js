import { describe, it, expect } from 'vitest'
import {
  hariIniWib,
  geserHari,
  selisihHari,
  awalBulan,
  rentangCepat,
  validasiRentang,
  batasWaktuWib,
  formatHariPendek,
  siapkanDataGrafik,
  RENTANG_MAKS_HARI,
} from './laporan'

const sekarang = new Date('2026-11-17T10:00:00Z') // 17 November 2026, 17:00 WIB

describe('tanggal', () => {
  it('menentukan hari ini berdasarkan WIB', () => {
    expect(hariIniWib(new Date('2026-11-17T17:30:00Z'))).toBe('2026-11-18')
    expect(hariIniWib(new Date('2026-11-17T10:00:00Z'))).toBe('2026-11-17')
  })

  it('menggeser hari melewati batas bulan dan tahun', () => {
    expect(geserHari('2026-11-01', -1)).toBe('2026-10-31')
    expect(geserHari('2026-12-30', 3)).toBe('2027-01-02')
  })

  it('menghitung selisih hari', () => {
    expect(selisihHari('2026-11-01', '2026-11-17')).toBe(16)
    expect(selisihHari('2026-11-17', '2026-11-01')).toBe(-16)
  })

  it('menentukan awal bulan', () => {
    expect(awalBulan('2026-11-17')).toBe('2026-11-01')
  })
})

describe('rentangCepat', () => {
  it('hari ini', () => {
    expect(rentangCepat('hari_ini', sekarang)).toEqual({ dari: '2026-11-17', sampai: '2026-11-17' })
  })

  it('7 hari terakhir termasuk hari ini', () => {
    expect(rentangCepat('7_hari', sekarang)).toEqual({ dari: '2026-11-11', sampai: '2026-11-17' })
  })

  it('30 hari terakhir termasuk hari ini', () => {
    expect(rentangCepat('30_hari', sekarang)).toEqual({ dari: '2026-10-19', sampai: '2026-11-17' })
  })

  it('bulan ini', () => {
    expect(rentangCepat('bulan_ini', sekarang)).toEqual({ dari: '2026-11-01', sampai: '2026-11-17' })
  })
})

describe('validasiRentang', () => {
  it('lolos untuk rentang yang benar', () => {
    expect(validasiRentang('2026-11-01', '2026-11-17')).toBeNull()
    expect(validasiRentang('2026-11-17', '2026-11-17')).toBeNull()
  })

  it('menolak tanggal kosong atau berformat salah', () => {
    expect(validasiRentang('', '2026-11-17')).toBeTruthy()
    expect(validasiRentang('17/11/2026', '2026-11-17')).toBeTruthy()
  })

  it('menolak rentang terbalik', () => {
    expect(validasiRentang('2026-11-17', '2026-11-01')).toMatch(/tidak boleh setelah/i)
  })

  it('menolak rentang lebih dari batas hari', () => {
    expect(validasiRentang('2025-01-01', '2026-11-17')).toMatch(String(RENTANG_MAKS_HARI))
  })

  it('menolak tanggal yang tidak ada di kalender', () => {
    expect(validasiRentang('2026-13-45', '2026-11-17')).toMatch(/tidak valid/i)
  })
})

describe('batas waktu dan data grafik', () => {
  it('menyusun batas waktu WIB untuk kueri tabel', () => {
    expect(batasWaktuWib('2026-11-01', '2026-11-17')).toEqual({
      awal: '2026-11-01T00:00:00+07:00',
      akhir: '2026-11-17T23:59:59.999+07:00',
    })
  })

  it('menyusun data grafik dari baris penjualan per hari', () => {
    expect(formatHariPendek('2026-11-05')).toBe('05/11')
    expect(siapkanDataGrafik([{ day: '2026-11-16', total_sales: '100000.00', transaction_count: 1 }])).toEqual([
      { hari: '16/11', pendapatan: 100000, transaksi: 1 },
    ])
  })
})