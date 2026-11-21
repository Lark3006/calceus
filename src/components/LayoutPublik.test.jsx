import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import LayoutPublik from './LayoutPublik'
import { useAuth } from '../hooks/useAuth'

const { TOKO, reset } = vi.hoisted(() => {
  const dasar = () => ({
    nama: 'CALCEUS',
    tagline: 'Tagline uji',
    alamat: 'Jl. Uji No. 1',
    telepon: '+62 812 0000 111',
    email: 'toko@contoh.test',
    mediaSosial: [
      { nama: 'Instagram', url: 'https://instagram.com/contohuji' },
      { nama: 'Salah', url: 'javascript:alert(1)' },
    ],
  })
  const TOKO = dasar()
  return { TOKO, reset: () => Object.assign(TOKO, dasar()) }
})

vi.mock('../config/toko', () => ({ TOKO }))
vi.mock('../lib/pengaturanApi', () => ({ ambilInfoToko: vi.fn(() => Promise.resolve(null)) }))
vi.mock('../hooks/useAuth', () => ({ useAuth: vi.fn() }))

function tampilkan() {
  return render(
    <MemoryRouter initialEntries={['/katalog']}>
      <Routes>
        <Route element={<LayoutPublik />}>
          <Route path="/katalog" element={<p>isi halaman</p>} />
        </Route>
      </Routes>
    </MemoryRouter>,
  )
}

describe('LayoutPublik', () => {
  beforeEach(() => {
    reset()
    vi.mocked(useAuth).mockReturnValue({ session: null, profile: null })
  })

  it('menampilkan empat menu dengan penanda halaman aktif', () => {
    tampilkan()
    const nav = within(screen.getByRole('navigation', { name: 'Navigasi utama' }))
    expect(nav.getByRole('link', { name: 'Beranda' })).toBeTruthy()
    expect(nav.getByRole('link', { name: 'Tentang Kami' })).toBeTruthy()
    expect(nav.getByRole('link', { name: 'Kontak' })).toBeTruthy()
    expect(nav.getByRole('link', { name: 'Katalog' }).getAttribute('aria-current')).toBe('page')
    expect(screen.getByText('isi halaman')).toBeTruthy()
  })

  it('menampilkan tautan masuk staf jika belum login', () => {
    tampilkan()
    expect(screen.getByRole('link', { name: 'Masuk staf' }).getAttribute('href')).toBe('/login')
  })

  it('menampilkan tautan Dashboard jika staf sudah login', () => {
    vi.mocked(useAuth).mockReturnValue({ session: { user: {} }, profile: { is_active: true } })
    tampilkan()
    expect(screen.getByRole('link', { name: 'Dashboard' }).getAttribute('href')).toBe('/dashboard')
  })

  it('menampilkan kontak di footer dan membuang tautan sosial yang tidak aman', () => {
    tampilkan()
    const footer = within(screen.getByRole('contentinfo'))
    expect(footer.getByText('Jl. Uji No. 1')).toBeTruthy()
    expect(footer.getByRole('link', { name: '+62 812 0000 111' }).getAttribute('href')).toBe('tel:+628120000111')
    expect(footer.getByRole('link', { name: 'toko@contoh.test' }).getAttribute('href')).toBe('mailto:toko@contoh.test')
    expect(footer.getByRole('link', { name: 'Instagram' })).toBeTruthy()
    expect(footer.queryByText('Salah')).toBeNull()
  })

  it('membuka dan menutup menu di layar kecil', () => {
    tampilkan()
    const tombol = screen.getByRole('button', { name: 'Buka menu' })
    expect(tombol.getAttribute('aria-expanded')).toBe('false')
    fireEvent.click(tombol)
    expect(screen.getByRole('button', { name: 'Tutup menu' }).getAttribute('aria-expanded')).toBe('true')
  })

  it('mengganti mode gelap dan terang lalu mengingat pilihannya', () => {
    localStorage.clear()
    const { container } = tampilkan()
    const akar = container.firstChild
    expect(akar.className).not.toContain('tema-gelap')

    fireEvent.click(screen.getAllByRole('button', { name: 'Ganti ke mode gelap' })[0])
    expect(akar.className).toContain('tema-gelap')
    expect(localStorage.getItem('calceus-tema')).toBe('gelap')

    fireEvent.click(screen.getAllByRole('button', { name: 'Ganti ke mode terang' })[0])
    expect(akar.className).not.toContain('tema-gelap')
    expect(localStorage.getItem('calceus-tema')).toBe('terang')
  })
})
