import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import DialogIzinPegawai from './DialogIzinPegawai'
import { labelIzin } from '../lib/pengguna'

const pegawai = { id: 'e1', full_name: 'Budi', permission_keys: ['sales'] }

function tampilkan(props = {}) {
  const onSimpan = vi.fn().mockResolvedValue(undefined)
  const onBatal = vi.fn()
  render(<DialogIzinPegawai pegawai={pegawai} onSimpan={onSimpan} onBatal={onBatal} {...props} />)
  return { onSimpan, onBatal }
}

describe('DialogIzinPegawai', () => {
  it('mencentang izin yang sudah dimiliki pegawai', () => {
    tampilkan()
    expect(screen.getByLabelText(labelIzin('sales')).checked).toBe(true)
    expect(screen.getByLabelText(labelIzin('reports')).checked).toBe(false)
  })

  it('menonaktifkan tombol simpan jika belum ada perubahan', () => {
    tampilkan()
    expect(screen.getByRole('button', { name: 'Simpan Izin' }).disabled).toBe(true)
  })

  it('menyimpan daftar izin yang baru', async () => {
    const { onSimpan } = tampilkan()
    fireEvent.click(screen.getByLabelText(labelIzin('reports')))
    const simpan = screen.getByRole('button', { name: 'Simpan Izin' })
    expect(simpan.disabled).toBe(false)

    fireEvent.click(simpan)
    await waitFor(() => expect(onSimpan).toHaveBeenCalledTimes(1))
    expect([...onSimpan.mock.calls[0][0]].sort()).toEqual(['reports', 'sales'])
  })

  it('menampilkan pesan jika penyimpanan ditolak', async () => {
    tampilkan({ onSimpan: vi.fn().mockRejectedValue({ code: '42501' }) })
    fireEvent.click(screen.getByLabelText(labelIzin('reports')))
    fireEvent.click(screen.getByRole('button', { name: 'Simpan Izin' }))
    expect(await screen.findByText(/hanya owner/i)).toBeTruthy()
  })
})