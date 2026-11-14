import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import StokPage from './StokPage'
import { ambilStokVarian, sesuaikanStok } from '../lib/stokApi'

vi.mock('../lib/stokApi', () => ({
  ambilStokVarian: vi.fn(),
  sesuaikanStok: vi.fn(),
}))

const varian = (id, ukuran, warna, stok, minimum, produk = 'Samba') => ({
  id,
  size: ukuran,
  color: warna,
  stock_quantity: stok,
  minimum_stock: minimum,
  products: { product_name: produk, is_active: true },
})

describe('StokPage', () => {
  beforeEach(() => {
    vi.resetAllMocks()
  })

  it('menampilkan keadaan memuat', () => {
    vi.mocked(ambilStokVarian).mockReturnValue(new Promise(() => {}))
    render(<StokPage />)
    expect(screen.getByText(/memuat stok/i)).toBeTruthy()
  })

  it('menampilkan pesan jika belum ada varian', async () => {
    vi.mocked(ambilStokVarian).mockResolvedValue([])
    render(<StokPage />)
    expect(await screen.findByText(/belum ada varian produk/i)).toBeTruthy()
  })

  it('menampilkan stok dengan status menipis dan aman', async () => {
    vi.mocked(ambilStokVarian).mockResolvedValue([
      varian('v1', '42', 'Hitam', 1, 2),
      varian('v2', '43', 'Putih', 9, 2),
    ])
    render(<StokPage />)
    expect(await screen.findByText('Hitam')).toBeTruthy()
    expect(screen.getByText('Menipis')).toBeTruthy()
    expect(screen.getByText('Aman')).toBeTruthy()
  })

  it('menampilkan galat dan memuat ulang saat Coba lagi diklik', async () => {
    vi.mocked(ambilStokVarian).mockRejectedValueOnce(new Error('gagal'))
    vi.mocked(ambilStokVarian).mockResolvedValueOnce([])
    render(<StokPage />)
    expect(await screen.findByText(/gagal memuat data stok/i)).toBeTruthy()

    fireEvent.click(screen.getByText('Coba lagi'))
    await waitFor(() => expect(ambilStokVarian).toHaveBeenCalledTimes(2))
    expect(await screen.findByText(/belum ada varian produk/i)).toBeTruthy()
  })

  it('menyaring hanya varian yang menipis', async () => {
    vi.mocked(ambilStokVarian).mockResolvedValue([
      varian('v1', '42', 'Hitam', 1, 2),
      varian('v2', '43', 'Putih', 9, 2),
    ])
    render(<StokPage />)
    await screen.findByText('Putih')

    fireEvent.click(screen.getByLabelText('Hanya yang menipis'))
    expect(screen.queryByText('Putih')).toBeNull()
    expect(screen.getByText('Hitam')).toBeTruthy()
  })

  it('menyaring berdasarkan kata kunci', async () => {
    vi.mocked(ambilStokVarian).mockResolvedValue([
      varian('v1', '42', 'Hitam', 1, 2),
      varian('v2', '43', 'Putih', 9, 2),
    ])
    render(<StokPage />)
    await screen.findByText('Putih')

    fireEvent.change(screen.getByLabelText('Cari varian'), { target: { value: 'putih' } })
    expect(screen.queryByText('Hitam')).toBeNull()
    expect(screen.getByText('Putih')).toBeTruthy()
  })

  it('menyesuaikan stok lalu memuat ulang daftar', async () => {
    vi.mocked(ambilStokVarian).mockResolvedValue([varian('v1', '42', 'Hitam', 5, 2)])
    vi.mocked(sesuaikanStok).mockResolvedValue(10)
    render(<StokPage />)

    fireEvent.click(await screen.findByText('Sesuaikan'))
    fireEvent.change(await screen.findByLabelText('Stok akhir (hasil hitung)'), { target: { value: '10' } })
    fireEvent.change(screen.getByLabelText('Alasan penyesuaian'), { target: { value: 'hitung ulang' } })
    fireEvent.click(screen.getByText('Simpan'))

    await waitFor(() =>
      expect(sesuaikanStok).toHaveBeenCalledWith({ variantId: 'v1', stokBaru: 10, alasan: 'hitung ulang' }),
    )
    await waitFor(() => expect(ambilStokVarian).toHaveBeenCalledTimes(2))
    expect(await screen.findByText('Stok disesuaikan.')).toBeTruthy()
  })
})