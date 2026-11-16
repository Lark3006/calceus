import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import PenjualanPage from './PenjualanPage'
import { ambilVarianDijual, ambilTransaksi } from '../lib/penjualanApi'

vi.mock('../lib/penjualanApi', () => ({
  ambilVarianDijual: vi.fn(),
  simpanPenjualan: vi.fn(),
  ambilTransaksi: vi.fn(),
  ambilItemTransaksi: vi.fn(),
}))

describe('PenjualanPage', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    vi.mocked(ambilVarianDijual).mockResolvedValue([])
    vi.mocked(ambilTransaksi).mockResolvedValue([])
  })

  it('menampilkan tab Kasir secara bawaan', () => {
    render(<PenjualanPage />)
    expect(screen.getByRole('tab', { name: 'Kasir' }).getAttribute('aria-selected')).toBe('true')
    expect(screen.getByLabelText('Cari produk')).toBeTruthy()
  })

  it('berpindah ke tab Riwayat', async () => {
    render(<PenjualanPage />)
    fireEvent.click(screen.getByRole('tab', { name: 'Riwayat' }))
    expect(await screen.findByText(/belum ada transaksi/i)).toBeTruthy()
  })
})