import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import PenggunaPage from './PenggunaPage'
import { ambilPegawai, aturIzinPegawai, aturStatusPegawai, buatPegawai } from '../lib/penggunaApi'
import { labelIzin } from '../lib/pengguna'

vi.mock('../lib/penggunaApi', () => ({
  ambilPegawai: vi.fn(),
  buatPegawai: vi.fn(),
  aturIzinPegawai: vi.fn(),
  aturStatusPegawai: vi.fn(),
}))

vi.mock('../components/DialogTambahPegawai', async () => {
  const React = await import('react')
  return {
    default: ({ onSimpan }) =>
      React.createElement(
        'button',
        {
          type: 'button',
          onClick: () => onSimpan({ fullName: 'Budi', email: 'budi@toko.co', password: 'rahasia123' }),
        },
        'Buat stub',
      ),
  }
})

vi.mock('../components/DialogIzinPegawai', async () => {
  const React = await import('react')
  return {
    default: ({ onSimpan }) =>
      React.createElement('button', { type: 'button', onClick: () => onSimpan(['sales']) }, 'Izin stub'),
  }
})

vi.mock('../components/DialogStatusPegawai', async () => {
  const React = await import('react')
  return {
    default: ({ onKonfirmasi }) =>
      React.createElement('button', { type: 'button', onClick: () => onKonfirmasi() }, 'Status stub'),
  }
})

const pegawai = [
  { id: 'e1', full_name: 'Budi', email: 'budi@toko.co', is_active: true, permission_keys: [] },
  { id: 'e2', full_name: 'Sari', email: 'sari@toko.co', is_active: false, permission_keys: ['sales'] },
]

describe('PenggunaPage', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    vi.mocked(ambilPegawai).mockResolvedValue(pegawai)
  })

  it('menampilkan keadaan memuat', () => {
    vi.mocked(ambilPegawai).mockReturnValue(new Promise(() => {}))
    render(<PenggunaPage />)
    expect(screen.getByText(/memuat daftar pegawai/i)).toBeTruthy()
  })

  it('menampilkan daftar pegawai dengan status dan izin', async () => {
    render(<PenggunaPage />)
    expect(await screen.findByText('Budi')).toBeTruthy()
    expect(screen.getByText('sari@toko.co')).toBeTruthy()
    expect(screen.getByText('Aktif')).toBeTruthy()
    expect(screen.getByText('Nonaktif')).toBeTruthy()
    expect(screen.getByText('Tanpa izin')).toBeTruthy()
    expect(screen.getByText(labelIzin('sales'))).toBeTruthy()
  })

  it('menampilkan pesan jika belum ada pegawai', async () => {
    vi.mocked(ambilPegawai).mockResolvedValue([])
    render(<PenggunaPage />)
    expect(await screen.findByText('Belum ada pegawai.')).toBeTruthy()
  })

  it('menampilkan galat dan memuat ulang saat Coba lagi diklik', async () => {
    vi.mocked(ambilPegawai).mockRejectedValueOnce(new Error('gagal'))
    render(<PenggunaPage />)
    expect(await screen.findByText(/gagal memuat daftar pegawai/i)).toBeTruthy()

    fireEvent.click(screen.getByText('Coba lagi'))
    expect(await screen.findByText('Budi')).toBeTruthy()
  })

  it('menambah pegawai lalu memuat ulang daftar', async () => {
    vi.mocked(buatPegawai).mockResolvedValue({ id: 'e3' })
    render(<PenggunaPage />)
    await screen.findByText('Budi')

    fireEvent.click(screen.getByRole('button', { name: 'Tambah Pegawai' }))
    fireEvent.click(screen.getByText('Buat stub'))

    await waitFor(() =>
      expect(buatPegawai).toHaveBeenCalledWith({ fullName: 'Budi', email: 'budi@toko.co', password: 'rahasia123' }),
    )
    await waitFor(() => expect(ambilPegawai).toHaveBeenCalledTimes(2))
    expect(await screen.findByText(/pegawai ditambahkan/i)).toBeTruthy()
  })

  it('mengatur izin pegawai lalu memuat ulang daftar', async () => {
    vi.mocked(aturIzinPegawai).mockResolvedValue(undefined)
    render(<PenggunaPage />)
    await screen.findByText('Budi')

    fireEvent.click(screen.getAllByText('Atur izin')[0])
    fireEvent.click(screen.getByText('Izin stub'))

    await waitFor(() => expect(aturIzinPegawai).toHaveBeenCalledWith('e1', ['sales']))
    await waitFor(() => expect(ambilPegawai).toHaveBeenCalledTimes(2))
    expect(await screen.findByText('Izin pegawai diperbarui.')).toBeTruthy()
  })

  it('menonaktifkan pegawai yang aktif', async () => {
    vi.mocked(aturStatusPegawai).mockResolvedValue(undefined)
    render(<PenggunaPage />)
    await screen.findByText('Budi')

    fireEvent.click(screen.getByText('Nonaktifkan'))
    fireEvent.click(screen.getByText('Status stub'))

    await waitFor(() => expect(aturStatusPegawai).toHaveBeenCalledWith('e1', false))
    expect(await screen.findByText('Pegawai dinonaktifkan.')).toBeTruthy()
  })

  it('mengaktifkan pegawai yang nonaktif', async () => {
    vi.mocked(aturStatusPegawai).mockResolvedValue(undefined)
    render(<PenggunaPage />)
    await screen.findByText('Sari')

    fireEvent.click(screen.getByText('Aktifkan'))
    fireEvent.click(screen.getByText('Status stub'))

    await waitFor(() => expect(aturStatusPegawai).toHaveBeenCalledWith('e2', true))
    expect(await screen.findByText('Pegawai diaktifkan.')).toBeTruthy()
  })
})