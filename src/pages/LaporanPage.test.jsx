import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import LaporanPage from './LaporanPage'
import {
  ambilRingkasan,
  ambilPenjualanHarian,
  ambilProdukTerlaris,
  ambilTransaksiPeriode,
} from '../lib/laporanApi'
import { rentangCepat } from '../lib/laporan'

vi.mock('../lib/laporanApi', () => ({
  ambilRingkasan: vi.fn(),
  ambilPenjualanHarian: vi.fn(),
  ambilProdukTerlaris: vi.fn(),
  ambilTransaksiPeriode: vi.fn(),
}))

const transaksi = {
  id: 't1',
  transaction_number: 'TRX-1',
  transaction_date: '2026-11-17T02:00:00Z',
  payment_method: 'cash',
  total_amount: 300000,
}

describe('LaporanPage', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    vi.mocked(ambilRingkasan).mockResolvedValue({ total_sales: '400000.00', transaction_count: 2, units_sold: 4 })
    vi.mocked(ambilPenjualanHarian).mockResolvedValue([
      { day: '2026-11-16', total_sales: '100000.00', transaction_count: 1 },
    ])
    vi.mocked(ambilProdukTerlaris).mockResolvedValue([
      { product_id: 'p1', product_name: 'Samba', units_sold: 4, total_sales: '400000.00' },
    ])
    vi.mocked(ambilTransaksiPeriode).mockResolvedValue([transaksi])
  })

  it('menampilkan keadaan memuat', () => {
    vi.mocked(ambilRingkasan).mockReturnValue(new Promise(() => {}))
    render(<LaporanPage />)
    expect(screen.getByText(/memuat laporan/i)).toBeTruthy()
  })

  it('menampilkan kartu ringkasan', async () => {
    render(<LaporanPage />)
    expect((await screen.findByTestId('kartu-pendapatan')).textContent).toMatch(/400\.000/)
    expect(screen.getByTestId('kartu-transaksi').textContent).toBe('2')
    expect(screen.getByTestId('kartu-unit').textContent).toBe('4')
  })

  it('menampilkan produk terlaris', async () => {
    render(<LaporanPage />)
    expect(await screen.findByText('Samba')).toBeTruthy()
    expect(screen.getByText('4 pasang')).toBeTruthy()
  })

  it('menampilkan transaksi pada periode', async () => {
    render(<LaporanPage />)
    expect(await screen.findByText('TRX-1')).toBeTruthy()
    expect(screen.getByText('Tunai')).toBeTruthy()
  })

  it('menampilkan galat dan memuat ulang saat Coba lagi diklik', async () => {
    vi.mocked(ambilRingkasan).mockRejectedValueOnce({ code: '42501' })
    render(<LaporanPage />)
    expect(await screen.findByText(/tidak memiliki izin melihat laporan/i)).toBeTruthy()

    fireEvent.click(screen.getByText('Coba lagi'))
    expect((await screen.findByTestId('kartu-transaksi')).textContent).toBe('2')
  })

  it('memuat ulang data saat rentang cepat dipilih', async () => {
    render(<LaporanPage />)
    await screen.findByTestId('kartu-pendapatan')

    fireEvent.click(screen.getByRole('button', { name: '7 hari' }))
    const rentang = rentangCepat('7_hari')
    await waitFor(() => expect(ambilRingkasan).toHaveBeenLastCalledWith(rentang.dari, rentang.sampai))
  })

  it('menolak rentang manual yang tidak valid tanpa memuat ulang', async () => {
    render(<LaporanPage />)
    await screen.findByTestId('kartu-pendapatan')

    fireEvent.change(screen.getByLabelText('Dari tanggal'), { target: { value: '2026-11-20' } })
    fireEvent.change(screen.getByLabelText('Sampai tanggal'), { target: { value: '2026-11-10' } })
    fireEvent.click(screen.getByText('Terapkan'))

    expect(screen.getByText('Tanggal awal tidak boleh setelah tanggal akhir.')).toBeTruthy()
    expect(ambilRingkasan).toHaveBeenCalledTimes(1)
  })

  it('menampilkan pesan kosong jika tidak ada penjualan', async () => {
    vi.mocked(ambilRingkasan).mockResolvedValue({ total_sales: 0, transaction_count: 0, units_sold: 0 })
    vi.mocked(ambilPenjualanHarian).mockResolvedValue([])
    vi.mocked(ambilProdukTerlaris).mockResolvedValue([])
    vi.mocked(ambilTransaksiPeriode).mockResolvedValue([])
    vi.mock('../components/GrafikPenjualan', async () => {
  const React = await import('react')
  return {
    default: ({ data }) => React.createElement('div', { 'data-testid': 'grafik', 'data-baris': data.length }),
  }
})
    render(<LaporanPage />)
    expect(await screen.findByText('Belum ada penjualan.')).toBeTruthy()
    expect(screen.getByText('Belum ada transaksi pada periode ini.')).toBeTruthy()
  })

    it('menampilkan grafik penjualan per hari', async () => {
    render(<LaporanPage />)
    expect((await screen.findByTestId('grafik')).getAttribute('data-baris')).toBe('1')
  })
})