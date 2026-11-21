import { describe, it, expect, vi } from 'vitest'
import {
  adaStok,
  daftarPilihan,
  daftarUkuran,
  petakanKatalog,
  ringkasUkuran,
  saringKatalog,
  urutkanKatalog,
  urutkanVarian,
} from './katalog'

const samba = {
  id: '1',
  nama: 'Samba OG',
  merek: 'Adidas',
  kategori: 'Sneakers',
  harga: 1500000,
  dibuat: '2026-11-10T00:00:00Z',
  varian: [
    { id: 'a', ukuran: '42', tersedia: true },
    { id: 'b', ukuran: '43', tersedia: false },
  ],
}
const gazelle = {
  id: '2',
  nama: 'Gazelle',
  merek: 'Adidas',
  kategori: 'Sneakers',
  harga: 1200000,
  dibuat: '2026-11-15T00:00:00Z',
  varian: [{ id: 'c', ukuran: '40', tersedia: true }],
}
const oxford = {
  id: '3',
  nama: 'Oxford Kulit',
  merek: 'Brodo',
  kategori: 'Formal',
  harga: 900000,
  dibuat: '2026-11-18T00:00:00Z',
  varian: [{ id: 'd', ukuran: '42', tersedia: true }],
}
const semua = [samba, gazelle, oxford]

describe('saringKatalog', () => {
  it('mencari berdasarkan nama tanpa membedakan huruf besar kecil', () => {
    expect(saringKatalog(semua, { kata: '  SAMBA ' })).toEqual([samba])
  })

  it('mencari berdasarkan merek lewat kata kunci', () => {
    expect(saringKatalog(semua, { kata: 'brodo' })).toEqual([oxford])
  })

  it('menyaring berdasarkan kategori', () => {
    expect(saringKatalog(semua, { kategori: 'Sneakers' })).toEqual([samba, gazelle])
  })

  it('menyaring berdasarkan ukuran yang masih tersedia', () => {
    expect(saringKatalog(semua, { ukuran: '42' })).toEqual([samba, oxford])
    expect(saringKatalog(semua, { ukuran: '43' })).toEqual([])
  })

  it('menyaring berdasarkan rentang harga dengan batas bawah termasuk', () => {
    expect(saringKatalog(semua, { harga: 'murah' })).toEqual([])
    expect(saringKatalog(semua, { harga: 'menengah' })).toEqual([oxford])
    expect(saringKatalog(semua, { harga: 'atas' })).toEqual([gazelle])
    expect(saringKatalog(semua, { harga: 'premium' })).toEqual([samba])
  })

  it('mengembalikan semua produk jika tanpa kriteria', () => {
    expect(saringKatalog(semua)).toEqual(semua)
    expect(saringKatalog(semua, { kata: '   ', harga: 'semua' })).toEqual(semua)
  })
})

describe('urutkanKatalog', () => {
  it('mengurutkan dari yang terbaru', () => {
    expect(urutkanKatalog(semua, 'terbaru').map((p) => p.nama)).toEqual(['Oxford Kulit', 'Gazelle', 'Samba OG'])
  })

  it('mengurutkan dari harga terendah', () => {
    expect(urutkanKatalog(semua, 'termurah').map((p) => p.nama)).toEqual(['Oxford Kulit', 'Gazelle', 'Samba OG'])
  })

  it('mengurutkan dari harga tertinggi', () => {
    expect(urutkanKatalog(semua, 'termahal').map((p) => p.nama)).toEqual(['Samba OG', 'Gazelle', 'Oxford Kulit'])
  })

  it('tidak mengubah susunan daftar aslinya', () => {
    urutkanKatalog(semua, 'termahal')
    expect(semua.map((p) => p.nama)).toEqual(['Samba OG', 'Gazelle', 'Oxford Kulit'])
  })
})

describe('daftar pilihan dan ukuran', () => {
  it('mengambil nilai unik yang terurut dan mengabaikan yang kosong', () => {
    const daftar = [...semua, { ...samba, id: '4', kategori: null }]
    expect(daftarPilihan(daftar, 'kategori')).toEqual(['Formal', 'Sneakers'])
  })

  it('menampilkan ukuran tersedia pada satu produk, terurut numerik', () => {
    const varian = [
      { ukuran: '42', tersedia: true },
      { ukuran: '9', tersedia: true },
      { ukuran: '40', tersedia: false },
      { ukuran: '42', tersedia: true },
      { ukuran: '10', tersedia: true },
    ]
    expect(ringkasUkuran(varian)).toEqual(['9', '10', '42'])
  })

  it('menangani daftar varian yang kosong', () => {
    expect(ringkasUkuran(undefined)).toEqual([])
  })

  it('mengumpulkan ukuran tersedia dari semua produk', () => {
    expect(daftarUkuran(semua)).toEqual(['40', '42'])
  })

  it('mengurutkan varian berdasarkan ukuran lalu warna', () => {
    const varian = [
      { ukuran: '42', warna: 'Putih' },
      { ukuran: '9', warna: 'Hitam' },
      { ukuran: '42', warna: 'Hitam' },
    ]
    expect(urutkanVarian(varian).map((v) => `${v.ukuran} ${v.warna}`)).toEqual(['9 Hitam', '42 Hitam', '42 Putih'])
  })

  it('adaStok benar jika ada minimal satu varian tersedia', () => {
    expect(adaStok({ varian: [{ tersedia: false }, { tersedia: true }] })).toBe(true)
    expect(adaStok({ varian: [{ tersedia: false }] })).toBe(false)
    expect(adaStok({ varian: [] })).toBe(false)
  })
})

describe('petakanKatalog', () => {
  const produkRows = [
    {
      id: 'p1',
      product_name: 'Samba OG',
      description: 'Klasik',
      sale_price: '1500000.00',
      image_url: null,
      category_name: 'Sneakers',
      brand_name: 'Adidas',
      in_stock: true,
      created_at: '2026-11-10T00:00:00Z',
    },
  ]
  const varianRows = [
    { id: 'v1', product_id: 'p1', size: '42', color: 'Hitam', in_stock: true },
    { id: 'v2', product_id: 'p1', size: '43', color: 'Putih', in_stock: false },
    { id: 'v3', product_id: 'p-lain', size: '40', color: 'Biru', in_stock: true },
  ]

  it('memetakan kolom view dan mengelompokkan varian per produk', () => {
    expect(petakanKatalog(produkRows, varianRows)).toEqual([
      {
        id: 'p1',
        nama: 'Samba OG',
        harga: 1500000,
        kategori: 'Sneakers',
        merek: 'Adidas',
        gambar: null,
        deskripsi: 'Klasik',
        dibuat: '2026-11-10T00:00:00Z',
        diunggulkan: null,
        varian: [
          { id: 'v1', ukuran: '42', warna: 'Hitam', tersedia: true },
          { id: 'v2', ukuran: '43', warna: 'Putih', tersedia: false },
        ],
      },
    ])
  })

  it('memberi daftar varian kosong untuk produk tanpa varian', () => {
    expect(petakanKatalog(produkRows, [])[0].varian).toEqual([])
  })

  it('mengubah alamat gambar hanya jika ada', () => {
    const ubah = vi.fn((nilai) => `publik/${nilai}`)
    const hasil = petakanKatalog(
      [{ ...produkRows[0], image_url: 'a.jpg' }, { ...produkRows[0], id: 'p2' }],
      [],
      ubah,
    )
    expect(hasil[0].gambar).toBe('publik/a.jpg')
    expect(hasil[1].gambar).toBeNull()
    expect(ubah).toHaveBeenCalledTimes(1)
  })
})