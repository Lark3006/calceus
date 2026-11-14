import { describe, it, expect } from 'vitest'
import {
  JUMLAH_MAKS,
  parseJumlah,
  tanggalLokal,
  tanggalKeIso,
  validasiPenerimaan,
  siapkanItem,
  ringkasPenerimaan,
  labelVarian,
  urutkanOpsiVarian,
} from './barangMasuk'

const sekarang = new Date(2026, 10, 13, 12, 0)
const baris1 = { id: 1, variant_id: 'v1', quantity: '5' }

describe('parseJumlah', () => {
  it('menerima bilangan bulat dari 1 sampai batas', () => {
    expect(parseJumlah('1')).toBe(1)
    expect(parseJumlah(' 5 ')).toBe(5)
    expect(parseJumlah(String(JUMLAH_MAKS))).toBe(JUMLAH_MAKS)
  })

  it('menolak nol, negatif, desimal, huruf, kosong, dan di atas batas', () => {
    for (const nilai of ['0', '-1', '1.5', 'abc', '', null, String(JUMLAH_MAKS + 1)]) {
      expect(parseJumlah(nilai)).toBeNull()
    }
  })
})

describe('tanggal', () => {
  it('memformat tanggal lokal untuk input datetime-local', () => {
    expect(tanggalLokal(new Date(2026, 10, 13, 9, 5))).toBe('2026-11-13T09:05')
  })

  it('mengembalikan null untuk tanggal kosong atau tidak valid', () => {
    expect(tanggalKeIso('')).toBeNull()
    expect(tanggalKeIso('bukan-tanggal')).toBeNull()
  })

  it('mengubah tanggal lokal menjadi ISO', () => {
    expect(tanggalKeIso('2026-11-13T09:05')).toBe(new Date('2026-11-13T09:05').toISOString())
  })
})

describe('validasiPenerimaan', () => {
  it('lolos untuk isian yang benar', () => {
    const hasil = validasiPenerimaan({ tanggal: tanggalLokal(sekarang), baris: [baris1] }, sekarang)
    expect(hasil.valid).toBe(true)
  })

  it('menolak jika tidak ada baris', () => {
    const hasil = validasiPenerimaan({ tanggal: '', baris: [] }, sekarang)
    expect(hasil.valid).toBe(false)
    expect(hasil.galat.umum).toBeTruthy()
  })

  it('menolak varian yang sama di dua baris', () => {
    const hasil = validasiPenerimaan(
      { tanggal: '', baris: [baris1, { id: 2, variant_id: 'v1', quantity: '2' }] },
      sekarang,
    )
    expect(hasil.galatBaris[2].variant_id).toBeTruthy()
    expect(hasil.galatBaris[1]).toBeUndefined()
  })

  it('menolak jumlah yang tidak valid', () => {
    const hasil = validasiPenerimaan(
      { tanggal: '', baris: [{ id: 1, variant_id: 'v1', quantity: '0' }] },
      sekarang,
    )
    expect(hasil.galatBaris[1].quantity).toBeTruthy()
  })

  it('menolak tanggal lebih dari 1 hari ke depan', () => {
    const jauh = tanggalLokal(new Date(sekarang.getTime() + 2 * 24 * 60 * 60 * 1000))
    expect(validasiPenerimaan({ tanggal: jauh, baris: [baris1] }, sekarang).galat.tanggal).toBeTruthy()
  })

  it('menerima tanggal yang masih dalam batas 1 hari', () => {
    const dekat = tanggalLokal(new Date(sekarang.getTime() + 12 * 60 * 60 * 1000))
    expect(validasiPenerimaan({ tanggal: dekat, baris: [baris1] }, sekarang).valid).toBe(true)
  })

  it('menolak teks tanggal yang tidak valid', () => {
    expect(validasiPenerimaan({ tanggal: 'bukan-tanggal', baris: [baris1] }, sekarang).galat.tanggal).toBeTruthy()
  })
})

describe('siapkanItem dan ringkasan', () => {
  it('mengubah baris menjadi item dengan jumlah angka', () => {
    expect(siapkanItem([baris1])).toEqual([{ variant_id: 'v1', quantity: 5 }])
  })

  it('meringkas jumlah baris dan total pasang', () => {
    const penerimaan = { goods_receipt_items: [{ quantity: 5 }, { quantity: 3 }] }
    expect(ringkasPenerimaan(penerimaan)).toEqual({ jumlahBaris: 2, totalPasang: 8 })
  })

  it('meringkas penerimaan tanpa item', () => {
    expect(ringkasPenerimaan({})).toEqual({ jumlahBaris: 0, totalPasang: 0 })
  })
})

describe('opsi varian', () => {
  it('menyusun label varian', () => {
    expect(labelVarian({ size: '42', color: 'Hitam', products: { product_name: 'Samba' } })).toBe(
      'Samba — 42 / Hitam',
    )
  })

  it('mengurutkan berdasarkan produk lalu ukuran numerik', () => {
    const hasil = urutkanOpsiVarian([
      { size: '42', color: 'A', products: { product_name: 'Samba' } },
      { size: '8', color: 'A', products: { product_name: 'Samba' } },
      { size: '40', color: 'A', products: { product_name: 'Air Force' } },
    ])
    expect(hasil.map((v) => `${v.products.product_name} ${v.size}`)).toEqual([
      'Air Force 40',
      'Samba 8',
      'Samba 42',
    ])
  })
})