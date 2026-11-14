import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import DialogPenyesuaian from './DialogPenyesuaian'

const varian = {
  id: 'v1',
  size: '42',
  color: 'Hitam',
  stock_quantity: 5,
  minimum_stock: 2,
  products: { product_name: 'Samba' },
}

function tampilkan(props = {}) {
  const onSimpan = vi.fn().mockResolvedValue(undefined)
  const onBatal = vi.fn()
  render(<DialogPenyesuaian varian={varian} onSimpan={onSimpan} onBatal={onBatal} {...props} />)
  return { onSimpan, onBatal }
}

describe('DialogPenyesuaian', () => {
  it('menampilkan varian dan stok saat ini', () => {
    tampilkan()
    expect(screen.getByText('Samba — 42 / Hitam')).toBeTruthy()
    expect(screen.getByText('Stok saat ini: 5')).toBeTruthy()
  })

  it('menampilkan pratinjau selisih saat stok akhir diketik', () => {
    tampilkan()
    fireEvent.change(screen.getByLabelText('Stok akhir (hasil hitung)'), { target: { value: '8' } })
    expect(screen.getByText('Selisih: +3')).toBeTruthy()
    fireEvent.change(screen.getByLabelText('Stok akhir (hasil hitung)'), { target: { value: '2' } })
    expect(screen.getByText('Selisih: -3')).toBeTruthy()
  })

  it('menolak stok akhir yang sama dengan stok saat ini', () => {
    const { onSimpan } = tampilkan()
    fireEvent.change(screen.getByLabelText('Alasan penyesuaian'), { target: { value: 'uji' } })
    fireEvent.click(screen.getByText('Simpan'))
    expect(screen.getByText('Stok akhir sama dengan stok saat ini.')).toBeTruthy()
    expect(onSimpan).not.toHaveBeenCalled()
  })

  it('menolak jika alasan kosong', () => {
    const { onSimpan } = tampilkan()
    fireEvent.change(screen.getByLabelText('Stok akhir (hasil hitung)'), { target: { value: '8' } })
    fireEvent.click(screen.getByText('Simpan'))
    expect(screen.getByText('Alasan penyesuaian wajib diisi.')).toBeTruthy()
    expect(onSimpan).not.toHaveBeenCalled()
  })

  it('menyimpan penyesuaian yang valid', async () => {
    const { onSimpan } = tampilkan()
    fireEvent.change(screen.getByLabelText('Stok akhir (hasil hitung)'), { target: { value: '10' } })
    fireEvent.change(screen.getByLabelText('Alasan penyesuaian'), { target: { value: ' hitung ulang ' } })
    fireEvent.click(screen.getByText('Simpan'))

    await waitFor(() => expect(onSimpan).toHaveBeenCalledTimes(1))
    expect(onSimpan).toHaveBeenCalledWith({ variantId: 'v1', stokBaru: 10, alasan: 'hitung ulang' })
  })

  it('menampilkan pesan validasi dari database apa adanya', async () => {
    tampilkan({
      onSimpan: vi.fn().mockRejectedValue({ code: '22023', message: 'Stok akhir harus antara 0 dan 1000000' }),
    })
    fireEvent.change(screen.getByLabelText('Stok akhir (hasil hitung)'), { target: { value: '10' } })
    fireEvent.change(screen.getByLabelText('Alasan penyesuaian'), { target: { value: 'uji' } })
    fireEvent.click(screen.getByText('Simpan'))
    expect(await screen.findByText('Stok akhir harus antara 0 dan 1000000')).toBeTruthy()
  })

  it('menutup dialog saat tombol Escape ditekan', () => {
    const { onBatal } = tampilkan()
    fireEvent.keyDown(window, { key: 'Escape' })
    expect(onBatal).toHaveBeenCalled()
  })
})