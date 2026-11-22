import { useEffect, useMemo, useState } from 'react'
import { CheckCircle2, Minus, Plus, Printer, Search, Trash2 } from 'lucide-react'
import { ambilVarianDijual, simpanPenjualan } from '../lib/penjualanApi'
import {
  METODE_BAYAR,
  bacaNominal,
  hapusDariKeranjang,
  hitungTotal,
  labelMetode,
  opsiUangCepat,
  saringProduk,
  siapkanItemPenjualan,
  susunDaftarProduk,
  tambahKeKeranjang,
  ubahJumlah,
  validasiKeranjang,
  validasiUangDiterima,
} from '../lib/kasir'
import { formatRupiah, formatTanggal } from '../lib/format'
import { pesanGalatPenjualan } from '../lib/pesanGalat'
import { useInfoToko } from '../hooks/useInfoToko'

const TOMBOL_JUMLAH =
  'flex h-9 w-9 items-center justify-center rounded-lg border border-slate-300 text-ink hover:bg-slate-50'

// Kartu sukses + struk. Bagian "area-struk" yang ikut tercetak saat tombol Cetak struk ditekan.
function LayarSukses({ sukses, onBaru }) {
  const TOKO = useInfoToko()
  return (
    <div className="mt-3">
      <div role="status" className="rounded-xl bg-green-50 p-4 text-center">
        <CheckCircle2 size={36} aria-hidden="true" className="mx-auto text-success" />
        <p className="mt-2 font-semibold text-success">Transaksi berhasil disimpan</p>
        {sukses.nomor && <p className="mt-1 text-sm text-ink">{sukses.nomor}</p>}
        <p className="mt-2 text-2xl font-bold text-navy">{formatRupiah(sukses.total ?? sukses.totalKeranjang)}</p>
        {sukses.metode === 'cash' && sukses.diterima !== null && (
          <p className="mt-1 text-sm text-ink">
            {`Diterima ${formatRupiah(sukses.diterima)} · `}
            <span className="font-semibold">{`Kembalian ${formatRupiah(sukses.kembalian)}`}</span>
          </p>
        )}
      </div>

      <div className="area-struk hidden print:block">
        <p className="text-center font-bold">{TOKO.nama}</p>
        {TOKO.alamat && <p className="text-center text-xs">{TOKO.alamat}</p>}
        <p className="mt-2 text-xs">{sukses.nomor}</p>
        <p className="text-xs">{formatTanggal(sukses.waktu)}</p>
        <hr className="my-2 border-dashed" />
        {sukses.barang.map((b) => (
          <div key={b.variant_id} className="text-xs">
            <p>{`${b.nama} ${b.ukuran}/${b.warna}`}</p>
            <p className="flex justify-between">
              <span>{`${b.jumlah} x ${formatRupiah(b.harga)}`}</span>
              <span>{formatRupiah(b.harga * b.jumlah)}</span>
            </p>
          </div>
        ))}
        <hr className="my-2 border-dashed" />
        <p className="flex justify-between text-sm font-bold">
          <span>Total</span>
          <span>{formatRupiah(sukses.total ?? sukses.totalKeranjang)}</span>
        </p>
        <p className="flex justify-between text-xs">
          <span>Bayar</span>
          <span>{labelMetode(sukses.metode)}</span>
        </p>
        {sukses.metode === 'cash' && sukses.diterima !== null && (
          <>
            <p className="flex justify-between text-xs">
              <span>Diterima</span>
              <span>{formatRupiah(sukses.diterima)}</span>
            </p>
            <p className="flex justify-between text-xs">
              <span>Kembalian</span>
              <span>{formatRupiah(sukses.kembalian)}</span>
            </p>
          </>
        )}
        <p className="mt-3 text-center text-xs">Terima kasih telah berbelanja.</p>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => window.print()}
          className="flex items-center justify-center gap-2 rounded-lg border border-slate-300 px-3 py-2.5 text-sm font-medium text-ink hover:bg-slate-50"
        >
          <Printer size={16} aria-hidden="true" />
          Cetak struk
        </button>
        <button
          type="button"
          onClick={onBaru}
          className="rounded-lg bg-primary px-3 py-2.5 text-sm font-medium text-white hover:bg-navy"
        >
          Transaksi baru
        </button>
      </div>
    </div>
  )
}

