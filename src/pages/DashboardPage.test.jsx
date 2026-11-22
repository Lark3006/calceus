import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render as renderAsli, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import DashboardPage from './DashboardPage'
import { ambilRingkasan, ambilPenjualanHarian, ambilProdukTerlaris } from '../lib/laporanApi'
import { ambilStokMenipis, ambilTransaksiTerbaru } from '../lib/dashboardApi'
import { useAuth } from '../hooks/useAuth'

vi.mock('../lib/laporanApi', () => ({
  ambilRingkasan: vi.fn(),
  ambilPenjualanHarian: vi.fn(),
  ambilProdukTerlaris: vi.fn(),
  ambilTransaksiPeriode: vi.fn(),
}))
vi.mock('../lib/dashboardApi', () => ({
  ambilStokMenipis: vi.fn(),
  ambilTransaksiTerbaru: vi.fn(),
}))
vi.mock('../hooks/useAuth', () => ({ useAuth: vi.fn() }))

const render = (ui) => renderAsli(<MemoryRouter>{ui}</MemoryRouter>)
vi.mock('../components/GrafikPenjualan', async () => {
      const React = await import('react')
      return {
        default: ({ data }) => React.createElement('div', { 'data-testid': 'grafik', 'data-baris': data.length }),
      }
    })

const menipis = [
  {
    variant_id: 'v1',
    product_name: 'Gazelle',
    size: '42',
    color: 'Hitam',
    stock_quantity: 1,
    minimum_stock: 2,
    total_low: 3,
  },
]

describe('DashboardPage', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    vi.mocked(useAuth).mockReturnValue({ profile: { full_name: 'Budi', role: 'owner', is_active: true } })
    vi.mocked(ambilRingkasan).mockResolvedValue({ total_sales: '400000.00', transaction_count: 2, units_sold: 4 })
    vi.mocked(ambilPenjualanHarian).mockResolvedValue([
      { day: '2026-11-17', total_sales: '400000.00', transaction_count: 2 },
    ])
    vi.mocked(ambilProdukTerlaris).mockResolvedValue([
      { product_id: 'p1', product_name: 'Samba', units_sold: 4, total_sales: '400000.00' },
    ])
    vi.mocked(ambilStokMenipis).mockResolvedValue(menipis)
    vi.mocked(ambilTransaksiTerbaru).mockResolvedValue([
      {
        id: 't1',
        transaction_number: 'TRX-1',
        transaction_date: '2026-11-17T02:00:00Z',
        payment_method: 'qris',
        total_amount: 300000,
        status: 'completed',
      },
      {
        id: 't2',
        transaction_number: 'TRX-2',
        transaction_date: '2026-11-17T03:00:00Z',
        payment_method: 'cash',
        total_amount: 100000,
        status: 'cancelled',
      },
    ])
  })

  it('menampilkan keadaan memuat', () => {
    vi.mocked(ambilRingkasan).mockReturnValue(new Promise(() => {}))
    render(<DashboardPage />)
    expect(screen.getByText(/memuat dashboard/i)).toBeTruthy()
  })

  it('menampilkan sapaan dan kartu ringkasan hari ini', async () => {
    render(<DashboardPage />)
    expect((await screen.findByTestId('kartu-pendapatan-hari-ini')).textContent).toMatch(/400\.000/)
    expect(screen.getByTestId('kartu-transaksi-hari-ini').textContent).toBe('2')
    expect(screen.getByTestId('kartu-unit-hari-ini').textContent).toBe('4')
    expect(screen.getByTestId('kartu-menipis').textContent).toBe('3')
    expect(screen.getByText(/selamat datang, budi/i)).toBeTruthy()
  })

  it('menampilkan peringatan stok minimum dan jumlah yang tidak tertampil', async () => {
    render(<DashboardPage />)
    expect(await screen.findByText('Gazelle')).toBeTruthy()
    expect(screen.getByText('42 / Hitam')).toBeTruthy()
    expect(screen.getByText('stok 1 (minimum 2)')).toBeTruthy()
    expect(screen.getByText(/menampilkan 1 dari 3 varian/i)).toBeTruthy()
  })

  it('menampilkan pesan jika semua stok aman', async () => {
    vi.mocked(ambilStokMenipis).mockResolvedValue([])
    render(<DashboardPage />)
    expect(await screen.findByText('Semua stok di atas batas minimum.')).toBeTruthy()
    expect(screen.getByTestId('kartu-menipis').textContent).toBe('0')
  })

  it('menampilkan produk terlaris', async () => {
    render(<DashboardPage />)
    expect(await screen.findByText('Samba')).toBeTruthy()
    expect(screen.getByText('4 pasang')).toBeTruthy()
  })

  it('menampilkan transaksi terbaru dengan statusnya', async () => {
    render(<DashboardPage />)
    expect(await screen.findByText('TRX-1')).toBeTruthy()
    expect(screen.getByText('TRX-2')).toBeTruthy()
    expect(screen.getByText('Selesai')).toBeTruthy()
    expect(screen.getByText('Dibatalkan')).toBeTruthy()
  })

  it('menampilkan galat dan memuat ulang saat Coba lagi diklik', async () => {
    vi.mocked(ambilStokMenipis).mockRejectedValueOnce(new Error('gagal'))
    render(<DashboardPage />)
    expect(await screen.findByText(/gagal memuat dashboard/i)).toBeTruthy()

    fireEvent.click(screen.getByText('Coba lagi'))
    expect((await screen.findByTestId('kartu-transaksi-hari-ini')).textContent).toBe('2')
  })

    it('menampilkan grafik penjualan per hari', async () => {
    render(<DashboardPage />)
    expect((await screen.findByTestId('grafik')).getAttribute('data-baris')).toBe('1')
  })

  it('membandingkan penjualan hari ini dengan kemarin', async () => {
    vi.mocked(ambilRingkasan)
      .mockResolvedValueOnce({ total_sales: '400000.00', transaction_count: 2, units_sold: 4 })
      .mockResolvedValueOnce({ total_sales: '200000.00', transaction_count: 2, units_sold: 2 })
    render(<DashboardPage />)
    expect(await screen.findByText('↑ 100% dari kemarin')).toBeTruthy()
    expect(screen.getByText('Sama dengan kemarin')).toBeTruthy()
  })

  it('kartu stok menipis menuju Manajemen Stok untuk Owner', async () => {
    render(<DashboardPage />)
    const kartu = (await screen.findByTestId('kartu-menipis')).closest('a')
    expect(kartu.getAttribute('href')).toBe('/stok?menipis=1')
  })

  it('kartu tidak menjadi tautan jika pegawai tidak punya akses halaman tujuan', async () => {
    vi.mocked(useAuth).mockReturnValue({
      profile: { full_name: 'Sari', role: 'employee', is_active: true },
      permissionKeys: ['dashboard'],
    })
    render(<DashboardPage />)
    expect((await screen.findByTestId('kartu-menipis')).closest('a')).toBeNull()
    expect(screen.queryByText('Lihat semua')).toBeNull()
  })

  it('tidak menampilkan judul grafik dua kali', async () => {
    render(<DashboardPage />)
    expect(await screen.findAllByText('Penjualan 7 hari terakhir')).toHaveLength(1)
  })
})
