import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import KasirTab from './KasirTab'
import { ambilVarianDijual, simpanPenjualan } from '../lib/penjualanApi'

vi.mock('../lib/penjualanApi', () => ({
  ambilVarianDijual: vi.fn(),
  simpanPenjualan: vi.fn(),
}))
vi.mock('../lib/pengaturanApi', () => ({ ambilInfoToko: vi.fn(() => Promise.resolve(null)) }))

const samba = {
  id: 'p1',
  product_name: 'Samba',
  sale_price: 100000,
  is_active: true,
  brands: { brand_name: 'Adidas' },
}
const baris = [{ id: 'v1', size: '42', color: 'Hitam', stock_quantity: 3, products: samba }]
const NAMA_TOMBOL = 'Tambah Samba 42 Hitam'

async function tampilkanDenganProduk() {
  vi.mocked(ambilVarianDijual).mockResolvedValue(baris)
  render(<KasirTab />)
  return screen.findByRole('button', { name: NAMA_TOMBOL })
}

describe('KasirTab', () => {
  beforeEach(() => {
    vi.resetAllMocks()
  })

  it('menampilkan keadaan memuat', () => {
    vi.mocked(ambilVarianDijual).mockReturnValue(new Promise(() => {}))
    render(<KasirTab />)
    expect(screen.getByText(/memuat produk/i)).toBeTruthy()
  })

  it('menampilkan pesan jika belum ada produk yang bisa dijual', async () => {
    vi.mocked(ambilVarianDijual).mockResolvedValue([])
    render(<KasirTab />)
    expect(await screen.findByText(/belum ada produk yang bisa dijual/i)).toBeTruthy()
  })

  it('menampilkan produk dengan varian berstok', async () => {
    await tampilkanDenganProduk()
    expect(screen.getByText('Samba')).toBeTruthy()
    expect(screen.getByText('Adidas')).toBeTruthy()
  })

  it('menambah ke keranjang dan menghitung total', async () => {
    const tombol = await tampilkanDenganProduk()
    fireEvent.click(tombol)
    expect(screen.getByTestId('total-keranjang').textContent).toMatch(/100\.000/)
    fireEvent.click(screen.getByRole('button', { name: NAMA_TOMBOL }))
    expect(screen.getByTestId('total-keranjang').textContent).toMatch(/200\.000/)
  })

  it('tidak membiarkan jumlah melebihi stok', async () => {
    const tombol = await tampilkanDenganProduk()
    for (let i = 0; i < 5; i += 1) fireEvent.click(tombol)
    expect(screen.getByTestId('jumlah-v1').textContent).toBe('3')
  })

  it('menghapus baris saat jumlah dikurangi sampai habis', async () => {
    const tombol = await tampilkanDenganProduk()
    fireEvent.click(tombol)
    fireEvent.click(screen.getByRole('button', { name: 'Kurangi Samba 42 Hitam' }))
    expect(screen.getByText('Belum ada barang di keranjang.')).toBeTruthy()
  })

  it('menolak simpan jika keranjang kosong dan metode belum dipilih', async () => {
    await tampilkanDenganProduk()
    fireEvent.click(screen.getByText('Simpan Transaksi'))
    expect(screen.getByText('Keranjang masih kosong.')).toBeTruthy()
    expect(screen.getByText('Pilih metode pembayaran.')).toBeTruthy()
    expect(simpanPenjualan).not.toHaveBeenCalled()
  })

  it('menyimpan transaksi lalu memuat ulang stok', async () => {
    vi.mocked(simpanPenjualan).mockResolvedValue({
      id: 't1',
      nomor: 'TRX-20261116-000001',
      total: 100000,
    })
    const tombol = await tampilkanDenganProduk()
    fireEvent.click(tombol)
    fireEvent.click(screen.getByLabelText('Tunai'))
    fireEvent.click(screen.getByText('Uang pas'))
    fireEvent.click(screen.getByText('Simpan Transaksi'))

    await waitFor(() =>
      expect(simpanPenjualan).toHaveBeenCalledWith({
        metode: 'cash',
        catatan: null,
        items: [{ variant_id: 'v1', quantity: 1 }],
      }),
    )
    expect(await screen.findByText(/transaksi berhasil disimpan/i)).toBeTruthy()
    await waitFor(() => expect(ambilVarianDijual).toHaveBeenCalledTimes(2))
  })

  it('menampilkan pesan database dan mempertahankan keranjang jika ditolak', async () => {
    vi.mocked(simpanPenjualan).mockRejectedValue({
      code: '22023',
      message: 'Stok tidak cukup untuk Samba 42 / Hitam (tersisa 0)',
    })
    const tombol = await tampilkanDenganProduk()
    fireEvent.click(tombol)
    fireEvent.click(screen.getByLabelText('QRIS'))
    fireEvent.click(screen.getByText('Simpan Transaksi'))

    expect(await screen.findByText('Stok tidak cukup untuk Samba 42 / Hitam (tersisa 0)')).toBeTruthy()
    expect(screen.getByTestId('jumlah-v1').textContent).toBe('1')
  })

  it('menghitung kembalian untuk pembayaran tunai', async () => {
    const tombol = await tampilkanDenganProduk()
    fireEvent.click(tombol)
    fireEvent.click(screen.getByLabelText('Tunai'))
    fireEvent.change(screen.getByLabelText('Uang diterima'), { target: { value: '150000' } })
    expect(screen.getByLabelText('Uang diterima').value).toBe('150.000')
    expect(screen.getByTestId('kembalian').textContent).toContain('50.000')
  })

  it('menolak simpan tunai jika uang diterima kurang', async () => {
    const tombol = await tampilkanDenganProduk()
    fireEvent.click(tombol)
    fireEvent.click(screen.getByLabelText('Tunai'))
    fireEvent.change(screen.getByLabelText('Uang diterima'), { target: { value: '50000' } })
    fireEvent.click(screen.getByText('Simpan Transaksi'))
    expect(screen.getByText('Uang diterima kurang dari total.')).toBeTruthy()
    expect(simpanPenjualan).not.toHaveBeenCalled()
  })

  it('pembayaran non-tunai tidak meminta uang diterima', async () => {
    const tombol = await tampilkanDenganProduk()
    fireEvent.click(tombol)
    fireEvent.click(screen.getByLabelText('QRIS'))
    expect(screen.queryByLabelText('Uang diterima')).toBeNull()
  })

  it('menampilkan layar sukses dengan kembalian lalu bisa mulai transaksi baru', async () => {
    vi.mocked(simpanPenjualan).mockResolvedValue({ id: 't1', nomor: 'TRX-1', total: 100000 })
    const tombol = await tampilkanDenganProduk()
    fireEvent.click(tombol)
    fireEvent.click(screen.getByLabelText('Tunai'))
    fireEvent.change(screen.getByLabelText('Uang diterima'), { target: { value: '200000' } })
    fireEvent.click(screen.getByText('Simpan Transaksi'))
    expect(await screen.findByText(/Kembalian/)).toBeTruthy()
    expect(screen.getByText('Cetak struk')).toBeTruthy()
    fireEvent.click(screen.getByText('Transaksi baru'))
    expect(screen.getByText('Belum ada barang di keranjang.')).toBeTruthy()
  })
})
