import { describe, it, expect, vi } from 'vitest'
import { gabungInfoToko } from './useInfoToko'

vi.mock('../lib/pengaturanApi', () => ({ ambilInfoToko: vi.fn() }))
vi.mock('../config/toko', () => ({ TOKO: { nama: 'CALCEUS' } }))

const dasar = { nama: 'CALCEUS', alamat: 'Alamat config', telepon: '', email: '', jamBuka: '', mediaSosial: [] }

describe('gabungInfoToko', () => {
  it('memakai config jika database belum punya data', () => {
    expect(gabungInfoToko(dasar, null)).toBe(dasar)
  })

  it('memakai data database jika ada, termasuk kolom yang dikosongkan Owner', () => {
    const hasil = gabungInfoToko(dasar, {
      address: '',
      phone: '0812',
      email: 'a@b.id',
      opening_hours: '10.00–21.00',
      social_links: [{ nama: 'Instagram', url: 'https://instagram.com/x' }],
    })
    expect(hasil.nama).toBe('CALCEUS')
    expect(hasil.alamat).toBe('')
    expect(hasil.telepon).toBe('0812')
    expect(hasil.jamBuka).toBe('10.00–21.00')
    expect(hasil.mediaSosial).toHaveLength(1)
  })
})