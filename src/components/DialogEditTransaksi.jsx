import { useEffect, useMemo, useState } from 'react'
import { Minus, Plus, Trash2 } from 'lucide-react'
import { ambilItemTransaksi, ambilVarianDijual } from '../lib/penjualanApi'
import {
  hapusDariKeranjang,
  hitungTotal,
  siapkanItemPenjualan,
  susunBarisEdit,
  susunDaftarProduk,
  tambahKeKeranjang,
  ubahJumlah,
  validasiEditKeranjang,
} from '../lib/kasir'
import { formatRupiah } from '../lib/format'
import { pesanGalatEdit } from '../lib/pesanGalat'

const TOMBOL_KECIL =
  'flex h-7 w-7 items-center justify-center rounded-lg border border-slate-300 text-ink hover:bg-slate-50'
const TOMBOL_TEKS =
  'rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-ink hover:bg-slate-50 disabled:opacity-60'

function DialogEditTransaksi({ transaksi, onSimpan, onBatal }) {
  const [data, setData] = useState({ siap: false, galat: null, opsi: [] })
  const [keranjang, setKeranjang] = useState([])
  const [pilih, setPilih] = useState('')
  const [catatan, setCatatan] = useState('')
  const [galat, setGalat] = useState({})
  const [pesanUmum, setPesanUmum] = useState(null)
  const [menyimpan, setMenyimpan] = useState(false)

  useEffect(() => {
    let dibatalkan = false
    Promise.all([ambilItemTransaksi(transaksi.id), ambilVarianDijual()])
      .then(([items, varianRows]) => {
        if (dibatalkan) return
        setKeranjang(susunBarisEdit(items))
        setData({ siap: true, galat: null, opsi: susunDaftarProduk(varianRows) })
      })
      .catch((error) => {
        if (!dibatalkan) setData({ siap: false, galat: error, opsi: [] })
      })
    return () => {
      dibatalkan = true
    }
  }, [transaksi.id])

  useEffect(() => {
    const tangani = (event) => {
      if (event.key === 'Escape' && !menyimpan) onBatal()
    }
    window.addEventListener('keydown', tangani)
    return () => window.removeEventListener('keydown', tangani)
  }, [menyimpan, onBatal])

  const pilihan = useMemo(
    () =>
      data.opsi.flatMap((p) =>
        p.varian.map((v) => ({
          kunci: v.id,
          label: `${p.nama} — ${v.size} / ${v.color} (stok ${v.stok})`,
          produk: p,
          varian: v,
        })),
      ),
    [data.opsi],
  )
  const total = hitungTotal(keranjang)

  function tambahBarang() {
    const opsi = pilihan.find((p) => p.kunci === pilih)
    if (!opsi) return
    setKeranjang((k) => tambahKeKeranjang(k, opsi.produk, opsi.varian))
    setPilih('')
  }

  async function simpan() {
    setPesanUmum(null)
    const hasil = validasiEditKeranjang({ keranjang })
    setGalat(hasil)
    if (Object.keys(hasil).length > 0) return

    setMenyimpan(true)
    try {
      await onSimpan({ catatan: catatan.trim() || null, items: siapkanItemPenjualan(keranjang) })
    } catch (error) {
      setPesanUmum(pesanGalatEdit(error))
      setMenyimpan(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/40 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="judul-edit-transaksi"
        className="mt-8 w-full max-w-2xl rounded-2xl bg-white p-6 shadow-xl"
      >
        <h2 id="judul-edit-transaksi" className="text-xl font-bold text-navy">
          Ubah Transaksi {transaksi.transaction_number}
        </h2>
        <p className="mt-1 text-sm text-muted">Tanggal dan metode pembayaran tidak dapat diubah.</p>

        {!data.siap && !data.galat && (
          <p className="mt-6 text-sm text-muted">Memuat data transaksi...</p>
        )}

        {data.galat && (
          <div role="alert" className="mt-6 text-sm">
            <p className="text-danger">Gagal memuat data transaksi.</p>
            <button type="button" onClick={onBatal} className={`mt-2 ${TOMBOL_TEKS}`}>
              Tutup
            </button>
          </div>
        )}

        {data.siap && (
          <>
            <ul className="mt-4 divide-y divide-slate-100">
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
            {galat.keranjang && <p className="mt-2 text-sm text-danger">{galat.keranjang}</p>}

            <div className="mt-4 flex gap-2">
              <select
                aria-label="Tambah barang"
                value={pilih}
                onChange={(e) => setPilih(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-ink focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
              >
                <option value="">Pilih barang untuk ditambahkan</option>
                {pilihan.map((p) => (
                  <option key={p.kunci} value={p.kunci}>
                    {p.label}
                  </option>
                ))}
              </select>
              <button type="button" onClick={tambahBarang} className={`shrink-0 ${TOMBOL_TEKS}`}>
                Tambah
              </button>
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-slate-200 pt-4">
              <span className="text-sm font-medium text-ink">Total</span>
              <span data-testid="total-edit" className="text-lg font-bold text-navy">
                {formatRupiah(total)}
              </span>
            </div>

            <div className="mt-4">
              <label htmlFor="catatan-edit" className="block text-sm font-medium text-ink">
                Catatan (opsional, kosongkan jika tidak diubah)
              </label>
              <textarea
                id="catatan-edit"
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

            <div className="mt-4 flex justify-end gap-2">
              <button type="button" onClick={onBatal} disabled={menyimpan} className={TOMBOL_TEKS}>
                Batal
              </button>
              <button
                type="button"
                onClick={simpan}
                disabled={menyimpan}
                className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-navy disabled:opacity-60"
              >
                {menyimpan ? 'Menyimpan...' : 'Simpan Perubahan'}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

export default DialogEditTransaksi