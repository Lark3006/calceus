import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render as renderAsli, screen } from '@testing-library/react'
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
vi.mock('../lib/pengaturanApi', () => ({ ambilInfoToko: vi.fn(() => Promise.resolve(null)) }))

const render = (ui) => renderAsli(<MemoryRouter>{ui}</MemoryRouter>)

describe('TentangKamiPage', () => {
  beforeEach(() => {
    reset()
  })

  it('menampilkan judul dan semua paragraf cerita', () => {
    render(<TentangKamiPage />)
    expect(screen.getByRole('heading', { level: 1, name: 'Tentang Kami' })).toBeTruthy()
    expect(screen.getByText('Paragraf satu uji.')).toBeTruthy()
    expect(screen.getByText('Paragraf dua uji.')).toBeTruthy()
  })

  it('menampilkan alamat dengan tautan peta jika alamat terisi', () => {
    render(<TentangKamiPage />)
    expect(screen.getByText('Jl. Uji No. 1')).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Buka di Google Maps' }).getAttribute('href')).toContain('Jl.%20Uji%20No.%201')
  })

  it('menyembunyikan bagian kunjungan jika alamat kosong', () => {
    TOKO.alamat = ''
    render(<TentangKamiPage />)
    expect(screen.queryByText('Kunjungi Kami')).toBeNull()
  })
})