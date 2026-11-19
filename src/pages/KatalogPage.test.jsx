import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import KatalogPage from './KatalogPage'
import { ambilKatalog } from '../lib/katalogApi'

vi.mock('../lib/katalogApi', () => ({ ambilKatalog: vi.fn() }))

const produk = [
  {
    id: '1',
    nama: 'Samba OG',
    merek: 'Adidas',
    kategori: 'Sneakers',
    harga: 1500000,
    gambar: null,
    deskripsi: null,
    varian: [{ id: 'a', ukuran: '42', warna: 'Hitam', tersedia: true }],
  },
  {
    id: '2',
    nama: 'Oxford Kulit',
    merek: 'Brodo',
    kategori: 'Formal',
    harga: 900000,
    gambar: null,
    deskripsi: null,
    varian: [{ id: 'b', ukuran: '41', warna: 'Cokelat', tersedia: false }],
  },
]

function tampilkan() {
  return render(
    <MemoryRouter>
      <KatalogPage />
    </MemoryRouter>,
  )
}

describe('KatalogPage', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    vi.mocked(ambilKatalog).mockResolvedValue(produk)
  })

  it('menampilkan keadaan memuat', () => {
    vi.mocked(ambilKatalog).mockReturnValue(new Promise(() => {}))
    tampilkan()
    expect(screen.getByText(/memuat katalog/i)).toBeTruthy()
  })

  it('menampilkan produk, jumlahnya, dan tautan masuk staf', async () => {
    tampilkan()
    expect(await screen.findAllByTestId('kartu-produk')).toHaveLength(2)
    expect(screen.getByText('2 produk')).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Masuk staf' }).getAttribute('href')).toBe('/login')
  })

  it('menampilkan galat dan memuat ulang saat Coba lagi diklik', async () => {
    vi.mocked(ambilKatalog).mockRejectedValueOnce(new Error('gagal'))
    tampilkan()
    expect(await screen.findByText(/gagal memuat katalog/i)).toBeTruthy()

    fireEvent.click(screen.getByText('Coba lagi'))
    expect(await screen.findAllByTestId('kartu-produk')).toHaveLength(2)
  })

  it('mencari produk berdasarkan nama', async () => {
    tampilkan()
    await screen.findAllByTestId('kartu-produk')
    fireEvent.change(screen.getByLabelText('Cari produk'), { target: { value: 'oxford' } })
    const kartu = screen.getAllByTestId('kartu-produk')
    expect(kartu).toHaveLength(1)
    expect(kartu[0].textContent).toContain('Oxford Kulit')
  })

  it('menyaring berdasarkan kategori', async () => {
    tampilkan()
    await screen.findAllByTestId('kartu-produk')
    fireEvent.change(screen.getByLabelText('Kategori'), { target: { value: 'Sneakers' } })
    const kartu = screen.getAllByTestId('kartu-produk')
    expect(kartu).toHaveLength(1)
    expect(kartu[0].textContent).toContain('Samba OG')
  })

  it('mengurutkan dari harga tertinggi', async () => {
    tampilkan()
    await screen.findAllByTestId('kartu-produk')
    fireEvent.change(screen.getByLabelText('Urutkan'), { target: { value: 'termahal' } })
    expect(screen.getAllByTestId('kartu-produk')[0].textContent).toContain('Samba OG')
  })

  it('menampilkan pesan jika tidak ada yang cocok dan memulihkan lewat Hapus filter', async () => {
    tampilkan()
    await screen.findAllByTestId('kartu-produk')
    fireEvent.change(screen.getByLabelText('Cari produk'), { target: { value: 'zzz' } })
    expect(screen.getByText('Tidak ada produk yang cocok.')).toBeTruthy()

    fireEvent.click(screen.getByText('Hapus filter'))
    expect(screen.getAllByTestId('kartu-produk')).toHaveLength(2)
  })

  it('membuka detail produk', async () => {
    tampilkan()
    fireEvent.click(await screen.findByRole('button', { name: 'Lihat detail Samba OG' }))
    expect(screen.getByRole('dialog', { name: 'Samba OG' })).toBeTruthy()
  })

  it('menampilkan pesan jika katalog masih kosong', async () => {
    vi.mocked(ambilKatalog).mockResolvedValue([])
    tampilkan()
    expect(await screen.findByText('Belum ada produk.')).toBeTruthy()
  })
})