import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import DialogVarian from './DialogVarian'
import { ambilVarian, buatVarian, ubahVarian, hapusVarian } from '../lib/produkApi'

vi.mock('../lib/produkApi', () => ({
  ambilVarian: vi.fn(),
  buatVarian: vi.fn(),
  ubahVarian: vi.fn(),
  hapusVarian: vi.fn(),
}))

const produk = { id: 'p1', product_name: 'Samba' }
const varian = (id, ukuran, warna, stok, minimum) => ({
  id,
  size: ukuran,
  color: warna,
  stock_quantity: stok,
  minimum_stock: minimum,
})

function tampilkan() {
  const onTutup = vi.fn()
  const onBerubah = vi.fn()
  render(<DialogVarian produk={produk} onTutup={onTutup} onBerubah={onBerubah} />)
  return { onTutup, onBerubah }
}

function isiBaru(ukuran, warna, minimum = '0') {
  fireEvent.change(screen.getByLabelText('Ukuran'), { target: { value: ukuran } })
  fireEvent.change(screen.getByLabelText('Warna'), { target: { value: warna } })
  fireEvent.change(screen.getByLabelText('Batas minimum'), { target: { value: minimum } })
}

describe('DialogVarian', () => {
  beforeEach(() => {
    vi.resetAllMocks()
  })

  it('menampilkan keadaan memuat', () => {
    vi.mocked(ambilVarian).mockReturnValue(new Promise(() => {}))
    tampilkan()
    expect(screen.getByText(/memuat varian/i)).toBeTruthy()
  })

  it('menampilkan pesan jika belum ada varian', async () => {
    vi.mocked(ambilVarian).mockResolvedValue([])
    tampilkan()
    expect(await screen.findByText(/belum ada varian/i)).toBeTruthy()
  })

  it('menampilkan varian dengan stok dan penanda menipis', async () => {
    vi.mocked(ambilVarian).mockResolvedValue([varian('v1', '42', 'Hitam', 1, 2)])
    tampilkan()
    expect(await screen.findByText('Hitam')).toBeTruthy()
    expect(screen.getByText('Menipis')).toBeTruthy()
  })

  it('menolak isian kosong tanpa memanggil database', async () => {
    vi.mocked(ambilVarian).mockResolvedValue([])
    tampilkan()
    await screen.findByText(/belum ada varian/i)
    isiBaru('', '')
    fireEvent.click(screen.getByText('Tambah varian'))
    expect(screen.getByText('Ukuran wajib diisi.')).toBeTruthy()
    expect(screen.getByText('Warna wajib diisi.')).toBeTruthy()
    expect(buatVarian).not.toHaveBeenCalled()
  })

  it('menambah varian lalu memuat ulang daftar', async () => {
    vi.mocked(ambilVarian).mockResolvedValue([])
    vi.mocked(buatVarian).mockResolvedValue({ id: 'baru' })
    const { onBerubah } = tampilkan()
    await screen.findByText(/belum ada varian/i)

    isiBaru('42', 'Hitam', '2')
    fireEvent.click(screen.getByText('Tambah varian'))

    await waitFor(() =>
      expect(buatVarian).toHaveBeenCalledWith('p1', { size: '42', color: 'Hitam', minimum_stock: 2 }),
    )
    await waitFor(() => expect(ambilVarian).toHaveBeenCalledTimes(2))
    expect(onBerubah).toHaveBeenCalled()
  })

  it('menampilkan pesan jika database menolak varian kembar', async () => {
    vi.mocked(ambilVarian).mockResolvedValue([])
    vi.mocked(buatVarian).mockRejectedValue({ code: '23505' })
    tampilkan()
    await screen.findByText(/belum ada varian/i)

    isiBaru('42', 'Hitam')
    fireEvent.click(screen.getByText('Tambah varian'))
    expect(await screen.findByText(/ukuran dan warna itu sudah ada/i)).toBeTruthy()
  })

  it('menolak varian kembar tanpa membedakan huruf besar kecil', async () => {
    vi.mocked(ambilVarian).mockResolvedValue([varian('v1', '42', 'Hitam', 0, 2)])
    tampilkan()
    await screen.findByText('Hitam')

    isiBaru('42', 'hitam')
    fireEvent.click(screen.getByText('Tambah varian'))
    expect(screen.getByText(/ukuran dan warna itu sudah ada/i)).toBeTruthy()
    expect(buatVarian).not.toHaveBeenCalled()
  })

  it('mengubah batas minimum varian', async () => {
    vi.mocked(ambilVarian).mockResolvedValue([varian('v1', '42', 'Hitam', 0, 2)])
    vi.mocked(ubahVarian).mockResolvedValue({ id: 'v1' })
    tampilkan()

    fireEvent.click(await screen.findByText('Ubah'))
    fireEvent.change(screen.getByLabelText('Batas minimum (ubah)'), { target: { value: '3' } })
    fireEvent.click(screen.getByText('Simpan perubahan'))

    await waitFor(() =>
      expect(ubahVarian).toHaveBeenCalledWith('v1', { size: '42', color: 'Hitam', minimum_stock: 3 }),
    )
  })

  it('menghapus varian hanya setelah konfirmasi', async () => {
    vi.mocked(ambilVarian).mockResolvedValue([varian('v1', '42', 'Hitam', 0, 0)])
    vi.mocked(hapusVarian).mockResolvedValue({ id: 'v1' })
    tampilkan()

    fireEvent.click(await screen.findByText('Hapus'))
    expect(hapusVarian).not.toHaveBeenCalled()
    fireEvent.click(screen.getByText('Ya, hapus'))
    await waitFor(() => expect(hapusVarian).toHaveBeenCalledWith('v1'))
  })

  it('menampilkan pesan jika varian yang punya riwayat ditolak dihapus', async () => {
    vi.mocked(ambilVarian).mockResolvedValue([varian('v1', '42', 'Hitam', 5, 0)])
    vi.mocked(hapusVarian).mockRejectedValue({ code: '23503' })
    tampilkan()

    fireEvent.click(await screen.findByText('Hapus'))
    fireEvent.click(screen.getByText('Ya, hapus'))
    expect(await screen.findByText(/sudah punya riwayat/i)).toBeTruthy()
  })

  it('menutup dialog saat tombol Escape ditekan', async () => {
    vi.mocked(ambilVarian).mockResolvedValue([])
    const { onTutup } = tampilkan()
    await screen.findByText(/belum ada varian/i)
    fireEvent.keyDown(window, { key: 'Escape' })
    expect(onTutup).toHaveBeenCalled()
  })
})