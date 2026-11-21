import { describe, it, expect } from 'vitest'
import {
  labelMetode,
  tambahKeKeranjang,
  ubahJumlah,
  hapusDariKeranjang,
  hitungTotal,
  siapkanItemPenjualan,
  validasiKeranjang,
  susunDaftarProduk,
  saringProduk,
  validasiEditKeranjang,
  bolehUbahTransaksi,
  bacaNominal,
  validasiUangDiterima,
  opsiUangCepat,
  susunBarisEdit,
  validasiAlasanBatal,
  ALASAN_BATAL_MAKS,
} from './kasir'

const produk = { id: 'p1', nama: 'Samba', merek: 'Adidas', harga: 100000 }
const varian = { id: 'v1', size: '42', color: 'Hitam', stok: 3 }
const baris = (jumlah, stok = 3, harga = 100000) => ({
  variant_id: 'v1',
  nama: 'Samba',
  ukuran: '42',
  warna: 'Hitam',
  harga,
  stok,
  jumlah,
})

describe('keranjang', () => {
  it('menambah baris baru dengan jumlah 1', () => {
    expect(tambahKeKeranjang([], produk, varian)).toEqual([baris(1)])
  })

  it('menaikkan jumlah jika varian sudah ada', () => {
    const hasil = tambahKeKeranjang(tambahKeKeranjang([], produk, varian), produk, varian)
    expect(hasil).toEqual([baris(2)])
  })

  it('tidak melebihi stok', () => {
    const satu = { ...varian, stok: 1 }
    const hasil = tambahKeKeranjang(tambahKeKeranjang([], produk, satu), produk, satu)
    expect(hasil[0].jumlah).toBe(1)
  })

  it('mengabaikan varian tanpa stok', () => {
    expect(tambahKeKeranjang([], produk, { ...varian, stok: 0 })).toEqual([])
  })

  it('menaikkan jumlah dengan batas stok', () => {
    const naik = ubahJumlah([baris(2)], 'v1', 1)
    expect(naik[0].jumlah).toBe(3)
    expect(ubahJumlah(naik, 'v1', 1)[0].jumlah).toBe(3)
  })

  it('menurunkan jumlah sampai baris hilang', () => {
    expect(ubahJumlah([baris(1)], 'v1', -1)).toEqual([])
  })

  it('menghapus baris', () => {
    expect(hapusDariKeranjang([baris(1)], 'v1')).toEqual([])
  })

  it('menghitung total', () => {
    const keranjang = [baris(2), { ...baris(1, 3, 150000), variant_id: 'v2' }]
    expect(hitungTotal(keranjang)).toBe(350000)
  })

  it('menyiapkan item untuk fungsi database', () => {
    expect(siapkanItemPenjualan([baris(2)])).toEqual([{ variant_id: 'v1', quantity: 2 }])
  })
})

describe('validasiKeranjang', () => {
  it('menolak keranjang kosong dan metode kosong', () => {
    const hasil = validasiKeranjang({ keranjang: [], metode: '' })
    expect(hasil.keranjang).toBeTruthy()
    expect(hasil.metode).toBeTruthy()
  })

  it('lolos untuk keranjang dan metode yang benar', () => {
    expect(validasiKeranjang({ keranjang: [baris(1)], metode: 'cash' })).toEqual({})
  })
})

describe('daftar produk', () => {
  const samba = {
    id: 'p1',
    product_name: 'Samba',
    sale_price: '100000.00',
    is_active: true,
    brands: { brand_name: 'Adidas' },
  }

  it('mengelompokkan varian berstok per produk aktif dengan urutan ukuran numerik', () => {
    const hasil = susunDaftarProduk([
      { id: 'v2', size: '43', color: 'Putih', stock_quantity: 2, products: samba },
      { id: 'v1', size: '8', color: 'Hitam', stock_quantity: 1, products: samba },
      { id: 'v3', size: '44', color: 'Hitam', stock_quantity: 0, products: samba },
      {
        id: 'v4',
        size: '40',
        color: 'Hitam',
        stock_quantity: 5,
        products: { id: 'p2', product_name: 'Air Force', sale_price: 150000, is_active: false, brands: null },
      },
    ])
    expect(hasil).toHaveLength(1)
    expect(hasil[0].harga).toBe(100000)
    expect(hasil[0].varian.map((v) => v.id)).toEqual(['v1', 'v2'])
  })

  it('menyaring produk berdasarkan nama atau merek', () => {
    const daftar = [
      { id: 'p1', nama: 'Samba', merek: 'Adidas', harga: 1, varian: [] },
      { id: 'p2', nama: 'Air Force', merek: 'Nike', harga: 1, varian: [] },
    ]
    expect(saringProduk(daftar, 'nike').map((p) => p.id)).toEqual(['p2'])
    expect(saringProduk(daftar, '')).toHaveLength(2)
  })
})

