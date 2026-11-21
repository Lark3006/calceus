import { describe, it, expect, vi, beforeEach } from 'vitest'
import { useState } from 'react'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import FormProduk from './FormProduk'
import { hapusFotoProduk, unggahFotoProduk } from '../lib/gambarApi'

vi.mock('../lib/gambarApi', () => ({
  unggahFotoProduk: vi.fn(),
  hapusFotoProduk: vi.fn().mockResolvedValue(undefined),
}))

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

describe('FormProduk foto', () => {
  const foto = new File(['x'], 'sepatu.png', { type: 'image/png' })
  const produkAda = {
    id: 'p1',
    product_name: 'Samba',
    category_id: 'k1',
    brand_id: 'm1',
    sale_price: '1500000.00',
    description: null,
    image_url: 'https://x/lama.webp',
  }

  beforeEach(() => {
    URL.createObjectURL = vi.fn(() => 'blob:pratinjau')
    URL.revokeObjectURL = vi.fn()
    vi.mocked(unggahFotoProduk).mockReset()
    vi.mocked(hapusFotoProduk).mockReset()
    vi.mocked(hapusFotoProduk).mockResolvedValue(undefined)
  })

  it('mengunggah foto baru lalu menyertakan alamatnya saat menyimpan', async () => {
    vi.mocked(unggahFotoProduk).mockResolvedValue('https://x/baru.webp')
    const { onSimpan } = tampilkan()
    isiValid()
    fireEvent.change(screen.getByLabelText('Pilih foto'), { target: { files: [foto] } })
    fireEvent.click(screen.getByText('Simpan'))
    await waitFor(() => expect(onSimpan).toHaveBeenCalledTimes(1))
    expect(unggahFotoProduk).toHaveBeenCalledWith(foto)
    expect(onSimpan).toHaveBeenCalledWith(expect.objectContaining({ image_url: 'https://x/baru.webp' }))
  })

  it('menghapus foto yang baru diunggah jika penyimpanan produk gagal', async () => {
    vi.mocked(unggahFotoProduk).mockResolvedValue('https://x/baru.webp')
    tampilkan({ onSimpan: vi.fn().mockRejectedValue({ code: '42501' }) })
    isiValid()
    fireEvent.change(screen.getByLabelText('Pilih foto'), { target: { files: [foto] } })
    fireEvent.click(screen.getByText('Simpan'))
    await waitFor(() => expect(hapusFotoProduk).toHaveBeenCalledWith('https://x/baru.webp'))
  })

  it('menampilkan pesan foto dan tidak menyimpan produk jika unggah gagal', async () => {
    vi.mocked(unggahFotoProduk).mockRejectedValue({ statusCode: '413' })
    const { onSimpan } = tampilkan()
    isiValid()
    fireEvent.change(screen.getByLabelText('Pilih foto'), { target: { files: [foto] } })
    fireEvent.click(screen.getByText('Simpan'))
    expect(await screen.findByText('Ukuran foto melebihi batas 2 MB.')).toBeTruthy()
    expect(onSimpan).not.toHaveBeenCalled()
  })

  it('menghapus foto lama setelah produk berhasil diperbarui dengan foto baru', async () => {
    vi.mocked(unggahFotoProduk).mockResolvedValue('https://x/baru.webp')
    const { onSimpan } = tampilkan({ produk: produkAda })
    fireEvent.change(screen.getByLabelText('Ganti foto'), { target: { files: [foto] } })
    fireEvent.click(screen.getByText('Simpan'))
    await waitFor(() => expect(onSimpan).toHaveBeenCalledTimes(1))
    await waitFor(() => expect(hapusFotoProduk).toHaveBeenCalledWith('https://x/lama.webp'))
  })
})

describe('FormProduk unggulan', () => {
  const produkAda = {
    id: 'p1',
    product_name: 'Samba',
    category_id: 'k1',
    brand_id: 'm1',
    sale_price: '1500000.00',
    description: null,
    image_url: null,
    featured_at: null,
  }
  const kotak = () => screen.getByRole('checkbox', { name: /tampilkan sebagai produk unggulan/i })

  it('menyembunyikan pilihan unggulan untuk selain Owner', () => {
    tampilkan({ produk: produkAda })
    expect(screen.queryByRole('checkbox', { name: /tampilkan sebagai produk unggulan/i })).toBeNull()
  })

  it('menandai produk sebagai unggulan menyertakan featured_at', async () => {
    const { onSimpan } = tampilkan({ produk: produkAda, bolehUnggulan: true })
    fireEvent.click(kotak())
    fireEvent.click(screen.getByText('Simpan'))
    await waitFor(() => expect(onSimpan).toHaveBeenCalledTimes(1))
    expect(onSimpan).toHaveBeenCalledWith(expect.objectContaining({ featured_at: expect.any(String) }))
  })

  it('tidak mengirim featured_at jika pilihan tidak berubah', async () => {
    const { onSimpan } = tampilkan({ produk: { ...produkAda, featured_at: '2026-11-01T00:00:00Z' }, bolehUnggulan: true })
    expect(kotak().checked).toBe(true)
    fireEvent.click(screen.getByText('Simpan'))
    await waitFor(() => expect(onSimpan).toHaveBeenCalledTimes(1))
    expect(onSimpan.mock.calls[0][0]).not.toHaveProperty('featured_at')
  })

  it('melepas unggulan mengirim featured_at null', async () => {
    const { onSimpan } = tampilkan({ produk: { ...produkAda, featured_at: '2026-11-01T00:00:00Z' }, bolehUnggulan: true })
    fireEvent.click(kotak())
    fireEvent.click(screen.getByText('Simpan'))
    await waitFor(() => expect(onSimpan).toHaveBeenCalledTimes(1))
    expect(onSimpan).toHaveBeenCalledWith(expect.objectContaining({ featured_at: null }))
  })
})  