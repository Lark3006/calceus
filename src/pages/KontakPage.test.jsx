import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render as renderAsli, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import KontakPage from './KontakPage'

const { TOKO, reset } = vi.hoisted(() => {
  const dasar = () => ({
    alamat: 'Jl. Uji No. 1',
    telepon: '0812 0000 111',
    email: 'toko@contoh.test',
    jamBuka: 'Setiap hari 10.00–21.00',
    mediaSosial: [{ nama: 'Instagram', url: 'https://instagram.com/contohuji' }],
  })
  const TOKO = dasar()
  return { TOKO, reset: () => Object.assign(TOKO, dasar()) }
})

vi.mock('../config/toko', () => ({ TOKO }))
vi.mock('../lib/pengaturanApi', () => ({ ambilInfoToko: vi.fn(() => Promise.resolve(null)) }))

const render = (ui) => renderAsli(<MemoryRouter>{ui}</MemoryRouter>)

describe('KontakPage', () => {
  beforeEach(() => {
    reset()
  })

  it('menampilkan alamat dengan tautan peta dan jam buka', () => {
    render(<KontakPage />)
    expect(screen.getByText('Jl. Uji No. 1')).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Buka di Google Maps' })).toBeTruthy()
    expect(screen.getByText('Setiap hari 10.00–21.00')).toBeTruthy()
  })

  it('menautkan telepon dan email', () => {
    render(<KontakPage />)
    expect(screen.getByRole('link', { name: '0812 0000 111' }).getAttribute('href')).toBe('tel:08120000111')
    expect(screen.getByRole('link', { name: 'toko@contoh.test' }).getAttribute('href')).toBe('mailto:toko@contoh.test')
  })

  it('membuka media sosial di tab baru dengan rel aman', () => {
    render(<KontakPage />)
    const taut = screen.getByRole('link', { name: 'Instagram' })
    expect(taut.getAttribute('target')).toBe('_blank')
    expect(taut.getAttribute('rel')).toBe('noopener noreferrer')
  })

  it('menampilkan pesan jika semua data kontak kosong', () => {
    Object.assign(TOKO, { alamat: '', telepon: '', email: '', jamBuka: '', mediaSosial: [] })
    render(<KontakPage />)
    expect(screen.getByText('Informasi kontak belum tersedia.')).toBeTruthy()
  })
})