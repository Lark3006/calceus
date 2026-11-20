import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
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

function tampilkan(data = produk) {
  return render(
    <MemoryRouter>
      <KartuProdukKatalog produk={data} />
    </MemoryRouter>,
  )
}

describe('KartuProdukKatalog', () => {
  it('menampilkan nama, merek, kategori, dan harga', () => {
    tampilkan()
    expect(screen.getByText('Samba OG')).toBeTruthy()
    expect(screen.getByText('Adidas · Sneakers')).toBeTruthy()
    expect(screen.getByText(/1\.500\.000/)).toBeTruthy()
  })

  it('menampilkan hanya ukuran yang tersedia', () => {
    tampilkan()
    expect(screen.getByText('40')).toBeTruthy()
    expect(screen.getByText('42')).toBeTruthy()
    expect(screen.queryByText('44')).toBeNull()
  })

  it('menampilkan Stok habis jika tidak ada ukuran tersedia', () => {
    tampilkan({ ...produk, varian: [{ id: 'c', ukuran: '44', warna: 'Hitam', tersedia: false }] })
    expect(screen.getByText('Stok habis')).toBeTruthy()
    expect(screen.queryByText('44')).toBeNull()
  })

  it('menampilkan pengganti jika tidak ada foto dan gambar jika ada', () => {
    const { unmount } = tampilkan()
    expect(screen.getByText('Tanpa foto')).toBeTruthy()
    unmount()

    tampilkan({ ...produk, gambar: 'https://contoh.test/foto.jpg' })
    expect(screen.getByAltText('Samba OG')).toBeTruthy()
  })

  it('menautkan seluruh kartu ke halaman detail produk', () => {
    tampilkan()
    expect(screen.getByRole('link', { name: /Samba OG/ }).getAttribute('href')).toBe('/katalog/1')
  })
})