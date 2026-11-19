import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import KartuProdukKatalog from './KartuProdukKatalog'

const produk = {
  id: '1',
  nama: 'Samba OG',
  merek: 'Adidas',
  kategori: 'Sneakers',
  harga: 1500000,
  gambar: null,
  varian: [
    { id: 'a', ukuran: '42', warna: 'Hitam', tersedia: true },
    { id: 'b', ukuran: '40', warna: 'Putih', tersedia: true },
    { id: 'c', ukuran: '44', warna: 'Hitam', tersedia: false },
  ],
}

describe('KartuProdukKatalog', () => {
  it('menampilkan nama, merek, kategori, dan harga', () => {
    render(<KartuProdukKatalog produk={produk} onBuka={vi.fn()} />)
    expect(screen.getByText('Samba OG')).toBeTruthy()
    expect(screen.getByText('Adidas · Sneakers')).toBeTruthy()
    expect(screen.getByText(/1\.500\.000/)).toBeTruthy()
  })

  it('menampilkan hanya ukuran yang tersedia', () => {
    render(<KartuProdukKatalog produk={produk} onBuka={vi.fn()} />)
    expect(screen.getByText('40')).toBeTruthy()
    expect(screen.getByText('42')).toBeTruthy()
    expect(screen.queryByText('44')).toBeNull()
  })

  it('menampilkan Stok habis jika tidak ada ukuran tersedia', () => {
    const habis = { ...produk, varian: [{ id: 'c', ukuran: '44', warna: 'Hitam', tersedia: false }] }
    render(<KartuProdukKatalog produk={habis} onBuka={vi.fn()} />)
    expect(screen.getByText('Stok habis')).toBeTruthy()
    expect(screen.queryByText('44')).toBeNull()
  })

  it('menampilkan pengganti jika tidak ada foto dan gambar jika ada', () => {
    const { rerender } = render(<KartuProdukKatalog produk={produk} onBuka={vi.fn()} />)
    expect(screen.getByText('Tanpa foto')).toBeTruthy()

    rerender(<KartuProdukKatalog produk={{ ...produk, gambar: 'https://contoh.test/foto.jpg' }} onBuka={vi.fn()} />)
    expect(screen.getByAltText('Samba OG')).toBeTruthy()
  })

  it('memanggil onBuka dengan produknya saat tombol detail diklik', () => {
    const onBuka = vi.fn()
    render(<KartuProdukKatalog produk={produk} onBuka={onBuka} />)
    fireEvent.click(screen.getByRole('button', { name: 'Lihat detail Samba OG' }))
    expect(onBuka).toHaveBeenCalledWith(produk)
  })
})