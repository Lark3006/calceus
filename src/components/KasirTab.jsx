import { useEffect, useMemo, useState } from 'react'
import { Minus, Plus, Search, Trash2 } from 'lucide-react'
import { ambilVarianDijual, simpanPenjualan } from '../lib/penjualanApi'
import {
  METODE_BAYAR,
  hapusDariKeranjang,
  hitungTotal,
  saringProduk,
  siapkanItemPenjualan,
  susunDaftarProduk,
  tambahKeKeranjang,
  ubahJumlah,
  validasiKeranjang,
} from '../lib/kasir'
import { formatRupiah } from '../lib/format'
import { pesanGalatPenjualan } from '../lib/pesanGalat'

const TOMBOL_KECIL =
  'flex h-7 w-7 items-center justify-center rounded-lg border border-slate-300 text-ink hover:bg-slate-50'

function KasirTab() {
  const [percobaan, setPercobaan] = useState(0)
  const [hasil, setHasil] = useState({ untuk: -1, data: [], galat: null })
  const [cari, setCari] = useState('')
  const [keranjang, setKeranjang] = useState([])
  const [metode, setMetode] = useState('')
  const [catatan, setCatatan] = useState('')
  const [galat, setGalat] = useState({})
  const [pesanUmum, setPesanUmum] = useState(null)
  const [menyimpan, setMenyimpan] = useState(false)
  const [sukses, setSukses] = useState(null)

  useEffect(() => {
    let dibatalkan = false
    ambilVarianDijual()
      .then((data) => {
        if (!dibatalkan) setHasil({ untuk: percobaan, data, galat: null })
      })
      .catch((galat) => {
        if (!dibatalkan) setHasil({ untuk: percobaan, data: [], galat })
      })
    return () => {
      dibatalkan = true
    }
  }, [percobaan])

  const memuat = hasil.untuk === -1 || (hasil.galat && hasil.untuk !== percobaan)

  const daftar = useMemo(() => susunDaftarProduk(hasil.data), [hasil.data])
  const produk = useMemo(() => saringProduk(daftar, cari), [daftar, cari])
  const total = hitungTotal(keranjang)

  async function simpan() {
    setPesanUmum(null)
    setSukses(null)

    const hasilValidasi = validasiKeranjang({ keranjang, metode })
    setGalat(hasilValidasi)
    if (Object.keys(hasilValidasi).length > 0) return

    setMenyimpan(true)
    try {
      const hasilSimpan = await simpanPenjualan({
        metode,
        catatan: catatan.trim() || null,
        items: siapkanItemPenjualan(keranjang),
      })
      setKeranjang([])
      setMetode('')
      setCatatan('')
      setGalat({})
      setSukses(hasilSimpan)
      setPercobaan((n) => n + 1)
    } catch (error) {
      setPesanUmum(pesanGalatPenjualan(error))
    } finally {
      setMenyimpan(false)
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
      <section aria-label="Daftar produk" className="rounded-2xl bg-white p-4 shadow-sm lg:p-6">
        <div className="relative max-w-sm">
          <Search
            size={16}
            aria-hidden="true"
            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted"
          />
          <input
            type="search"
            aria-label="Cari produk"
            placeholder="Cari nama atau merek"
            value={cari}
            onChange={(e) => setCari(e.target.value)}
            className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm text-ink focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
          />
        </div>

        {memuat && <p className="mt-6 text-sm text-muted">Memuat produk...</p>}

        {!memuat && hasil.galat && (
          <div role="alert" className="mt-6 text-sm">
            <p className="text-danger">Gagal memuat produk.</p>
            <button
              type="button"
              onClick={() => setPercobaan((n) => n + 1)}
              className="mt-2 rounded-lg border border-slate-300 px-3 py-1.5 text-ink hover:bg-slate-50"
            >
              Coba lagi
            </button>
          </div>
        )}

        {!memuat && !hasil.galat && daftar.length === 0 && (
          <p className="mt-6 text-sm text-muted">Belum ada produk yang bisa dijual.</p>
        )}

        {!memuat && !hasil.galat && daftar.length > 0 && produk.length === 0 && (
          <p className="mt-6 text-sm text-muted">Tidak ada produk yang cocok.</p>
        )}

        {!memuat && !hasil.galat && produk.length > 0 && (
          <ul className="mt-6 space-y-3">
            {produk.map((p) => (
              <li key={p.id} className="rounded-xl border border-slate-200 p-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <h3 className="font-medium text-ink">{p.nama}</h3>
                    <p className="text-xs text-muted">{p.merek || '-'}</p>
                  </div>
                  <span className="text-sm font-medium text-ink">{formatRupiah(p.harga)}</span>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {p.varian.map((v) => (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setKeranjang((k) => tambahKeKeranjang(k, p, v))}
                      aria-label={`Tambah ${p.nama} ${v.size} ${v.color}`}
                      className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-ink hover:border-primary hover:bg-primary-soft"
                    >
                      {v.size} · {v.color} <span className="text-muted">({v.stok})</span>
                    </button>
                  ))}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-label="Keranjang" className="h-fit rounded-2xl bg-white p-4 shadow-sm lg:p-6">
        <h2 className="text-lg font-bold text-navy">Keranjang</h2>

        {sukses && (
          <p role="status" className="mt-3 rounded-lg bg-green-50 px-3 py-2 text-sm text-success">
            Transaksi berhasil disimpan{sukses.nomor ? `: ${sukses.nomor}` : ''}.
            {sukses.total !== null && ` Total ${formatRupiah(sukses.total)}.`}
          </p>
        )}

        {keranjang.length === 0 ? (
          <p className="mt-3 text-sm text-muted">Belum ada barang di keranjang.</p>
        ) : (
          <ul className="mt-3 divide-y divide-slate-100">
            {keranjang.map((b) => {
              const nama = `${b.nama} ${b.ukuran} ${b.warna}`
              return (
                <li key={b.variant_id} className="py-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-medium text-ink">{b.nama}</p>
                      <p className="text-xs text-muted">
                        {b.ukuran} / {b.warna} · {formatRupiah(b.harga)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setKeranjang((k) => hapusDariKeranjang(k, b.variant_id))}
                      aria-label={`Hapus ${nama}`}
                      className="text-muted hover:text-danger"
                    >
                      <Trash2 size={16} aria-hidden="true" />
                    </button>
                  </div>
                  <div className="mt-2 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setKeranjang((k) => ubahJumlah(k, b.variant_id, -1))}
                        aria-label={`Kurangi ${nama}`}
                        className={TOMBOL_KECIL}
                      >
                        <Minus size={14} aria-hidden="true" />
                      </button>
                      <span data-testid={`jumlah-${b.variant_id}`} className="w-6 text-center text-sm text-ink">
                        {b.jumlah}
                      </span>
                      <button
                        type="button"
                        onClick={() => setKeranjang((k) => ubahJumlah(k, b.variant_id, 1))}
                        aria-label={`Tambah jumlah ${nama}`}
                        className={TOMBOL_KECIL}
                      >
                        <Plus size={14} aria-hidden="true" />
                      </button>
                    </div>
                    <span className="text-sm font-medium text-ink">{formatRupiah(b.harga * b.jumlah)}</span>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
        {galat.keranjang && <p className="mt-2 text-sm text-danger">{galat.keranjang}</p>}

        <div className="mt-4 flex items-center justify-between border-t border-slate-200 pt-4">
          <span className="text-sm font-medium text-ink">Total</span>
          <span data-testid="total-keranjang" className="text-lg font-bold text-navy">
            {formatRupiah(total)}
          </span>
        </div>

        <fieldset className="mt-4">
          <legend className="text-sm font-medium text-ink">Metode pembayaran</legend>
          <div className="mt-2 flex flex-wrap gap-3">
            {METODE_BAYAR.map((m) => (
              <label key={m.nilai} className="flex items-center gap-2 text-sm text-ink">
                <input
                  type="radio"
                  name="metode-bayar"
                  value={m.nilai}
                  checked={metode === m.nilai}
                  onChange={() => setMetode(m.nilai)}
                />
                {m.label}
              </label>
            ))}
          </div>
          {galat.metode && <p className="mt-1 text-sm text-danger">{galat.metode}</p>}
        </fieldset>

        <div className="mt-4">
          <label htmlFor="catatan-transaksi" className="block text-sm font-medium text-ink">
            Catatan (opsional)
          </label>
          <textarea
            id="catatan-transaksi"
            rows={2}
            value={catatan}
            onChange={(e) => setCatatan(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-ink focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
          />
        </div>

        {pesanUmum && (
          <p role="alert" className="mt-3 text-sm text-danger">
            {pesanUmum}
          </p>
        )}

        <button
          type="button"
          onClick={simpan}
          disabled={menyimpan}
          className="mt-4 w-full rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-white hover:bg-navy disabled:opacity-60"
        >
          {menyimpan ? 'Menyimpan...' : 'Simpan Transaksi'}
        </button>
      </section>
    </div>
  )
}

export default KasirTab