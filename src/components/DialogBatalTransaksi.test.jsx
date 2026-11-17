import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import DialogBatalTransaksi from './DialogBatalTransaksi'

const transaksi = { id: 't1', transaction_number: 'TRX-1', total_amount: 300000 }
const TOMBOL = { name: 'Batalkan Transaksi' }

function tampilkan(props = {}) {
  const onBatalkan = vi.fn().mockResolvedValue(undefined)
  const onTutup = vi.fn()
  render(<DialogBatalTransaksi transaksi={transaksi} onBatalkan={onBatalkan} onTutup={onTutup} {...props} />)
  return { onBatalkan, onTutup }
}

describe('DialogBatalTransaksi', () => {
  it('menolak alasan kosong tanpa memanggil pembatalan', () => {
    const { onBatalkan } = tampilkan()
    fireEvent.click(screen.getByRole('button', TOMBOL))
    expect(screen.getByText('Alasan pembatalan wajib diisi.')).toBeTruthy()
    expect(onBatalkan).not.toHaveBeenCalled()
  })

  it('membatalkan dengan alasan yang sudah dirapikan', async () => {
    const { onBatalkan } = tampilkan()
    fireEvent.change(screen.getByLabelText('Alasan pembatalan'), { target: { value: ' salah input ' } })
    fireEvent.click(screen.getByRole('button', TOMBOL))
    await waitFor(() => expect(onBatalkan).toHaveBeenCalledWith('salah input'))
  })

  it('menampilkan pesan jika pembatalan ditolak', async () => {
    tampilkan({ onBatalkan: vi.fn().mockRejectedValue({ code: '42501' }) })
    fireEvent.change(screen.getByLabelText('Alasan pembatalan'), { target: { value: 'uji' } })
    fireEvent.click(screen.getByRole('button', TOMBOL))
    expect(await screen.findByText(/hanya owner/i)).toBeTruthy()
  })

  it('menutup dialog saat tombol Escape ditekan', () => {
    const { onTutup } = tampilkan()
    fireEvent.keyDown(window, { key: 'Escape' })
    expect(onTutup).toHaveBeenCalled()
  })
})