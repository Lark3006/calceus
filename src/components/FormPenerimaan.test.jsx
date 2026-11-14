import { describe, it, expect, vi } from 'vitest'
import { useState } from 'react'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import FormPenerimaan from './FormPenerimaan'

const varianOpsi = [
  { id: 'v1', size: '42', color: 'Hitam', products: { product_name: 'Samba' } },
  { id: 'v2', size: '43', color: 'Putih', products: { product_name: 'Samba' } },
]
const pemasok = [{ id: 's1', supplier_name: 'CV Maju' }]

function tampilkan(props = {}) {
  const onSimpan = vi.fn().mockResolvedValue(undefined)
  const onBatal = vi.fn()
  render(
    <FormPenerimaan
      varianOpsi={varianOpsi}
      pemasok={pemasok}
      onSimpan={onSimpan}
      onBatal={onBatal}
      onBuatPemasok={vi.fn()}
      {...props}
    />,
  )
  return { onSimpan, onBatal }
}

function PembungkusPemasok() {
  const [daftar, setDaftar] = useState(pemasok)
  const buat = async (nama) => {
    const baru = { id: 's2', supplier_name: nama }
    setDaftar((lama) => [...lama, baru])
    return baru
  }
  return (
    <FormPenerimaan
      varianOpsi={varianOpsi}
      pemasok={daftar}
      onSimpan={vi.fn()}
      onBatal={vi.fn()}
      onBuatPemasok={buat}
    />
  )
}

describe('FormPenerimaan', () => {
  it('menampilkan galat dan tidak menyimpan jika baris kosong', () => {
    const { onSimpan } = tampilkan()
    fireEvent.click(screen.getByText('Simpan'))
    expect(screen.getByText('Pilih varian.')).toBeTruthy()
    expect(screen.getByText(/jumlah harus bilangan bulat/i)).toBeTruthy()
    expect(onSimpan).not.toHaveBeenCalled()
  })

  it('menyimpan baris yang valid', async () => {
    const { onSimpan } = tampilkan()
    fireEvent.change(screen.getByLabelText('Varian baris 1'), { target: { value: 'v1' } })
    fireEvent.change(screen.getByLabelText('Jumlah baris 1'), { target: { value: '5' } })
    fireEvent.click(screen.getByText('Simpan'))

    await waitFor(() => expect(onSimpan).toHaveBeenCalledTimes(1))
    expect(onSimpan).toHaveBeenCalledWith({
      supplierId: null,
      tanggalIso: expect.any(String),
      catatan: null,
      items: [{ variant_id: 'v1', quantity: 5 }],
    })
  })

  it('menolak varian yang sama di dua baris', () => {
    const { onSimpan } = tampilkan()
    fireEvent.click(screen.getByText('Tambah baris'))
    fireEvent.change(screen.getByLabelText('Varian baris 1'), { target: { value: 'v1' } })
    fireEvent.change(screen.getByLabelText('Jumlah baris 1'), { target: { value: '5' } })
    fireEvent.change(screen.getByLabelText('Varian baris 2'), { target: { value: 'v1' } })
    fireEvent.change(screen.getByLabelText('Jumlah baris 2'), { target: { value: '2' } })
    fireEvent.click(screen.getByText('Simpan'))

    expect(screen.getByText('Varian ini sudah dipilih di baris lain.')).toBeTruthy()
    expect(onSimpan).not.toHaveBeenCalled()
  })

  it('menambah dan menghapus baris', () => {
    tampilkan()
    expect(screen.queryByLabelText('Hapus baris 1')).toBeNull()
    fireEvent.click(screen.getByText('Tambah baris'))
    expect(screen.getByLabelText('Varian baris 2')).toBeTruthy()
    fireEvent.click(screen.getByLabelText('Hapus baris 2'))
    expect(screen.queryByLabelText('Varian baris 2')).toBeNull()
  })

  it('menampilkan pesan validasi dari database apa adanya', async () => {
    tampilkan({
      onSimpan: vi.fn().mockRejectedValue({
        code: '22023',
        message: 'Jumlah per baris harus antara 1 dan 100000',
      }),
    })
    fireEvent.change(screen.getByLabelText('Varian baris 1'), { target: { value: 'v1' } })
    fireEvent.change(screen.getByLabelText('Jumlah baris 1'), { target: { value: '5' } })
    fireEvent.click(screen.getByText('Simpan'))
    expect(await screen.findByText('Jumlah per baris harus antara 1 dan 100000')).toBeTruthy()
  })

  it('membuat pemasok baru dan langsung memilihnya', async () => {
    render(<PembungkusPemasok />)
    fireEvent.click(screen.getByText('Tambah baru'))
    fireEvent.change(screen.getByLabelText('Nama pemasok baru'), { target: { value: 'UD Sentosa' } })
    fireEvent.click(screen.getByText('Simpan pemasok'))
    await waitFor(() => expect(screen.getByLabelText('Pemasok (opsional)').value).toBe('s2'))
  })

  it('menutup formulir saat tombol Escape ditekan', () => {
    const { onBatal } = tampilkan()
    fireEvent.keyDown(window, { key: 'Escape' })
    expect(onBatal).toHaveBeenCalled()
  })
})