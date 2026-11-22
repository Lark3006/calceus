import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import GrafikPenjualan from './GrafikPenjualan'

vi.mock('recharts', async () => {
  const React = await import('react')
  const kotak = (nama) =>
    function Kotak({ children, data, dataKey }) {
      return React.createElement(
        'div',
        { 'data-testid': nama, 'data-baris': data ? data.length : undefined, 'data-kunci': dataKey },
        children,
      )
    }
  return {
    ResponsiveContainer: kotak('wadah'),
    BarChart: kotak('diagram'),
    Bar: kotak('batang'),
    XAxis: kotak('sumbu-x'),
    YAxis: kotak('sumbu-y'),
    CartesianGrid: kotak('kisi'),
    Tooltip: kotak('tooltip'),
    Cell: kotak('sel'),
    LineChart: kotak('diagram-garis'),
    Line: kotak('garis'),
  }
})

const data = [
  { hari: '16/11', pendapatan: 100000, transaksi: 1 },
  { hari: '17/11', pendapatan: 300000, transaksi: 2 },
]

describe('GrafikPenjualan', () => {
  it('memberi semua baris data ke diagram', () => {
    render(<GrafikPenjualan data={data} />)
    expect(screen.getByTestId('diagram').getAttribute('data-baris')).toBe('2')
  })

  it('menggambar batang dari pendapatan dan punya label aksesibel', () => {
    render(<GrafikPenjualan data={data} />)
    expect(screen.getByTestId('batang').getAttribute('data-kunci')).toBe('pendapatan')
    expect(screen.getByRole('img', { name: /grafik pendapatan per hari/i })).toBeTruthy()
  })

  it('memakai grafik garis untuk rentang panjang', () => {
    render(<GrafikPenjualan data={data} jenis="garis" />)
    expect(screen.getByTestId('garis').getAttribute('data-kunci')).toBe('pendapatan')
    expect(screen.queryByTestId('batang')).toBeNull()
  })
})
