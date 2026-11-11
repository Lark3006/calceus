import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import ProdukPage from './ProdukPage'
import { ambilDaftarProduk } from '../lib/produkApi'

vi.mock('../lib/produkApi', () => ({ ambilDaftarProduk: vi.fn() }))

const produk = (nama, merek, varian = []) => ({
  id: nama,
  product_name: nama,
  sale_price: 1799000,
  image_url: null,
  is_active: true,
  categories: { category_name: 'Sneakers' },
  brands: { brand_name: merek },
  product_variants: varian,
})

describe('ProdukPage', () => {
  beforeEach(() => {
    vi.mocked(ambilDaftarProduk).mockReset()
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
})