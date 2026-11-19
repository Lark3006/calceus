import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import DialogProdukKatalog from './DialogProdukKatalog'

const produk = {
  id: '1',
  nama: 'Samba OG',
  merek: 'Adidas',
  kategori: 'Sneakers',
  harga: 1500000,
  gambar: null,
  deskripsi: null,
  varian: [
    { id: 'b', ukuran: '43', warna: 'Putih', tersedia: false },
    { id: 'a', ukuran: '42', warna: 'Hitam', tersedia: true },
  ],
}

describe('DialogProdukKatalog', () => {
  it('menampilkan nama, harga, dan status tiap ukuran', () => {
    render(<DialogProdukKatalog produk={produk} onTutup={vi.fn()} />)
    expect(screen.getByRole('dialog', { name: 'Samba OG' })).toBeTruthy()
    expect(screen.getByText(/1\.500\.000/)).toBeTruthy()
    expect(screen.getByText('Tersedia')).toBeTruthy()
    expect(screen.getByText('Habis')).toBeTruthy()
  })

  it('menutup dialog saat tombol Tutup diklik', () => {
    const onTutup = vi.fn()
    render(<DialogProdukKatalog produk={produk} onTutup={onTutup} />)
    fireEvent.click(screen.getByText('Tutup'))
    expect(onTutup).toHaveBeenCalled()
  })

  it('menutup dialog saat tombol Escape ditekan', () => {
    const onTutup = vi.fn()
    render(<DialogProdukKatalog produk={produk} onTutup={onTutup} />)
    fireEvent.keyDown(window, { key: 'Escape' })
    expect(onTutup).toHaveBeenCalled()
  })
})