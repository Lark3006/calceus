import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import TentangKamiPage from './TentangKamiPage'

const { TOKO, reset } = vi.hoisted(() => {
  const dasar = () => ({
    alamat: 'Jl. Uji No. 1',
    brandStory: { judul: 'Cerita Uji', paragraf: ['Paragraf satu uji.', 'Paragraf dua uji.'], gambar: '/media/bs.png', alt: 'Cerita Uji' },
  })
  const TOKO = dasar()
  return { TOKO, reset: () => Object.assign(TOKO, dasar()) }
})


vi.mock('../config/toko', () => ({ TOKO }))

describe('TentangKamiPage', () => {
  beforeEach(() => {
    reset()
  })

  function renderPage() {
    return render(
      <MemoryRouter>
        <TentangKamiPage />
      </MemoryRouter>,
    )
  }

  it('menampilkan judul dan semua paragraf cerita', () => {
    renderPage()
    expect(screen.getByRole('heading', { level: 1, name: 'Tentang Kami' })).toBeTruthy()
    expect(screen.getByText('Paragraf satu uji.')).toBeTruthy()
    expect(screen.getByText('Paragraf dua uji.')).toBeTruthy()
  })

  it('menampilkan alamat dengan tautan peta jika alamat terisi', () => {
    renderPage()
    expect(screen.getByText('Jl. Uji No. 1')).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Buka di Google Maps' }).getAttribute('href')).toContain('Jl.%20Uji%20No.%201')
  })

  it('menyembunyikan bagian kunjungan jika alamat kosong', () => {
    TOKO.alamat = ''
    renderPage()
    expect(screen.queryByText('Kunjungi Kami')).toBeNull()
  })
})