function KasirTab() {
  const [percobaan, setPercobaan] = useState(0)
  const [hasil, setHasil] = useState({ untuk: -1, data: [], galat: null })
  const [cari, setCari] = useState('')
  const [keranjang, setKeranjang] = useState([])
  const [metode, setMetode] = useState('')
  const [uangTeks, setUangTeks] = useState('')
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
  const tunai = metode === 'cash'
  const diterima = bacaNominal(uangTeks)
  const kembalian = diterima !== null ? diterima - total : null

  function tambah(p, v) {
    setSukses(null)
    setKeranjang((k) => tambahKeKeranjang(k, p, v))
  }

  async function simpan() {
    setPesanUmum(null)

    const hasilValidasi = validasiKeranjang({ keranjang, metode })
    if (tunai && !hasilValidasi.keranjang) {
      const galatUang = validasiUangDiterima(total, diterima)
      if (galatUang) hasilValidasi.uang = galatUang
    }
    setGalat(hasilValidasi)
    if (Object.keys(hasilValidasi).length > 0) return

    setMenyimpan(true)
    try {
      const hasilSimpan = await simpanPenjualan({
        metode,
        catatan: catatan.trim() || null,
        items: siapkanItemPenjualan(keranjang),
      })
      const totalAkhir = hasilSimpan.total ?? total
      setSukses({
        ...hasilSimpan,
        totalKeranjang: total,
        metode,
        diterima: tunai ? diterima : null,
        kembalian: tunai ? diterima - Number(totalAkhir) : null,
        barang: keranjang,
        waktu: new Date().toISOString(),
      })
      setKeranjang([])
      setMetode('')
      setUangTeks('')
      setCatatan('')
      setGalat({})
      setPercobaan((n) => n + 1)
    } catch (error) {
      setPesanUmum(pesanGalatPenjualan(error))
    } finally {
      setMenyimpan(false)
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_24rem]">
      <section aria-label="Daftar produk" className="rounded-2xl bg-white p-4 shadow-sm lg:p-6">
        <div className="relative max-w-sm">
          <Search size={16} aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input
            type="search"
            aria-label="Cari produk"
            placeholder="Cari nama atau merek"
            value={cari}
            onChange={(e) => setCari(e.target.value)}
            className="w-full rounded-lg border border-slate-300 py-2.5 pl-9 pr-3 text-sm text-ink focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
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
          <ul className="mt-6 grid gap-3 xl:grid-cols-2">
            {produk.map((p) => (
              <li key={p.id} className="rounded-xl border border-slate-200 p-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <h3 className="font-medium text-ink">{p.nama}</h3>
                    <p className="text-xs text-muted">{p.merek || '-'}</p>
                  </div>
                  <span className="text-sm font-semibold text-navy">{formatRupiah(p.harga)}</span>
                </div>
                <p className="mt-3 text-xs text-muted">Pilih ukuran:</p>
                <div className="mt-1.5 flex flex-wrap gap-2">
                  {p.varian.map((v) => (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => tambah(p, v)}
                      aria-label={`Tambah ${p.nama} ${v.size} ${v.color}`}
                      className="min-h-11 min-w-16 rounded-lg border border-slate-300 px-3 py-2 text-left text-sm text-ink hover:border-primary hover:bg-primary-soft active:scale-95"
                    >
                      <span className="block font-semibold">{v.size}</span>
                      <span className="block text-xs text-muted">{`${v.color} · sisa ${v.stok}`}</span>
                    </button>
                  ))}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-label="Keranjang" className="h-fit rounded-2xl bg-white p-4 shadow-sm lg:sticky lg:top-20 lg:p-6">
        <h2 className="text-lg font-bold text-navy">Keranjang</h2>

        {sukses && keranjang.length === 0 ? (
          <LayarSukses sukses={sukses} onBaru={() => setSukses(null)} />
        ) : (
          <>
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
                          className="rounded-lg p-1.5 text-muted hover:bg-red-50 hover:text-danger"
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
                            className={TOMBOL_JUMLAH}
                          >
                            <Minus size={16} aria-hidden="true" />
                          </button>
                          <span data-testid={`jumlah-${b.variant_id}`} className="w-8 text-center font-medium text-ink">
                            {b.jumlah}
                          </span>
                          <button
                            type="button"
                            onClick={() => setKeranjang((k) => ubahJumlah(k, b.variant_id, 1))}
                            aria-label={`Tambah jumlah ${nama}`}
                            className={TOMBOL_JUMLAH}
                          >
                            <Plus size={16} aria-hidden="true" />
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
              <span data-testid="total-keranjang" className="text-2xl font-bold text-navy">
                {formatRupiah(total)}
              </span>
            </div>

            <fieldset className="mt-4">
              <legend className="text-sm font-medium text-ink">Metode pembayaran</legend>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {METODE_BAYAR.map((m) => (
                  <label
                    key={m.nilai}
                    className={`flex min-h-11 cursor-pointer items-center justify-center rounded-lg border px-2 text-center text-sm font-medium transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-primary/40 ${
                      metode === m.nilai
                        ? 'border-primary bg-primary text-white'
                        : 'border-slate-300 text-ink hover:bg-slate-50'
                    }`}
                  >
                    <input
                      type="radio"
                      name="metode-bayar"
                      value={m.nilai}
                      checked={metode === m.nilai}
                      onChange={() => setMetode(m.nilai)}
                      className="sr-only"
                    />
                    {m.label}
                  </label>
                ))}
              </div>
              {galat.metode && <p className="mt-1 text-sm text-danger">{galat.metode}</p>}
            </fieldset>

            {tunai && (
              <div className="mt-4 rounded-xl bg-surface p-3">
                <label htmlFor="uang-diterima" className="block text-sm font-medium text-ink">
                  Uang diterima
                </label>
                <div className="relative mt-1">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted">Rp</span>
                  <input
                    id="uang-diterima"
                    inputMode="numeric"
                    value={uangTeks}
                    onChange={(e) => {
                      const n = bacaNominal(e.target.value)
                      setUangTeks(n === null ? '' : n.toLocaleString('id-ID'))
                    }}
                    placeholder="0"
                    className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-3 text-right text-lg font-semibold text-ink focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
                  />
                </div>
                {total > 0 && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {opsiUangCepat(total).map((n, i) => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => setUangTeks(n.toLocaleString('id-ID'))}
                        className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-ink hover:border-primary"
                      >
                        {i === 0 ? 'Uang pas' : formatRupiah(n)}
                      </button>
                    ))}
                  </div>
                )}
                {galat.uang && <p className="mt-1 text-sm text-danger">{galat.uang}</p>}
                {kembalian !== null && total > 0 && (
                  <div className="mt-3 flex items-center justify-between">
                    <span className="text-sm text-ink">Kembalian</span>
                    <span
                      data-testid="kembalian"
                      className={`text-lg font-bold ${kembalian < 0 ? 'text-danger' : 'text-success'}`}
                    >
                      {kembalian < 0 ? `Kurang ${formatRupiah(-kembalian)}` : formatRupiah(kembalian)}
                    </span>
                  </div>
                )}
              </div>
            )}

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
              className="mt-4 w-full rounded-lg bg-primary px-4 py-3 text-base font-semibold text-white hover:bg-navy disabled:opacity-60"
            >
              {menyimpan ? 'Menyimpan...' : 'Simpan Transaksi'}
            </button>
          </>
        )}
      </section>
    </div>
  )
}

export default KasirTab
