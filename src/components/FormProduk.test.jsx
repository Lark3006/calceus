import { describe, it, expect, vi } from 'vitest'
import { useState } from 'react'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import FormProduk from './FormProduk'

const kategori = [{ id: 'k1', category_name: 'Sneakers' }]
const merek = [{ id: 'm1', brand_name: 'Nike' }]

function tampilkan(props = {}) {
  const onSimpan = vi.fn().mockResolvedValue(undefined)
  const onBatal = vi.fn()
  render(
    <FormProduk
      produk={null}
      kategori={kategori}
      merek={merek}
      onSimpan={onSimpan}
      onBatal={onBatal}
      onBuatKategori={vi.fn()}
      onBuatMerek={vi.fn()}
      {...props}
    />,
  )
  return { onSimpan, onBatal }
}

function isiValid() {
  fireEvent.change(screen.getByLabelText('Nama produk'), { target: { value: ' Air Force 1 ' } })
  fireEvent.change(screen.getByLabelText('Kategori'), { target: { value: 'k1' } })
  fireEvent.change(screen.getByLabelText('Merek'), { target: { value: 'm1' } })
  fireEvent.change(screen.getByLabelText('Harga (Rp)'), { target: { value: '1.799.000' } })
}

function Pembungkus() {
  const [daftar, setDaftar] = useState(kategori)
  const buat = async (nama) => {
    const baru = { id: 'k2', category_name: nama }
    setDaftar((lama) => [...lama, baru])
    return baru
  }
  return (
    <FormProduk
      produk={null}
      kategori={daftar}
      merek={merek}
      onSimpan={vi.fn()}
      onBatal={vi.fn()}
      onBuatKategori={buat}
      onBuatMerek={vi.fn()}
    />
  )
}

describe('FormProduk', () => {
  it('menampilkan galat dan tidak menyimpan jika form kosong', () => {
    const { onSimpan } = tampilkan()
    fireEvent.click(screen.getByText('Simpan'))
    expect(screen.getByText('Nama produk wajib diisi.')).toBeTruthy()
    expect(screen.getByText('Kategori wajib dipilih.')).toBeTruthy()
    expect(screen.getByText('Merek wajib dipilih.')).toBeTruthy()
    expect(screen.getByText('Harga wajib diisi.')).toBeTruthy()
    expect(onSimpan).not.toHaveBeenCalled()
  })

  it('menyimpan isian yang sudah dirapikan', async () => {
    const { onSimpan } = tampilkan()
    isiValid()
    fireEvent.click(screen.getByText('Simpan'))
    await waitFor(() => expect(onSimpan).toHaveBeenCalledTimes(1))
    expect(onSimpan).toHaveBeenCalledWith({
      product_name: 'Air Force 1',
      category_id: 'k1',
      brand_id: 'm1',
      sale_price: 1799000,
      description: null,
    })
  })

  it('menampilkan pesan galat dari penyimpanan', async () => {
    tampilkan({ onSimpan: vi.fn().mockRejectedValue({ code: '42501' }) })
    isiValid()
    fireEvent.click(screen.getByText('Simpan'))
    expect(await screen.findByText(/tidak memiliki izin/i)).toBeTruthy()
  })

  it('mengisi form dari produk yang diubah', () => {
    tampilkan({
      produk: {
        id: 'p1',
        product_name: 'Nike Air Force 1',
        category_id: 'k1',
        brand_id: 'm1',
        sale_price: 1799000,
        description: null,
      },
    })
    expect(screen.getByLabelText('Nama produk').value).toBe('Nike Air Force 1')
    expect(screen.getByLabelText('Harga (Rp)').value).toBe('1799000')
    expect(screen.getByText('Ubah Produk')).toBeTruthy()
  })

  it('membuat kategori baru dan langsung memilihnya', async () => {
    render(<Pembungkus />)
    fireEvent.click(screen.getAllByText('Tambah baru')[0])
    fireEvent.change(screen.getByLabelText('Nama kategori baru'), { target: { value: 'Running' } })
    fireEvent.click(screen.getByText('Simpan kategori'))
    await waitFor(() => expect(screen.getByLabelText('Kategori').value).toBe('k2'))
  })

  it('menutup form saat tombol Escape ditekan', () => {
    const { onBatal } = tampilkan()
    fireEvent.keyDown(window, { key: 'Escape' })
    expect(onBatal).toHaveBeenCalled()
  })
})