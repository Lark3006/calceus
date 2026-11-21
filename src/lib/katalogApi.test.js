import { describe, it, expect, vi, beforeEach } from 'vitest'
import { ambilKatalog, ambilUnggulan } from './katalogApi'

const { pembangun, dari } = vi.hoisted(() => {
  const pembangun = { select: vi.fn(), not: vi.fn(), order: vi.fn(), limit: vi.fn(), range: vi.fn() }
  return { pembangun, dari: vi.fn(() => pembangun) }
})

vi.mock('./supabaseClient', () => ({ supabase: { from: dari, storage: { from: vi.fn() } } }))

// Kolom yang benar-benar ada di view catalog_products dan catalog_variants
const KOLOM_VIEW = [
  'id',
  'product_name',
  'description',
  'sale_price',
  'image_url',
  'category_name',
  'brand_name',
  'in_stock',
  'created_at',
  'featured_at',
  'product_id',
  'size',
  'color',
]
const kolomDari = (teks) => teks.split(',').map((k) => k.trim())

describe('katalogApi: nama kolom', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    for (const nama of ['select', 'not', 'order']) pembangun[nama].mockReturnValue(pembangun)
    pembangun.limit.mockResolvedValue({ data: [], error: null })
    pembangun.range.mockResolvedValue({ data: [], error: null })
  })

  it('ambilUnggulan hanya memilih kolom view dan menyaring featured_at', async () => {
    await ambilUnggulan()
    expect(dari).toHaveBeenCalledWith('catalog_products')
    const kolom = kolomDari(pembangun.select.mock.calls[0][0])
    expect(kolom).toContain('featured_at')
    kolom.forEach((k) => expect(KOLOM_VIEW).toContain(k))
    expect(pembangun.not).toHaveBeenCalledWith('featured_at', 'is', null)
  })

  it('ambilKatalog hanya memilih kolom view pada produk dan varian', async () => {
    await ambilKatalog()
    const semua = pembangun.select.mock.calls.flatMap(([teks]) => kolomDari(teks))
    expect(semua).toContain('featured_at')
    semua.forEach((k) => expect(KOLOM_VIEW).toContain(k))
  })
})