import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import DialogStatusPegawai from './DialogStatusPegawai'

const aktif = { id: 'e1', full_name: 'Budi', is_active: true }
const nonaktif = { id: 'e2', full_name: 'Sari', is_active: false }

describe('DialogStatusPegawai', () => {
  it('menampilkan konfirmasi menonaktifkan untuk pegawai yang aktif', () => {
    render(<DialogStatusPegawai pegawai={aktif} onKonfirmasi={vi.fn()} onBatal={vi.fn()} />)
    expect(screen.getByRole('dialog', { name: 'Nonaktifkan Pegawai' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Ya, nonaktifkan' })).toBeTruthy()
  })

  it('memanggil konfirmasi untuk mengaktifkan pegawai yang nonaktif', async () => {
    const onKonfirmasi = vi.fn().mockResolvedValue(undefined)
    render(<DialogStatusPegawai pegawai={nonaktif} onKonfirmasi={onKonfirmasi} onBatal={vi.fn()} />)
    fireEvent.click(screen.getByRole('button', { name: 'Ya, aktifkan' }))
    await waitFor(() => expect(onKonfirmasi).toHaveBeenCalledTimes(1))
  })

  it('menampilkan pesan jika perubahan status ditolak', async () => {
    render(
      <DialogStatusPegawai
        pegawai={aktif}
        onKonfirmasi={vi.fn().mockRejectedValue({ code: '42501' })}
        onBatal={vi.fn()}
      />,
    )
    fireEvent.click(screen.getByRole('button', { name: 'Ya, nonaktifkan' }))
    expect(await screen.findByText(/hanya owner/i)).toBeTruthy()
  })
})