import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import BerandaPage from './BerandaPage'
import { ambilUnggulan } from '../lib/katalogApi'

const { TOKO, reset } = vi.hoisted(() => {
  const dasar = () => ({
    hero: { eyebrow: 'Eyebrow uji', judul: 'Judul Uji', tombol: 'Tombol Uji', video: '/media/hero.mp4', poster: '/media/p.jpg' },
    kategori: [{ nama: 'Kategori Uji', kategori: 'Sneakers & Casual', foto: '/media/k1.jpg' }],
    brandStory: { judul: 'Cerita Uji', paragraf: ['Paragraf satu uji.'], foto: '/media/bs.jpg' },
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

  it('menampilkan hero dengan tombol ke katalog', () => {
    tampilkan()
    expect(screen.getByRole('heading', { level: 1, name: 'Judul Uji' })).toBeTruthy()
    expect(screen.getByRole('link', { name: /Tombol Uji/ }).getAttribute('href')).toBe('/katalog')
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
    expect(screen.getByRole('heading', { name: 'Cerita Uji' })).toBeTruthy()
    expect(screen.getByText('Paragraf satu uji.')).toBeTruthy()
    expect(screen.getByRole('link', { name: /Pelajari lebih lanjut/ }).getAttribute('href')).toBe('/tentang-kami')
  })
})