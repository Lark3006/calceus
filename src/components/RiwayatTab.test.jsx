import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import RiwayatTab from './RiwayatTab'
import {
  ambilTransaksi,
  ambilItemTransaksi,
  editPenjualan,
  batalkanPenjualan,
} from '../lib/penjualanApi'

vi.mock('../lib/penjualanApi', () => ({
  ambilTransaksi: vi.fn(),
  ambilItemTransaksi: vi.fn(),
  editPenjualan: vi.fn(),
  batalkanPenjualan: vi.fn(),
}))

vi.mock('./DialogEditTransaksi', async () => {
  const React = await import('react')
  return {
    default: ({ onSimpan }) =>
      React.createElement(
        'button',
        {
          type: 'button',
          onClick: () => onSimpan({ catatan: null, items: [{ variant_id: 'v1', quantity: 1 }] }),
        },
        'Simpan stub',
      ),
  }
})

vi.mock('./DialogBatalTransaksi', async () => {
  const React = await import('react')
  return {
    default: ({ onBatalkan }) =>
      React.createElement(
        'button',
        { type: 'button', onClick: () => onBatalkan('salah input') },
        'Batalkan stub',
      ),
  }
})

const transaksi = {
  id: 't1',
  transaction_number: 'TRX-20261117-000001',
  transaction_date: '2026-11-17T02:00:00Z',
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
    expect(await screen.findByText('TRX-20261117-000001')).toBeTruthy()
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
        variant_id: 'v1',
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

  it('menampilkan tombol Ubah hanya untuk transaksi yang selesai', async () => {
    vi.mocked(ambilTransaksi).mockResolvedValue([
      transaksi,
      { ...transaksi, id: 't2', transaction_number: 'TRX-2', status: 'cancelled' },
    ])
    render(<RiwayatTab />)
    await screen.findByText('TRX-2')
    expect(screen.getAllByText('Detail')).toHaveLength(2)
    expect(screen.getAllByText('Ubah')).toHaveLength(1)
  })

  it('tidak menampilkan tombol Batalkan jika bukan Owner', async () => {
    vi.mocked(ambilTransaksi).mockResolvedValue([transaksi])
    render(<RiwayatTab />)
    await screen.findByText('TRX-20261117-000001')
    expect(screen.queryByText('Batalkan')).toBeNull()
  })

  it('menampilkan tombol Batalkan untuk Owner', async () => {
    vi.mocked(ambilTransaksi).mockResolvedValue([transaksi])
    render(<RiwayatTab bolehBatal />)
    expect(await screen.findByText('Batalkan')).toBeTruthy()
  })

  it('mengubah transaksi lalu memuat ulang daftar', async () => {
    vi.mocked(ambilTransaksi).mockResolvedValue([transaksi])
    vi.mocked(editPenjualan).mockResolvedValue(100000)
    render(<RiwayatTab />)

    fireEvent.click(await screen.findByText('Ubah'))
    fireEvent.click(screen.getByText('Simpan stub'))

    await waitFor(() =>
      expect(editPenjualan).toHaveBeenCalledWith({
        idTransaksi: 't1',
        catatan: null,
        items: [{ variant_id: 'v1', quantity: 1 }],
      }),
    )
    await waitFor(() => expect(ambilTransaksi).toHaveBeenCalledTimes(2))
    expect(await screen.findByText('Transaksi diperbarui.')).toBeTruthy()
  })

  it('membatalkan transaksi lalu memuat ulang daftar', async () => {
    vi.mocked(ambilTransaksi).mockResolvedValue([transaksi])
    vi.mocked(batalkanPenjualan).mockResolvedValue(undefined)
    render(<RiwayatTab bolehBatal />)

    fireEvent.click(await screen.findByText('Batalkan'))
    fireEvent.click(screen.getByText('Batalkan stub'))

    await waitFor(() =>
      expect(batalkanPenjualan).toHaveBeenCalledWith({ idTransaksi: 't1', alasan: 'salah input' }),
    )
    await waitFor(() => expect(ambilTransaksi).toHaveBeenCalledTimes(2))
    expect(await screen.findByText('Transaksi dibatalkan.')).toBeTruthy()
  })

  it('menyembunyikan tombol Ubah jika transaksi tidak boleh diedit', async () => {
    vi.mocked(ambilTransaksi).mockResolvedValue([transaksi])
    render(<RiwayatTab bolehUbah={() => false} />)
    await screen.findByText('TRX-20261117-000001')
    expect(screen.queryByText('Ubah')).toBeNull()
  })
})
