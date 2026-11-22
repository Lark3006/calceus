export const MAKS_PER_BARIS = 1000

export const METODE_BAYAR = [
  { nilai: 'cash', label: 'Tunai' },
  { nilai: 'bank_transfer', label: 'Transfer bank' },
  { nilai: 'qris', label: 'QRIS' },
]

export function labelMetode(nilai) {
  return METODE_BAYAR.find((m) => m.nilai === nilai)?.label ?? '-'
}

// Jumlah per baris dibatasi sisa stok yang terlihat dan batas per baris di database
const batasBaris = (baris) => Math.min(baris.stok, MAKS_PER_BARIS)

export function tambahKeKeranjang(keranjang, produk, varian) {
  if (varian.stok < 1) return keranjang
  const ada = keranjang.find((b) => b.variant_id === varian.id)
  if (ada) {
    if (ada.jumlah >= batasBaris(ada)) return keranjang
    return keranjang.map((b) => (b.variant_id === varian.id ? { ...b, jumlah: b.jumlah + 1 } : b))
  }
  return [
    ...keranjang,
    {
      variant_id: varian.id,
      nama: produk.nama,
      ukuran: varian.size,
      warna: varian.color,
      harga: produk.harga,
      stok: varian.stok,
      jumlah: 1,
    },
  ]
}

export function ubahJumlah(keranjang, variantId, delta) {
  return keranjang.flatMap((b) => {
    if (b.variant_id !== variantId) return [b]
    const baru = b.jumlah + delta
    if (baru < 1) return []
    return [{ ...b, jumlah: Math.min(baru, batasBaris(b)) }]
  })
}

export function hapusDariKeranjang(keranjang, variantId) {
  return keranjang.filter((b) => b.variant_id !== variantId)
}

// Hanya untuk tampilan; total yang sah dihitung server
export function hitungTotal(keranjang) {
  return keranjang.reduce((total, b) => total + b.harga * b.jumlah, 0)
}

export function siapkanItemPenjualan(keranjang) {
  return keranjang.map((b) => ({ variant_id: b.variant_id, quantity: b.jumlah }))
}

export function validasiKeranjang({ keranjang, metode }) {
  const galat = {}
  if (!keranjang || keranjang.length === 0) galat.keranjang = 'Keranjang masih kosong.'
  else if (keranjang.some((b) => b.jumlah > batasBaris(b))) {
    galat.keranjang = 'Jumlah melebihi stok yang tersedia.'
  }
  if (!METODE_BAYAR.some((m) => m.nilai === metode)) galat.metode = 'Pilih metode pembayaran.'
  return galat
}

// Mengelompokkan varian per produk; hanya produk aktif dan varian berstok
export function susunDaftarProduk(baris) {
  const peta = new Map()
  for (const v of baris ?? []) {
    const p = v.products
    if (!p || p.is_active === false || (v.stock_quantity ?? 0) < 1) continue
    if (!peta.has(p.id)) {
      peta.set(p.id, {
        id: p.id,
        nama: p.product_name,
        merek: p.brands?.brand_name ?? '',
        harga: Number(p.sale_price),
        varian: [],
      })
    }
    peta.get(p.id).varian.push({ id: v.id, size: v.size, color: v.color, stok: v.stock_quantity })
  }
  const daftar = [...peta.values()]
  for (const p of daftar) {
    p.varian.sort(
      (a, b) =>
        a.size.localeCompare(b.size, 'id', { numeric: true }) || a.color.localeCompare(b.color, 'id'),
    )
  }
  return daftar.sort((a, b) => a.nama.localeCompare(b.nama, 'id'))
}

export function saringProduk(daftar, kata) {
  const cari = (kata ?? '').trim().toLowerCase()
  if (!cari) return daftar
  return daftar.filter((p) => `${p.nama} ${p.merek}`.toLowerCase().includes(cari))
}

// Saat mengedit, keranjang tidak boleh kosong; untuk membatalkan seluruh transaksi ada Batalkan
export function validasiEditKeranjang({ keranjang }) {
  const galat = {}
  if (!keranjang || keranjang.length === 0) {
    galat.keranjang =
      'Transaksi harus memiliki minimal satu barang. Untuk membatalkan seluruh transaksi, gunakan Batalkan.'
  } else if (keranjang.some((b) => b.jumlah > batasBaris(b))) {
    galat.keranjang = 'Jumlah melebihi stok yang tersedia.'
  }
  return galat
}

// Item transaksi menjadi baris keranjang. Batas jumlah = stok saat ini + jumlah semula,
// karena fungsi edit mengembalikan stok lama sebelum memotong stok baru.
export function susunBarisEdit(items) {
  return (items ?? []).map((i) => ({
    variant_id: i.variant_id,
    nama: i.product_variants?.products?.product_name ?? '-',
    ukuran: i.product_variants?.size ?? '',
    warna: i.product_variants?.color ?? '',
    harga: Number(i.unit_price),
    stok: (i.product_variants?.stock_quantity ?? 0) + i.quantity,
    jumlah: i.quantity,
  }))
}

export const ALASAN_BATAL_MAKS = 500

// Mengembalikan pesan galat, atau null jika alasan valid
export function validasiAlasanBatal(alasan) {
  const teks = (alasan ?? '').trim()
  if (!teks) return 'Alasan pembatalan wajib diisi.'
  if (teks.length > ALASAN_BATAL_MAKS) return `Alasan pembatalan maksimal ${ALASAN_BATAL_MAKS} karakter.`
  return null
}

// Owner boleh mengedit semua transaksi; pegawai hanya transaksinya sendiri pada hari yang sama (WIB).
// Ini hanya untuk tampilan; aturan sebenarnya dijaga fungsi edit_sale di database.
const TANGGAL_WIB = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta' })

export function bolehUbahTransaksi(transaksi, profile, sekarang = new Date()) {
  if (!transaksi || transaksi.status !== 'completed' || !profile) return false
  if (profile.role === 'owner') return true
  if (transaksi.created_by !== profile.id) return false
  return TANGGAL_WIB.format(new Date(transaksi.transaction_date)) === TANGGAL_WIB.format(sekarang)
}

// Uang diterima ditulis bebas ("150.000", "150000"); hanya angka yang dipakai
export function bacaNominal(teks) {
  const digit = String(teks ?? '').replace(/\D/g, '')
  return digit ? Number(digit) : null
}

export function validasiUangDiterima(total, diterima) {
  if (diterima === null) return 'Isi uang yang diterima.'
  if (diterima < total) return 'Uang diterima kurang dari total.'
  return null
}

// Tombol cepat: uang pas, lalu pembulatan ke atas ke pecahan 50 ribu dan 100 ribu
export function opsiUangCepat(total) {
  if (!total || total <= 0) return []
  const opsi = [total, Math.ceil(total / 50000) * 50000, Math.ceil(total / 100000) * 100000]
  return [...new Set(opsi)]
}