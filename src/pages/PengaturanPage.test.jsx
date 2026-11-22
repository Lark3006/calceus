import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import PengaturanPage from './PengaturanPage'
import { ambilInfoToko, simpanInfoToko } from '../lib/pengaturanApi'

vi.mock('../lib/pengaturanApi', () => ({ ambilInfoToko: vi.fn(), simpanInfoToko: vi.fn() }))
vi.mock('../config/toko', () => ({
  TOKO: { nama: 'CALCEUS', alamat: '', telepon: '', email: '', jamBuka: '', mediaSosial: [] },
}))

const baris = {
  address: 'Jl. Merdeka 1, Medan',
  phone: '0812 0000',
  email: 'toko@calceus.id',
  opening_hours: '10.00–21.00',
  social_links: [{ nama: 'Instagram', url: 'https://instagram.com/calceus' }],
}

describe('PengaturanPage', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    vi.mocked(ambilInfoToko).mockResolvedValue(baris)
  })

  it('mengisi formulir dari database', async () => {
    render(<PengaturanPage />)
    expect((await screen.findByLabelText('Alamat')).value).toBe('Jl. Merdeka 1, Medan')
    expect(screen.getByLabelText('Email').value).toBe('toko@calceus.id')
    expect(screen.getByLabelText('Tautan media sosial 1').value).toBe('https://instagram.com/calceus')
  })

  it('tidak menyimpan jika ada isian yang salah', async () => {
    render(<PengaturanPage />)
    fireEvent.change(await screen.findByLabelText('Email'), { target: { value: 'salah' } })
    fireEvent.click(screen.getByText('Simpan Pengaturan'))
    expect(await screen.findByText('Format email tidak valid.')).toBeTruthy()
    expect(simpanInfoToko).not.toHaveBeenCalled()
  })

  it('menyimpan perubahan dan menampilkan pesan sukses', async () => {
    vi.mocked(simpanInfoToko).mockImplementation(async () => ({ ...baris, opening_hours: 'Setiap hari' }))
    render(<PengaturanPage />)
    fireEvent.change(await screen.findByLabelText('Jam buka'), { target: { value: 'Setiap hari' } })
    fireEvent.click(screen.getByText('Simpan Pengaturan'))
    await waitFor(() => expect(simpanInfoToko).toHaveBeenCalledTimes(1))
    expect(simpanInfoToko.mock.calls[0][0].jamBuka).toBe('Setiap hari')
    expect(await screen.findByText(/Info toko disimpan/)).toBeTruthy()
  })

  it('bisa menambah dan menghapus baris media sosial', async () => {
    render(<PengaturanPage />)
    fireEvent.click(await screen.findByText('Tambah'))
    expect(screen.getByLabelText('Nama media sosial 2')).toBeTruthy()
    fireEvent.click(screen.getByLabelText('Hapus media sosial 2'))
    expect(screen.queryByLabelText('Nama media sosial 2')).toBeNull()
  })

  it('menampilkan galat jika gagal dimuat', async () => {
    vi.mocked(ambilInfoToko).mockRejectedValue(new Error('x'))
    render(<PengaturanPage />)
    expect(await screen.findByText('Gagal memuat pengaturan.')).toBeTruthy()
  })
})
