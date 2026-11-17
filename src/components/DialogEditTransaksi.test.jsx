import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import DialogEditTransaksi from './DialogEditTransaksi'
import { ambilItemTransaksi, ambilVarianDijual } from '../lib/penjualanApi'

vi.mock('../lib/penjualanApi', () => ({
  ambilItemTransaksi: vi.fn(),
  ambilVarianDijual: vi.fn(),
}))

const transaksi = { id: 't1', transaction_number: 'TRX-1' }
const item = {
  id: 'i1',
  variant_id: 'v1',
  quantity: 2,
  unit_price: 100000,
  subtotal: 200000,
  product_variants: { size: '42', color: 'Hitam', stock_quantity: 1, products: { product_name: 'Samba' } },
}
const varianRows = [
  {
    id: 'v2',
    size: '43',
    color: 'Putih',
    stock_quantity: 4,
    products: { id: 'p1', product_name: 'Samba', sale_price: 150000, is_active: true, brands: null },
  },
]

async function tampilkan(props = {}) {
  vi.mocked(ambilItemTransaksi).mockResolvedValue([item])
  vi.mocked(ambilVarianDijual).mockResolvedValue(varianRows)
  const onSimpan = vi.fn().mockResolvedValue(undefined)
  const onBatal = vi.fn()
  render(<DialogEditTransaksi transaksi={transaksi} onSimpan={onSimpan} onBatal={onBatal} {...props} />)
  await screen.findByText('Samba')
  return { onSimpan, onBatal }
}

describe('DialogEditTransaksi', () => {
  beforeEach(() => {
    vi.resetAllMocks()
  })

  it('menampilkan keadaan memuat', () => {
    vi.mocked(ambilItemTransaksi).mockReturnValue(new Promise(() => {}))
    vi.mocked(ambilVarianDijual).mockReturnValue(new Promise(() => {}))
    render(<DialogEditTransaksi transaksi={transaksi} onSimpan={vi.fn()} onBatal={vi.fn()} />)
    expect(screen.getByText(/memuat data transaksi/i)).toBeTruthy()
  })

  it('menampilkan pesan jika data gagal dimuat', async () => {
    vi.mocked(ambilItemTransaksi).mockRejectedValue(new Error('gagal'))
    vi.mocked(ambilVarianDijual).mockResolvedValue([])
    render(<DialogEditTransaksi transaksi={transaksi} onSimpan={vi.fn()} onBatal={vi.fn()} />)
    expect(await screen.findByText(/gagal memuat data transaksi/i)).toBeTruthy()
  })

  it('menampilkan baris dari transaksi dengan jumlah dan total', async () => {
    await tampilkan()
    expect(screen.getByTestId('jumlah-v1').textContent).toBe('2')
    expect(screen.getByTestId('total-edit').textContent).toMatch(/200\.000/)
  })

  it('membatasi jumlah pada stok saat ini ditambah jumlah semula', async () => {
    await tampilkan()
    const tombol = screen.getByRole('button', { name: 'Tambah jumlah Samba 42 Hitam' })
    for (let i = 0; i < 4; i += 1) fireEvent.click(tombol)
    expect(screen.getByTestId('jumlah-v1').textContent).toBe('3')
  })

  it('menambah barang baru dengan harga saat ini', async () => {
    await tampilkan()
    fireEvent.change(screen.getByLabelText('Tambah barang'), { target: { value: 'v2' } })
    fireEvent.click(screen.getByText('Tambah'))
    expect(screen.getByTestId('jumlah-v2').textContent).toBe('1')
    expect(screen.getByTestId('total-edit').textContent).toMatch(/350\.000/)
  })

  it('menolak simpan jika semua barang dihapus', async () => {
    const { onSimpan } = await tampilkan()
    fireEvent.click(screen.getByRole('button', { name: 'Hapus Samba 42 Hitam' }))
    fireEvent.click(screen.getByText('Simpan Perubahan'))
    expect(screen.getByText(/minimal satu barang/i)).toBeTruthy()
    expect(onSimpan).not.toHaveBeenCalled()
  })

  it('menyimpan isi keranjang yang diubah', async () => {
    const { onSimpan } = await tampilkan()
    fireEvent.click(screen.getByText('Simpan Perubahan'))
    await waitFor(() => expect(onSimpan).toHaveBeenCalledTimes(1))
    expect(onSimpan).toHaveBeenCalledWith({ catatan: null, items: [{ variant_id: 'v1', quantity: 2 }] })
  })

  it('menampilkan pesan database apa adanya jika ditolak', async () => {
    await tampilkan({
      onSimpan: vi.fn().mockRejectedValue({ code: '22023', message: 'Stok tidak cukup untuk Samba 42 / Hitam (tersisa 0)' }),
    })
    fireEvent.click(screen.getByText('Simpan Perubahan'))
    expect(await screen.findByText('Stok tidak cukup untuk Samba 42 / Hitam (tersisa 0)')).toBeTruthy()
  })

  it('menutup dialog saat tombol Escape ditekan', async () => {
    const { onBatal } = await tampilkan()
    fireEvent.keyDown(window, { key: 'Escape' })
    expect(onBatal).toHaveBeenCalled()
  })
})