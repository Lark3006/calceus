import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import PenjualanPage from './PenjualanPage'
import { ambilVarianDijual, ambilTransaksi } from '../lib/penjualanApi'
import { useAuth } from '../hooks/useAuth'

vi.mock('../lib/penjualanApi', () => ({
  ambilVarianDijual: vi.fn(),
  simpanPenjualan: vi.fn(),
  ambilTransaksi: vi.fn(),
  ambilItemTransaksi: vi.fn(),
  editPenjualan: vi.fn(),
  batalkanPenjualan: vi.fn(),
}))
vi.mock('../hooks/useAuth', () => ({ useAuth: vi.fn() }))

const transaksi = {
  id: 't1',
  transaction_number: 'TRX-20261117-000001',
  transaction_date: '2026-11-17T02:00:00Z',
  payment_method: 'cash',
  total_amount: 300000,
  status: 'completed',
  notes: null,
}

describe('PenjualanPage', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    vi.mocked(ambilVarianDijual).mockResolvedValue([])
    vi.mocked(ambilTransaksi).mockResolvedValue([transaksi])
    vi.mocked(useAuth).mockReturnValue({ profile: { role: 'owner' } })
  })

  it('menampilkan tab Kasir secara bawaan', () => {
    render(<PenjualanPage />)
    expect(screen.getByRole('tab', { name: 'Kasir' }).getAttribute('aria-selected')).toBe('true')
    expect(screen.getByLabelText('Cari produk')).toBeTruthy()
  })

  it('berpindah ke tab Riwayat', async () => {
    render(<PenjualanPage />)
    fireEvent.click(screen.getByRole('tab', { name: 'Riwayat' }))
    expect(await screen.findByText('TRX-20261117-000001')).toBeTruthy()
  })

  it('Owner melihat tombol Batalkan di Riwayat', async () => {
    render(<PenjualanPage />)
    fireEvent.click(screen.getByRole('tab', { name: 'Riwayat' }))
    expect(await screen.findByText('Batalkan')).toBeTruthy()
  })

  it('pegawai melihat Ubah untuk transaksinya hari ini tetapi tidak melihat Batalkan', async () => {
    vi.mocked(useAuth).mockReturnValue({ profile: { id: 'e1', role: 'employee' } })
    vi.mocked(ambilTransaksi).mockResolvedValue([
      { ...transaksi, created_by: 'e1', transaction_date: new Date().toISOString() },
    ])
    render(<PenjualanPage />)
    fireEvent.click(screen.getByRole('tab', { name: 'Riwayat' }))
    await screen.findByText('TRX-20261117-000001')
    expect(screen.getByText('Ubah')).toBeTruthy()
    expect(screen.queryByText('Batalkan')).toBeNull()
  })

  it('pegawai tidak melihat Ubah untuk transaksi milik orang lain', async () => {
    vi.mocked(useAuth).mockReturnValue({ profile: { id: 'e1', role: 'employee' } })
    vi.mocked(ambilTransaksi).mockResolvedValue([
      { ...transaksi, created_by: 'e2', transaction_date: new Date().toISOString() },
    ])
    render(<PenjualanPage />)
    fireEvent.click(screen.getByRole('tab', { name: 'Riwayat' }))
    await screen.findByText('TRX-20261117-000001')
    expect(screen.queryByText('Ubah')).toBeNull()
  })
})
