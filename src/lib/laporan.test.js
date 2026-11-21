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
  bandingkan,
  buatCsvLaporan,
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

describe('bandingkan', () => {
  it('menghitung kenaikan dan penurunan dalam persen', () => {
    expect(bandingkan(150, 100)).toEqual({ teks: '↑ 50% dari kemarin', arah: 'naik' })
    expect(bandingkan(50, 100)).toEqual({ teks: '↓ 50% dari kemarin', arah: 'turun' })
  })

  it('menangani nilai sama dan kemarin nol', () => {
    expect(bandingkan(100, 100).arah).toBe('netral')
    expect(bandingkan(100, 0)).toEqual({ teks: 'Naik dari 0 kemarin', arah: 'naik' })
    expect(bandingkan('0', null).teks).toBe('Sama dengan kemarin')
  })
})

describe('buatCsvLaporan', () => {
  it('menyusun bagian ringkasan, harian, terlaris, dan transaksi dengan pemisah titik koma', () => {
    const csv = buatCsvLaporan({
      periode: { dari: '2026-11-01', sampai: '2026-11-22' },
      ringkasan: { total_sales: '700000.00', transaction_count: 2, units_sold: 3 },
      harian: [{ day: '2026-11-21', total_sales: '700000.00', transaction_count: 2 }],
      terlaris: [{ product_name: 'Samba; "OG"', units_sold: 3, total_sales: '700000.00' }],
      transaksi: [
        {
          transaction_number: 'TRX-1',
          transaction_date: '2026-11-21T03:00:00Z',
          payment_method: 'cash',
          total_amount: 700000,
        },
      ],
      labelMetode: () => 'Tunai',
    })
    const baris = csv.split('\r\n')
    expect(baris[1]).toBe('Periode;2026-11-01;2026-11-22')
    expect(baris).toContain('Total pendapatan;700000')
    expect(baris).toContain('2026-11-21;700000;2')
    expect(baris).toContain('"Samba; ""OG""";3;700000')
    expect(baris).toContain('TRX-1;2026-11-21T03:00:00Z;Tunai;700000')
  })
})