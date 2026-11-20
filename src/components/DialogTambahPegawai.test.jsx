import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import DialogTambahPegawai from './DialogTambahPegawai'

function tampilkan(props = {}) {
  const onSimpan = vi.fn().mockResolvedValue(undefined)
  const onBatal = vi.fn()
  render(<DialogTambahPegawai onSimpan={onSimpan} onBatal={onBatal} {...props} />)
  return { onSimpan, onBatal }
}

function isi(nama, email, password) {
  fireEvent.change(screen.getByLabelText('Nama lengkap'), { target: { value: nama } })
  fireEvent.change(screen.getByLabelText('Email'), { target: { value: email } })
  fireEvent.change(screen.getByLabelText('Password awal'), { target: { value: password } })
}

describe('DialogTambahPegawai', () => {
  it('menampilkan kolom nama, email, dan password awal', () => {
    tampilkan()
    expect(screen.getByLabelText('Nama lengkap')).toBeTruthy()
    expect(screen.getByLabelText('Email')).toBeTruthy()
    expect(screen.getByLabelText('Password awal')).toBeTruthy()
  })

  it('menolak isian yang tidak valid tanpa memanggil penyimpanan', () => {
    const { onSimpan } = tampilkan()
    fireEvent.click(screen.getByRole('button', { name: 'Buat Akun' }))
    expect(screen.getByText('Nama lengkap wajib diisi.')).toBeTruthy()
    expect(screen.getByText('Format email tidak valid.')).toBeTruthy()
    expect(screen.getByText('Password minimal 8 karakter.')).toBeTruthy()
    expect(onSimpan).not.toHaveBeenCalled()
  })

  it('menyimpan isian yang sudah dirapikan', async () => {
    const { onSimpan } = tampilkan()
    isi(' Budi ', ' Budi@Toko.co ', 'rahasia123')
    fireEvent.click(screen.getByRole('button', { name: 'Buat Akun' }))
    await waitFor(() =>
      expect(onSimpan).toHaveBeenCalledWith({ fullName: 'Budi', email: 'budi@toko.co', password: 'rahasia123' }),
    )
  })

  it('menampilkan pesan galat dari server', async () => {
    tampilkan({ onSimpan: vi.fn().mockRejectedValue({ status: 409, message: 'Email sudah terdaftar.' }) })
    isi('Budi', 'budi@toko.co', 'rahasia123')
    fireEvent.click(screen.getByRole('button', { name: 'Buat Akun' }))
    expect(await screen.findByText('Email sudah terdaftar.')).toBeTruthy()
  })

  it('menampilkan dan menyembunyikan password', () => {
    tampilkan()
    expect(screen.getByLabelText('Password awal').getAttribute('type')).toBe('password')
    fireEvent.click(screen.getByText('Tampilkan'))
    expect(screen.getByLabelText('Password awal').getAttribute('type')).toBe('text')
  })
})