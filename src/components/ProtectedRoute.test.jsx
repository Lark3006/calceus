import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import ProtectedRoute from './ProtectedRoute'
import { useAuth } from '../hooks/useAuth'

vi.mock('../hooks/useAuth', () => ({ useAuth: vi.fn() }))

const dasar = {
  session: { user: { id: 'u1' } },
  profile: { role: 'owner', is_active: true },
  permissionKeys: [],
  sedangMemuat: false,
  gagalMemuat: false,
  keluar: vi.fn(),
}

function tampilkan(menuKey) {
  return render(
    <MemoryRouter initialEntries={['/rahasia']}>
      <Routes>
        <Route path="/login" element={<div>Halaman Login</div>} />
        <Route element={<ProtectedRoute menuKey={menuKey} />}>
          <Route path="/rahasia" element={<div>Isi Rahasia</div>} />
        </Route>
      </Routes>
    </MemoryRouter>,
  )
}

describe('ProtectedRoute', () => {
  beforeEach(() => {
    vi.mocked(useAuth).mockReset()
  })

  it('menampilkan layar memuat dan tidak membocorkan isi', () => {
    vi.mocked(useAuth).mockReturnValue({ ...dasar, sedangMemuat: true })
    tampilkan('dashboard')
    expect(screen.getByText(/^memuat/i)).toBeTruthy()
    expect(screen.queryByText('Isi Rahasia')).toBeNull()
  })

  it('mengarahkan pengunjung tanpa sesi ke halaman login', () => {
    vi.mocked(useAuth).mockReturnValue({ ...dasar, session: null, profile: null })
    tampilkan('dashboard')
    expect(screen.getByText('Halaman Login')).toBeTruthy()
    expect(screen.queryByText('Isi Rahasia')).toBeNull()
  })

  it('menampilkan pesan jika data akun gagal dimuat', () => {
    vi.mocked(useAuth).mockReturnValue({ ...dasar, profile: null, gagalMemuat: true })
    tampilkan('dashboard')
    expect(screen.getByText(/gagal memuat data akun/i)).toBeTruthy()
    expect(screen.queryByText('Isi Rahasia')).toBeNull()
  })

  it('menolak akun yang belum punya profil', () => {
    vi.mocked(useAuth).mockReturnValue({ ...dasar, profile: null })
    tampilkan('dashboard')
    expect(screen.getByText(/tidak aktif atau belum terdaftar/i)).toBeTruthy()
    expect(screen.queryByText('Isi Rahasia')).toBeNull()
  })

  it('menolak akun nonaktif', () => {
    vi.mocked(useAuth).mockReturnValue({ ...dasar, profile: { role: 'owner', is_active: false } })
    tampilkan('dashboard')
    expect(screen.getByText(/tidak aktif atau belum terdaftar/i)).toBeTruthy()
    expect(screen.queryByText('Isi Rahasia')).toBeNull()
  })

  it('Owner aktif boleh masuk', () => {
    vi.mocked(useAuth).mockReturnValue({ ...dasar })
    tampilkan('dashboard')
    expect(screen.getByText('Isi Rahasia')).toBeTruthy()
  })

  it('pegawai tanpa izin menu ditolak', () => {
    vi.mocked(useAuth).mockReturnValue({
      ...dasar,
      profile: { role: 'employee', is_active: true },
      permissionKeys: ['sales'],
    })
    tampilkan('reports')
    expect(screen.getByText(/tidak memiliki akses/i)).toBeTruthy()
    expect(screen.queryByText('Isi Rahasia')).toBeNull()
  })

  it('pegawai dengan izin menu boleh masuk', () => {
    vi.mocked(useAuth).mockReturnValue({
      ...dasar,
      profile: { role: 'employee', is_active: true },
      permissionKeys: ['sales'],
    })
    tampilkan('sales')
    expect(screen.getByText('Isi Rahasia')).toBeTruthy()
  })

  it('pegawai tidak boleh menu users walau tercantum di izinnya', () => {
    vi.mocked(useAuth).mockReturnValue({
      ...dasar,
      profile: { role: 'employee', is_active: true },
      permissionKeys: ['users'],
    })
    tampilkan('users')
    expect(screen.getByText(/tidak memiliki akses/i)).toBeTruthy()
    expect(screen.queryByText('Isi Rahasia')).toBeNull()
  })
})