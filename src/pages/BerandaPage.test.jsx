import { describe, it, expect, vi, beforeEach } from 'vitest'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import BerandaPage from './BerandaPage'
import { ambilUnggulan } from '../lib/katalogApi'

const { TOKO, reset } = vi.hoisted(() => {
  const dasar = () => ({
    hero: {
      gambar: '/media/h.png',
      video: '',
      alt: 'Alt hero uji',
      eyebrow: 'Eyebrow uji',
      judul: 'Judul Uji',
      subjudul: 'Subjudul uji',
      tombol: 'Tombol Uji',
      tombolArea: { kiri: 6.2, atas: 71.2, lebar: 20.9, tinggi: 7.7 },
    },
    kategori: [{ nama: 'Kategori Uji', kategori: 'Sneakers & Casual', foto: '/media/k1.jpg' }],
    brandStory: {
      gambar: '/media/bs.png',
      alt: 'Alt brand uji',
      judul: 'Cerita Uji',
      paragraf: ['Paragraf satu uji.'],
      tombol: 'Pelajari lebih lanjut',
      tautanArea: { kiri: 56, atas: 76.5, lebar: 19, tinggi: 7 },
    },
  })
  const TOKO = dasar()
  return { TOKO, reset: () => Object.assign(TOKO, dasar()) }
})

vi.mock('../config/toko', () => ({ TOKO }))
vi.mock('../lib/katalogApi', () => ({ ambilUnggulan: vi.fn() }))

const unggulan = [
  { id: '1', nama: 'Samba OG', harga: 1500000, gambar: null },
  { id: '2', nama: 'Gazelle', harga: 1200000, gambar: null },
]

function tampilkan() {
  return render(
    <MemoryRouter>
      <BerandaPage />
    </MemoryRouter>,
  )
}

describe('BerandaPage', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    reset()
    vi.mocked(ambilUnggulan).mockResolvedValue(unggulan)
  })

  it('menampilkan judul hero dan tombol ke katalog', () => {
    tampilkan()
    expect(screen.getAllByRole('heading', { level: 1, name: 'Judul Uji' }).length).toBeGreaterThan(0)
    for (const taut of screen.getAllByRole('link', { name: /Tombol Uji/ })) {
      expect(taut.getAttribute('href')).toBe('/katalog')
    }
  })

  it('memasang tautan transparan di posisi tombol pada gambar hero', () => {
    tampilkan()
    const taut = screen.getByRole('link', { name: 'Tombol Uji' })
    expect(taut.style.left).toBe('6.2%')
    expect(taut.style.top).toBe('71.2%')
  })

  it('memberi teks alternatif pada gambar hero', () => {
    tampilkan()
    expect(screen.getByAltText('Alt hero uji')).toBeTruthy()
  })

  it('menampilkan koleksi unggulan dengan tautan ke detail', async () => {
    tampilkan()
    expect(await screen.findByText('Koleksi Unggulan')).toBeTruthy()
    expect(screen.getByRole('link', { name: /Samba OG/ }).getAttribute('href')).toBe('/katalog/1')
    expect(screen.getByRole('link', { name: /Gazelle/ }).getAttribute('href')).toBe('/katalog/2')
  })

  it('menyembunyikan koleksi unggulan jika belum ada yang dipilih', async () => {
    vi.mocked(ambilUnggulan).mockResolvedValue([])
    tampilkan()
    await waitFor(() => expect(ambilUnggulan).toHaveBeenCalled())
    expect(screen.queryByText('Koleksi Unggulan')).toBeNull()
  })

  it('menampilkan kategori dengan tautan katalog yang tersaring', () => {
    tampilkan()
    expect(screen.getByRole('link', { name: /Kategori Uji/ }).getAttribute('href')).toBe(
      '/katalog?kategori=Sneakers%20%26%20Casual',
    )
  })

  it('menampilkan brand story dengan tautan ke Tentang Kami', () => {
    tampilkan()
    expect(screen.getByAltText('Alt brand uji')).toBeTruthy()
    expect(screen.getByText('Paragraf satu uji.')).toBeTruthy()
    for (const taut of screen.getAllByRole('link', { name: /Pelajari lebih lanjut/ })) {
      expect(taut.getAttribute('href')).toBe('/tentang-kami')
    }
    expect(screen.getByRole('link', { name: 'Pelajari lebih lanjut' }).style.left).toBe('56%')
  })

  it('mengganti foto yang gagal dimuat dengan kotak pengganti', () => {
    const { container } = tampilkan()
    fireEvent.error(container.querySelector('img[src="/media/k1.jpg"]'))
    expect(screen.getByText('Tanpa foto')).toBeTruthy()
  })
})