describe('labelMetode', () => {
  it('memberi label untuk metode pembayaran', () => {
    expect(labelMetode('cash')).toBe('Tunai')
    expect(labelMetode('bank_transfer')).toBe('Transfer bank')
    expect(labelMetode('qris')).toBe('QRIS')
    expect(labelMetode('lain')).toBe('-')
  })
})

describe('validasiEditKeranjang', () => {
  it('menolak keranjang kosong dengan petunjuk membatalkan', () => {
    expect(validasiEditKeranjang({ keranjang: [] }).keranjang).toMatch(/minimal satu barang/i)
  })

  it('menolak jumlah di atas batas stok', () => {
    expect(validasiEditKeranjang({ keranjang: [baris(5, 3)] }).keranjang).toBeTruthy()
  })

  it('lolos untuk keranjang yang benar', () => {
    expect(validasiEditKeranjang({ keranjang: [baris(2, 3)] })).toEqual({})
  })
})

describe('susunBarisEdit', () => {
  it('mengubah item menjadi baris dengan batas stok ditambah jumlah semula', () => {
    const hasil = susunBarisEdit([
      {
        variant_id: 'v1',
        quantity: 2,
        unit_price: '100000.00',
        product_variants: { size: '42', color: 'Hitam', stock_quantity: 3, products: { product_name: 'Samba' } },
      },
    ])
    expect(hasil).toEqual([
      { variant_id: 'v1', nama: 'Samba', ukuran: '42', warna: 'Hitam', harga: 100000, stok: 5, jumlah: 2 },
    ])
  })

  it('menangani daftar kosong', () => {
    expect(susunBarisEdit(undefined)).toEqual([])
  })
})

describe('validasiAlasanBatal', () => {
  it('menolak alasan kosong', () => {
    expect(validasiAlasanBatal('   ')).toBeTruthy()
  })

  it('menolak alasan terlalu panjang', () => {
    expect(validasiAlasanBatal('a'.repeat(ALASAN_BATAL_MAKS + 1))).toBeTruthy()
  })

  it('menerima alasan yang wajar', () => {
    expect(validasiAlasanBatal('salah input')).toBeNull()
  })
})

describe('bolehUbahTransaksi', () => {
  const sekarang = new Date('2026-11-22T05:00:00Z') // 12.00 WIB
  const trx = { status: 'completed', created_by: 'e1', transaction_date: '2026-11-22T01:00:00Z' }
  const pegawai = { id: 'e1', role: 'employee' }

  it('Owner boleh mengedit semua transaksi yang selesai', () => {
    expect(bolehUbahTransaksi({ ...trx, created_by: 'x' }, { id: 'o1', role: 'owner' }, sekarang)).toBe(true)
  })

  it('pegawai boleh mengedit transaksinya sendiri di hari yang sama', () => {
    expect(bolehUbahTransaksi(trx, pegawai, sekarang)).toBe(true)
  })

  it('pegawai tidak boleh mengedit transaksi orang lain', () => {
    expect(bolehUbahTransaksi({ ...trx, created_by: 'e2' }, pegawai, sekarang)).toBe(false)
  })

  it('pegawai tidak boleh mengedit transaksi kemarin (WIB)', () => {
    // 21 Nov 23.00 WIB = 21 Nov 16.00 UTC
    expect(bolehUbahTransaksi({ ...trx, transaction_date: '2026-11-21T16:00:00Z' }, pegawai, sekarang)).toBe(false)
  })

  it('transaksi yang dibatalkan tidak bisa diedit', () => {
    expect(bolehUbahTransaksi({ ...trx, status: 'cancelled' }, { id: 'o1', role: 'owner' }, sekarang)).toBe(false)
  })
})

describe('uang diterima dan kembalian', () => {
  it('membaca nominal yang ditulis dengan titik atau spasi', () => {
    expect(bacaNominal('150.000')).toBe(150000)
    expect(bacaNominal(' 75 000 ')).toBe(75000)
    expect(bacaNominal('')).toBeNull()
  })

  it('memvalidasi uang diterima terhadap total', () => {
    expect(validasiUangDiterima(100000, null)).toBe('Isi uang yang diterima.')
    expect(validasiUangDiterima(100000, 90000)).toBe('Uang diterima kurang dari total.')
    expect(validasiUangDiterima(100000, 100000)).toBeNull()
  })

  it('menyusun pilihan uang cepat tanpa duplikat', () => {
    expect(opsiUangCepat(699000)).toEqual([699000, 700000])
    expect(opsiUangCepat(120000)).toEqual([120000, 150000, 200000])
    expect(opsiUangCepat(100000)).toEqual([100000])
    expect(opsiUangCepat(0)).toEqual([])
  })
})