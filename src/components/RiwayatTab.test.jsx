import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import RiwayatTab from './RiwayatTab'
import { ambilTransaksi, ambilItemTransaksi } from '../lib/penjualanApi'

vi.mock('../lib/penjualanApi', () => ({
  ambilTransaksi: vi.fn(),
  ambilItemTransaksi: vi.fn(),
}))

const transaksi = {
  id: 't1',
  transaction_number: 'TRX-20261116-000001',
  transaction_date: '2026-11-16T02:00:00Z',
  payment_method: 'cash',
  total_amount: 300000,
  status: 'completed',
  notes: null,
}

describe('RiwayatTab', () => {
  beforeEach(() => {
    vi.resetAllMocks()
  })

  it('menampilkan keadaan memuat', () => {
    vi.mocked(ambilTransaksi).mockReturnValue(new Promise(() => {}))
    render(<RiwayatTab />)
    expect(screen.getByText(/memuat transaksi/i)).toBeTruthy()
  })

  it('menampilkan pesan jika belum ada transaksi', async () => {
    vi.mocked(ambilTransaksi).mockResolvedValue([])
    render(<RiwayatTab />)
    expect(await screen.findByText(/belum ada transaksi/i)).toBeTruthy()
  })

  it('menampilkan riwayat dengan metode, total, dan status', async () => {
    vi.mocked(ambilTransaksi).mockResolvedValue([transaksi])
    render(<RiwayatTab />)
    expect(await screen.findByText('TRX-20261116-000001')).toBeTruthy()
    expect(screen.getByText('Tunai')).toBeTruthy()
    expect(screen.getByText(/300\.000/)).toBeTruthy()
    expect(screen.getByText('Selesai')).toBeTruthy()
  })

  it('menampilkan galat dan memuat ulang saat Coba lagi diklik', async () => {
    vi.mocked(ambilTransaksi).mockRejectedValueOnce(new Error('gagal'))
    vi.mocked(ambilTransaksi).mockResolvedValueOnce([])
    render(<RiwayatTab />)
    expect(await screen.findByText(/gagal memuat data transaksi/i)).toBeTruthy()

    fireEvent.click(screen.getByText('Coba lagi'))
    await waitFor(() => expect(ambilTransaksi).toHaveBeenCalledTimes(2))
    expect(await screen.findByText(/belum ada transaksi/i)).toBeTruthy()
  })

  it('menampilkan detail item saat Detail diklik', async () => {
    vi.mocked(ambilTransaksi).mockResolvedValue([transaksi])
    vi.mocked(ambilItemTransaksi).mockResolvedValue([
      {
        id: 'i1',
        quantity: 2,
        unit_price: 100000,
        subtotal: 200000,
        product_variants: { size: '42', color: 'Hitam', products: { product_name: 'Samba' } },
      },
    ])
    render(<RiwayatTab />)

    fireEvent.click(await screen.findByText('Detail'))
    expect(await screen.findByText('Samba — 42 / Hitam')).toBeTruthy()
    expect(ambilItemTransaksi).toHaveBeenCalledWith('t1')
  })
})