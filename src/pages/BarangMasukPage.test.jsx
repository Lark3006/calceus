import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import BarangMasukPage from './BarangMasukPage'
import {
  ambilPenerimaan,
  ambilPemasok,
  ambilVarianUntukPenerimaan,
  catatBarangMasuk,
} from '../lib/barangMasukApi'

vi.mock('../lib/barangMasukApi', () => ({
  ambilPenerimaan: vi.fn(),
  ambilPemasok: vi.fn(),
  buatPemasok: vi.fn(),
  ambilVarianUntukPenerimaan: vi.fn(),
  catatBarangMasuk: vi.fn(),
}))

const varian = [{ id: 'v1', size: '42', color: 'Hitam', products: { product_name: 'Samba' } }]

describe('BarangMasukPage', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    vi.mocked(ambilPemasok).mockResolvedValue([])
    vi.mocked(ambilVarianUntukPenerimaan).mockResolvedValue(varian)
  })

  it('menampilkan keadaan memuat', () => {
    vi.mocked(ambilPenerimaan).mockReturnValue(new Promise(() => {}))
    render(<BarangMasukPage />)
    expect(screen.getByText(/memuat penerimaan/i)).toBeTruthy()
  })

  it('menampilkan pesan jika belum ada penerimaan', async () => {
    vi.mocked(ambilPenerimaan).mockResolvedValue([])
    render(<BarangMasukPage />)
    expect(await screen.findByText(/belum ada penerimaan barang/i)).toBeTruthy()
  })

  it('menampilkan riwayat penerimaan dengan pemasok dan total', async () => {
    vi.mocked(ambilPenerimaan).mockResolvedValue([
      {
        id: 'r1',
        receipt_number: 'GR-20261113-000001',
        receipt_date: '2026-11-13T02:00:00Z',
        notes: null,
        suppliers: { supplier_name: 'CV Maju' },
        goods_receipt_items: [{ quantity: 5 }, { quantity: 3 }],
      },
    ])
    render(<BarangMasukPage />)
    expect(await screen.findByText('GR-20261113-000001')).toBeTruthy()
    expect(screen.getByText('CV Maju')).toBeTruthy()
    expect(screen.getByText('8 pasang')).toBeTruthy()
  })

  it('menampilkan galat dan memuat ulang saat Coba lagi diklik', async () => {
    vi.mocked(ambilPenerimaan).mockRejectedValueOnce(new Error('gagal'))
    vi.mocked(ambilPenerimaan).mockResolvedValueOnce([])
    render(<BarangMasukPage />)
    expect(await screen.findByText(/gagal memuat data penerimaan/i)).toBeTruthy()

    fireEvent.click(screen.getByText('Coba lagi'))
    await waitFor(() => expect(ambilPenerimaan).toHaveBeenCalledTimes(2))
    expect(await screen.findByText(/belum ada penerimaan barang/i)).toBeTruthy()
  })

  it('mencatat barang masuk lalu memuat ulang daftar', async () => {
    vi.mocked(ambilPenerimaan).mockResolvedValue([])
    vi.mocked(catatBarangMasuk).mockResolvedValue('id-baru')
    render(<BarangMasukPage />)
    await screen.findByText(/belum ada penerimaan barang/i)

    fireEvent.click(screen.getByRole('button', { name: 'Catat Barang Masuk' }))
    fireEvent.change(await screen.findByLabelText('Varian baris 1'), { target: { value: 'v1' } })
    fireEvent.change(screen.getByLabelText('Jumlah baris 1'), { target: { value: '5' } })
    fireEvent.click(screen.getByText('Simpan'))

    await waitFor(() =>
      expect(catatBarangMasuk).toHaveBeenCalledWith(
        expect.objectContaining({
          supplierId: null,
          catatan: null,
          items: [{ variant_id: 'v1', quantity: 5 }],
        }),
      ),
    )
    await waitFor(() => expect(ambilPenerimaan).toHaveBeenCalledTimes(2))
    expect(await screen.findByText('Barang masuk dicatat.')).toBeTruthy()
  })

  it('menampilkan pesan jika data formulir gagal dimuat', async () => {
    vi.mocked(ambilPenerimaan).mockResolvedValue([])
    vi.mocked(ambilVarianUntukPenerimaan).mockRejectedValue(new Error('gagal'))
    render(<BarangMasukPage />)
    await screen.findByText(/belum ada penerimaan barang/i)

    fireEvent.click(screen.getByRole('button', { name: 'Catat Barang Masuk' }))
    expect(await screen.findByText(/gagal memuat data formulir/i)).toBeTruthy()
  })
})