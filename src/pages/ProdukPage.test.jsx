import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import ProdukPage from './ProdukPage'
import { useAuth } from '../hooks/useAuth'
import {
  ambilDaftarProduk,
  ambilKategori,
  ambilMerek,
  buatProduk,
  ubahProduk,
  ubahStatusProduk,
  ambilVarian,
} from '../lib/produkApi'

vi.mock('../hooks/useAuth', () => ({ useAuth: vi.fn() }))

vi.mock('../lib/produkApi', () => ({
  ambilDaftarProduk: vi.fn(),
  ambilKategori: vi.fn(),
  ambilMerek: vi.fn(),
  buatKategori: vi.fn(),
  buatMerek: vi.fn(),
  buatProduk: vi.fn(),
  ubahProduk: vi.fn(),
  ubahStatusProduk: vi.fn(),
  ambilVarian: vi.fn(),
}))

const produk = (nama, merek, varian = [], aktif = true) => ({
  id: nama,
  product_name: nama,
  description: null,
  sale_price: 1799000,
  image_url: null,
  is_active: aktif,
  category_id: 'k1',
  brand_id: 'm1',
  categories: { category_name: 'Sneakers' },
  brands: { brand_name: merek },
  product_variants: varian,
})

describe('ProdukPage', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    vi.mocked(useAuth).mockReturnValue({ profile: { id: 'o1', role: 'owner', is_active: true } })
    vi.mocked(ambilKategori).mockResolvedValue([{ id: 'k1', category_name: 'Sneakers' }])
    vi.mocked(ambilMerek).mockResolvedValue([{ id: 'm1', brand_name: 'Nike' }])
  })

  it('menampilkan keadaan memuat', () => {
    vi.mocked(ambilDaftarProduk).mockReturnValue(new Promise(() => {}))
    render(<ProdukPage />)
    expect(screen.getByText(/memuat produk/i)).toBeTruthy()
  })

  it('menampilkan pesan jika belum ada produk', async () => {
    vi.mocked(ambilDaftarProduk).mockResolvedValue([])
    render(<ProdukPage />)
    expect(await screen.findByText(/belum ada produk/i)).toBeTruthy()
  })

  it('menampilkan daftar produk dengan harga, stok, dan penanda menipis', async () => {
    vi.mocked(ambilDaftarProduk).mockResolvedValue([
      produk('Nike Air Force 1', 'Nike', [{ id: 'v1', stock_quantity: 2, minimum_stock: 5 }]),
    ])
    render(<ProdukPage />)
    expect(await screen.findByText('Nike Air Force 1')).toBeTruthy()
    expect(screen.getByText(/1\.799\.000/)).toBeTruthy()
    expect(screen.getByText(/2 pasang/)).toBeTruthy()
    expect(screen.getByText('Menipis')).toBeTruthy()
  })

  it('menampilkan galat dan memuat ulang saat Coba lagi diklik', async () => {
    vi.mocked(ambilDaftarProduk).mockRejectedValueOnce(new Error('gagal'))
    vi.mocked(ambilDaftarProduk).mockResolvedValueOnce([])
    render(<ProdukPage />)
    expect(await screen.findByText(/gagal memuat data produk/i)).toBeTruthy()

    fireEvent.click(screen.getByText('Coba lagi'))
    await waitFor(() => expect(ambilDaftarProduk).toHaveBeenCalledTimes(2))
    expect(await screen.findByText(/belum ada produk/i)).toBeTruthy()
  })

  it('menyaring produk berdasarkan nama atau merek', async () => {
    vi.mocked(ambilDaftarProduk).mockResolvedValue([
      produk('Nike Air Force 1', 'Nike'),
      produk('Samba', 'Adidas'),
    ])
    render(<ProdukPage />)
    await screen.findByText('Nike Air Force 1')

    fireEvent.change(screen.getByLabelText('Cari produk'), { target: { value: 'adidas' } })
    expect(screen.queryByText('Nike Air Force 1')).toBeNull()
    expect(screen.getByText('Samba')).toBeTruthy()
  })

  it('menyimpan produk baru lalu memuat ulang daftar', async () => {
    vi.mocked(ambilDaftarProduk).mockResolvedValue([])
    vi.mocked(buatProduk).mockResolvedValue({ id: 'baru' })
    render(<ProdukPage />)
    await screen.findByText(/belum ada produk/i)

    fireEvent.click(screen.getByRole('button', { name: 'Tambah Produk' }))
    fireEvent.change(await screen.findByLabelText('Nama produk'), { target: { value: 'Air Force 1' } })
    fireEvent.change(screen.getByLabelText('Kategori'), { target: { value: 'k1' } })
    fireEvent.change(screen.getByLabelText('Merek'), { target: { value: 'm1' } })
    fireEvent.change(screen.getByLabelText('Harga (Rp)'), { target: { value: '1799000' } })
    fireEvent.click(screen.getByText('Simpan'))

    await waitFor(() =>
      expect(buatProduk).toHaveBeenCalledWith({
        product_name: 'Air Force 1',
        category_id: 'k1',
        brand_id: 'm1',
        sale_price: 1799000,
        description: null,
      }),
    )
    await waitFor(() => expect(ambilDaftarProduk).toHaveBeenCalledTimes(2))
    expect(await screen.findByText('Produk disimpan.')).toBeTruthy()
  })

  it('mengubah produk yang dipilih', async () => {
    vi.mocked(ambilDaftarProduk).mockResolvedValue([produk('Nike Air Force 1', 'Nike')])
    vi.mocked(ubahProduk).mockResolvedValue({ id: 'Nike Air Force 1' })
    render(<ProdukPage />)

    fireEvent.click(await screen.findByText('Ubah'))
    expect((await screen.findByLabelText('Nama produk')).value).toBe('Nike Air Force 1')
    fireEvent.change(screen.getByLabelText('Harga (Rp)'), { target: { value: '1900000' } })
    fireEvent.click(screen.getByText('Simpan'))

    await waitFor(() =>
      expect(ubahProduk).toHaveBeenCalledWith(
        'Nike Air Force 1',
        expect.objectContaining({ sale_price: 1900000 }),
      ),
    )
  })

  it('menonaktifkan produk hanya setelah konfirmasi', async () => {
    vi.mocked(ambilDaftarProduk).mockResolvedValue([produk('Samba', 'Adidas')])
    vi.mocked(ubahStatusProduk).mockResolvedValue({ id: 'Samba' })
    render(<ProdukPage />)

    fireEvent.click(await screen.findByText('Nonaktifkan'))
    expect(ubahStatusProduk).not.toHaveBeenCalled()
    fireEvent.click(screen.getByText('Ya, nonaktifkan'))
    await waitFor(() => expect(ubahStatusProduk).toHaveBeenCalledWith('Samba', false))
  })

  it('membatalkan konfirmasi tanpa mengubah status', async () => {
    vi.mocked(ambilDaftarProduk).mockResolvedValue([produk('Samba', 'Adidas')])
    render(<ProdukPage />)

    fireEvent.click(await screen.findByText('Nonaktifkan'))
    fireEvent.click(screen.getByText('Batal'))
    expect(ubahStatusProduk).not.toHaveBeenCalled()
    expect(screen.getByText('Nonaktifkan')).toBeTruthy()
  })

  it('mengaktifkan kembali produk nonaktif', async () => {
    vi.mocked(ambilDaftarProduk).mockResolvedValue([produk('Samba', 'Adidas', [], false)])
    vi.mocked(ubahStatusProduk).mockResolvedValue({ id: 'Samba' })
    render(<ProdukPage />)

    fireEvent.click(await screen.findByText('Aktifkan'))
    await waitFor(() => expect(ubahStatusProduk).toHaveBeenCalledWith('Samba', true))
  })

  it('menampilkan pesan jika kategori dan merek gagal dimuat', async () => {
    vi.mocked(ambilDaftarProduk).mockResolvedValue([])
    vi.mocked(ambilKategori).mockRejectedValue(new Error('gagal'))
    render(<ProdukPage />)
    await screen.findByText(/belum ada produk/i)

    fireEvent.click(screen.getByRole('button', { name: 'Tambah Produk' }))
    expect(await screen.findByText(/gagal memuat kategori dan merek/i)).toBeTruthy()
  })

    it('membuka dialog varian untuk produk yang dipilih', async () => {
    vi.mocked(ambilDaftarProduk).mockResolvedValue([produk('Samba', 'Adidas')])
    vi.mocked(ambilVarian).mockResolvedValue([])
    render(<ProdukPage />)

    fireEvent.click(await screen.findByText('Varian'))
    expect(await screen.findByText('Varian: Samba')).toBeTruthy()
  })

  it('menampilkan penanda produk unggulan dan jumlahnya untuk Owner', async () => {
    vi.mocked(ambilDaftarProduk).mockResolvedValue([
      { ...produk('Samba', 'Adidas'), featured_at: '2026-11-20T00:00:00Z' },
      produk('Gazelle', 'Adidas'),
    ])
    render(<ProdukPage />)
    expect(await screen.findByText('Unggulan')).toBeTruthy()
    expect(screen.getByText('Produk unggulan di Beranda: 1/4')).toBeTruthy()
  })

  it('tidak menampilkan jumlah unggulan untuk pegawai', async () => {
    vi.mocked(useAuth).mockReturnValue({ profile: { id: 'e1', role: 'employee', is_active: true } })
    vi.mocked(ambilDaftarProduk).mockResolvedValue([produk('Samba', 'Adidas')])
    render(<ProdukPage />)
    await screen.findByText('Samba')
    expect(screen.queryByText(/Produk unggulan di Beranda/)).toBeNull()
  })
})
