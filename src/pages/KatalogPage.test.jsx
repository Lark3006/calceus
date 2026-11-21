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
    dibuat: '2026-11-10T00:00:00Z',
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
    dibuat: '2026-11-18T00:00:00Z',
    varian: [{ id: 'b', ukuran: '41', warna: 'Cokelat', tersedia: false }],
  },
]

function tampilkan(alamat = '/katalog') {
  return render(
    <MemoryRouter initialEntries={[alamat]}>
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

  it('menampilkan produk dan jumlahnya', async () => {
    tampilkan()
    expect(await screen.findAllByTestId('kartu-produk')).toHaveLength(2)
    expect(screen.getByText('2 produk')).toBeTruthy()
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

  it('menyaring berdasarkan ukuran yang tersedia', async () => {
    tampilkan()
    await screen.findAllByTestId('kartu-produk')
    // Ukuran 41 tidak tersedia, jadi hanya 42 yang menjadi pilihan
    expect(screen.queryByRole('option', { name: '41' })).toBeNull()
    fireEvent.change(screen.getByLabelText('Ukuran'), { target: { value: '42' } })
    const kartu = screen.getAllByTestId('kartu-produk')
    expect(kartu).toHaveLength(1)
    expect(kartu[0].textContent).toContain('Samba OG')
  })

  it('menyaring berdasarkan rentang harga', async () => {
    tampilkan()
    await screen.findAllByTestId('kartu-produk')
    fireEvent.change(screen.getByLabelText('Harga'), { target: { value: 'menengah' } })
    const kartu = screen.getAllByTestId('kartu-produk')
    expect(kartu).toHaveLength(1)
    expect(kartu[0].textContent).toContain('Oxford Kulit')
  })

  it('mengurutkan dari terbaru lalu dari harga tertinggi', async () => {
    tampilkan()
    const awal = await screen.findAllByTestId('kartu-produk')
    expect(awal[0].textContent).toContain('Oxford Kulit')

    fireEvent.change(screen.getByLabelText('Urutkan'), { target: { value: 'termahal' } })
    expect(screen.getAllByTestId('kartu-produk')[0].textContent).toContain('Samba OG')
  })

  it('menampilkan pesan jika tidak ada yang cocok dan memulihkan lewat Reset filter', async () => {
    tampilkan()
    await screen.findAllByTestId('kartu-produk')
    fireEvent.change(screen.getByLabelText('Cari produk'), { target: { value: 'zzz' } })
    expect(screen.getByText('Produk tidak ditemukan')).toBeTruthy()

    fireEvent.click(screen.getByText('Reset filter'))
    expect(screen.getAllByTestId('kartu-produk')).toHaveLength(2)
  })

  it('menampilkan pesan jika katalog masih kosong', async () => {
    vi.mocked(ambilKatalog).mockResolvedValue([])
    tampilkan()
    expect(await screen.findByText('Belum ada produk.')).toBeTruthy()
  })

  it('menyaring kategori yang datang dari alamat', async () => {
    tampilkan('/katalog?kategori=Formal')
    const kartu = await screen.findAllByTestId('kartu-produk')
    expect(kartu).toHaveLength(1)
    expect(kartu[0].textContent).toContain('Oxford Kulit')
  })
})