import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import DetailProdukPage from './DetailProdukPage'
import { ambilDetailProduk } from '../lib/katalogApi'

vi.mock('../lib/katalogApi', () => ({ ambilDetailProduk: vi.fn() }))

const produk = {
  id: 'p1',
  nama: 'Samba OG',
  merek: 'Adidas',
  kategori: 'Sneakers',
  harga: 1500000,
  gambar: null,
  deskripsi: 'Sepatu klasik untuk harian.',
  dibuat: '2026-11-10T00:00:00Z',
  varian: [
    { id: 'b', ukuran: '43', warna: 'Putih', tersedia: false },
    { id: 'a', ukuran: '42', warna: 'Hitam', tersedia: true },
  ],
}

function tampilkan() {
  return render(
    <MemoryRouter initialEntries={['/katalog/p1']}>
      <Routes>
        <Route path="/katalog/:id" element={<DetailProdukPage />} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('DetailProdukPage', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    vi.mocked(ambilDetailProduk).mockResolvedValue(produk)
  })

  it('menampilkan keadaan memuat', () => {
    vi.mocked(ambilDetailProduk).mockReturnValue(new Promise(() => {}))
    tampilkan()
    expect(screen.getByText(/memuat produk/i)).toBeTruthy()
  })

  it('menampilkan nama, harga, merek, kategori, dan deskripsi', async () => {
    tampilkan()
    expect(await screen.findByRole('heading', { name: 'Samba OG' })).toBeTruthy()
    expect(screen.getByText(/1\.500\.000/)).toBeTruthy()
    expect(screen.getByText('Adidas · Sneakers')).toBeTruthy()
    expect(screen.getByText('Sepatu klasik untuk harian.')).toBeTruthy()
    expect(ambilDetailProduk).toHaveBeenCalledWith('p1')
  })

  it('menampilkan petunjuk sebelum ukuran dipilih', async () => {
    tampilkan()
    expect(await screen.findByText('Pilih ukuran untuk melihat ketersediaan.')).toBeTruthy()
  })

  it('menampilkan tersedia untuk varian yang ada stoknya', async () => {
    tampilkan()
    await screen.findByRole('heading', { name: 'Samba OG' })
    fireEvent.change(screen.getByLabelText('Ukuran dan warna'), { target: { value: 'a' } })
    expect(screen.getByText('Ukuran 42, Hitam: tersedia.')).toBeTruthy()
  })

  it('menampilkan stok habis untuk varian yang kosong', async () => {
    tampilkan()
    await screen.findByRole('heading', { name: 'Samba OG' })
    fireEvent.change(screen.getByLabelText('Ukuran dan warna'), { target: { value: 'b' } })
    expect(screen.getByText('Ukuran 43, Putih: stok habis.')).toBeTruthy()
  })

  it('menampilkan pesan jika produk tidak ditemukan', async () => {
    vi.mocked(ambilDetailProduk).mockResolvedValue(null)
    tampilkan()
    expect(await screen.findByText('Produk tidak ditemukan.')).toBeTruthy()
  })

  it('menampilkan galat dan memuat ulang saat Coba lagi diklik', async () => {
    vi.mocked(ambilDetailProduk).mockRejectedValueOnce(new Error('gagal'))
    tampilkan()
    expect(await screen.findByText(/gagal memuat katalog/i)).toBeTruthy()

    fireEvent.click(screen.getByText('Coba lagi'))
    expect(await screen.findByRole('heading', { name: 'Samba OG' })).toBeTruthy()
  })

  it('menyediakan tautan kembali ke katalog', async () => {
    tampilkan()
    await screen.findByRole('heading', { name: 'Samba OG' })
    expect(screen.getByRole('link', { name: /kembali ke katalog/i }).getAttribute('href')).toBe('/katalog')
  })
})