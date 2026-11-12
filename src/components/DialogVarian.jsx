import { useEffect, useMemo, useState } from 'react'
import { ambilVarian, buatVarian, ubahVarian, hapusVarian } from '../lib/produkApi'
import { validasiFormVarian, siapkanPayloadVarian } from '../lib/validasiVarian'
import { adaVarianKembar, urutkanVarian } from '../lib/varian'
import { pesanGalatVarian } from '../lib/pesanGalat'

const KELAS_INPUT =
  'w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-ink focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30'
const KELAS_TOMBOL =
  'rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-ink hover:bg-slate-50 disabled:opacity-60'
const KOSONG = { size: '', color: '', minimum_stock: '0' }
const PESAN_KEMBAR = 'Varian dengan ukuran dan warna itu sudah ada.'

function DialogVarian({ produk, onTutup, onBerubah }) {
  const [percobaan, setPercobaan] = useState(0)
  const [hasil, setHasil] = useState({ untuk: -1, data: [], galat: null })
  const [baru, setBaru] = useState(KOSONG)
  const [galatBaru, setGalatBaru] = useState({})
  const [editId, setEditId] = useState(null)
  const [nilaiEdit, setNilaiEdit] = useState(KOSONG)
  const [galatEdit, setGalatEdit] = useState({})
  const [hapusId, setHapusId] = useState(null)
  const [pesan, setPesan] = useState(null)
  const [sibuk, setSibuk] = useState(false)

  useEffect(() => {
    let dibatalkan = false
    ambilVarian(produk.id)
      .then((data) => {
        if (!dibatalkan) setHasil({ untuk: percobaan, data, galat: null })
      })
      .catch((galat) => {
        if (!dibatalkan) setHasil({ untuk: percobaan, data: [], galat })
      })
    return () => {
      dibatalkan = true
    }
  }, [produk.id, percobaan])

  useEffect(() => {
    const tangani = (event) => {
      if (event.key === 'Escape' && !sibuk) onTutup()
    }
    window.addEventListener('keydown', tangani)
    return () => window.removeEventListener('keydown', tangani)
  }, [sibuk, onTutup])

  const memuat = hasil.untuk === -1 || (hasil.galat && hasil.untuk !== percobaan)
  const daftar = useMemo(() => urutkanVarian(hasil.data), [hasil.data])

  function selesaiBerubah(teks) {
    setPesan({ jenis: 'sukses', teks })
    setPercobaan((n) => n + 1)
    onBerubah()
  }

  async function tambah(event) {
    event.preventDefault()
    setPesan(null)

    const hasilValidasi = validasiFormVarian(baru)
    if (Object.keys(hasilValidasi).length === 0 && adaVarianKembar(hasil.data, baru.size, baru.color)) {
      hasilValidasi.color = PESAN_KEMBAR
    }
    setGalatBaru(hasilValidasi)
    if (Object.keys(hasilValidasi).length > 0) return

    setSibuk(true)
    try {
      await buatVarian(produk.id, siapkanPayloadVarian(baru))
      setBaru(KOSONG)
      selesaiBerubah('Varian ditambahkan.')
    } catch (error) {
      setPesan({ jenis: 'galat', teks: pesanGalatVarian(error) })
    } finally {
      setSibuk(false)
    }
  }

  function mulaiEdit(varian) {
    setHapusId(null)
    setGalatEdit({})
    setEditId(varian.id)
    setNilaiEdit({
      size: varian.size,
      color: varian.color,
      minimum_stock: String(varian.minimum_stock),
    })
  }

  async function simpanEdit() {
    setPesan(null)
    const hasilValidasi = validasiFormVarian(nilaiEdit)
    if (
      Object.keys(hasilValidasi).length === 0 &&
      adaVarianKembar(hasil.data, nilaiEdit.size, nilaiEdit.color, editId)
    ) {
      hasilValidasi.color = PESAN_KEMBAR
    }
    setGalatEdit(hasilValidasi)
    if (Object.keys(hasilValidasi).length > 0) return

    setSibuk(true)
    try {
      await ubahVarian(editId, siapkanPayloadVarian(nilaiEdit))
      setEditId(null)
      selesaiBerubah('Varian diperbarui.')
    } catch (error) {
      setPesan({ jenis: 'galat', teks: pesanGalatVarian(error) })
    } finally {
      setSibuk(false)
    }
  }

  async function hapus(varian) {
    setHapusId(null)
    setPesan(null)
    setSibuk(true)
    try {
      await hapusVarian(varian.id)
      selesaiBerubah('Varian dihapus.')
    } catch (error) {
      setPesan({ jenis: 'galat', teks: pesanGalatVarian(error) })
    } finally {
      setSibuk(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/40 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="judul-varian"
        className="mt-8 w-full max-w-3xl rounded-2xl bg-white p-6 shadow-xl"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="judul-varian" className="text-xl font-bold text-navy">
              Varian: {produk.product_name}
            </h2>
            <p className="mt-1 text-sm text-muted">
              Stok berubah lewat Barang Masuk dan Transaksi, bukan dari sini.
            </p>
          </div>
          <button type="button" onClick={onTutup} className={KELAS_TOMBOL}>
            Tutup
          </button>
        </div>

        {pesan && (
          <p
            role="status"
            className={`mt-4 rounded-lg px-3 py-2 text-sm ${
              pesan.jenis === 'sukses' ? 'bg-green-50 text-success' : 'bg-red-50 text-danger'
            }`}
          >
            {pesan.teks}
          </p>
        )}

        {memuat && <p className="mt-6 text-sm text-muted">Memuat varian...</p>}

        {!memuat && hasil.galat && (
          <div role="alert" className="mt-6 text-sm">
            <p className="text-danger">Gagal memuat varian.</p>
            <button type="button" onClick={() => setPercobaan((n) => n + 1)} className={`mt-2 ${KELAS_TOMBOL}`}>
              Coba lagi
            </button>
          </div>
        )}

        {!memuat && !hasil.galat && daftar.length === 0 && (
          <p className="mt-6 text-sm text-muted">Belum ada varian.</p>
        )}

        {!memuat && !hasil.galat && daftar.length > 0 && (
          <div className="mt-6 overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-sm">
              <caption className="sr-only">Daftar varian</caption>
              <thead className="border-b border-slate-200 text-xs uppercase text-muted">
                <tr>
                  <th className="py-2 pr-3 font-medium">Ukuran</th>
                  <th className="py-2 pr-3 font-medium">Warna</th>
                  <th className="py-2 pr-3 font-medium">Stok</th>
                  <th className="py-2 pr-3 font-medium">Batas minimum</th>
                  <th className="py-2 text-right font-medium">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {daftar.map((v) =>
                  editId === v.id ? (
                    <tr key={v.id}>
                      <td className="py-2 pr-2">
                        <input
                          aria-label="Ukuran (ubah)"
                          value={nilaiEdit.size}
                          onChange={(e) => setNilaiEdit((lama) => ({ ...lama, size: e.target.value }))}
                          className={KELAS_INPUT}
                        />
                      </td>
                      <td className="py-2 pr-2">
                        <input
                          aria-label="Warna (ubah)"
                          value={nilaiEdit.color}
                          onChange={(e) => setNilaiEdit((lama) => ({ ...lama, color: e.target.value }))}
                          className={KELAS_INPUT}
                        />
                      </td>
                      <td className="py-2 pr-3 text-ink">{v.stock_quantity}</td>
                      <td className="py-2 pr-2">
                        <input
                          aria-label="Batas minimum (ubah)"
                          inputMode="numeric"
                          value={nilaiEdit.minimum_stock}
                          onChange={(e) =>
                            setNilaiEdit((lama) => ({ ...lama, minimum_stock: e.target.value }))
                          }
                          className={KELAS_INPUT}
                        />
                      </td>
                      <td className="py-2">
                        <div className="flex justify-end gap-2">
                          <button type="button" onClick={simpanEdit} disabled={sibuk} className={KELAS_TOMBOL}>
                            Simpan perubahan
                          </button>
                          <button type="button" onClick={() => setEditId(null)} className={KELAS_TOMBOL}>
                            Batal ubah
                          </button>
                        </div>
                        {Object.values(galatEdit).map((teks) => (
                          <p key={teks} role="alert" className="mt-1 text-right text-xs text-danger">
                            {teks}
                          </p>
                        ))}
                      </td>
                    </tr>
                  ) : (
                    <tr key={v.id}>
                      <td className="py-2 pr-3 text-ink">{v.size}</td>
                      <td className="py-2 pr-3 text-ink">{v.color}</td>
                      <td className="py-2 pr-3">
                        <div className="flex items-center gap-2">
                          <span className="text-ink">{v.stock_quantity}</span>
                          {v.stock_quantity <= v.minimum_stock && (
                            <span className="rounded-full bg-orange-50 px-2.5 py-0.5 text-xs font-medium text-warning">
                              Menipis
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-2 pr-3 text-ink">{v.minimum_stock}</td>
                      <td className="py-2">
                        {hapusId === v.id ? (
                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => hapus(v)}
                              disabled={sibuk}
                              className="rounded-lg bg-danger px-3 py-1.5 text-xs font-medium text-white hover:opacity-90 disabled:opacity-60"
                            >
                              Ya, hapus
                            </button>
                            <button type="button" onClick={() => setHapusId(null)} className={KELAS_TOMBOL}>
                              Batal hapus
                            </button>
                          </div>
                        ) : (
                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => mulaiEdit(v)}
                              aria-label={`Ubah varian ${v.size} ${v.color}`}
                              className={KELAS_TOMBOL}
                            >
                              Ubah
                            </button>
                            <button
                              type="button"
                              onClick={() => setHapusId(v.id)}
                              aria-label={`Hapus varian ${v.size} ${v.color}`}
                              className={KELAS_TOMBOL}
                            >
                              Hapus
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ),
                )}
              </tbody>
            </table>
          </div>
        )}

        <form onSubmit={tambah} noValidate className="mt-6 border-t border-slate-200 pt-4">
          <h3 className="text-sm font-semibold text-ink">Varian baru</h3>
          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            <div>
              <label htmlFor="ukuran-baru" className="block text-sm font-medium text-ink">
                Ukuran
              </label>
              <input
                id="ukuran-baru"
                value={baru.size}
                onChange={(e) => setBaru((lama) => ({ ...lama, size: e.target.value }))}
                aria-invalid={Boolean(galatBaru.size)}
                className={`mt-1 ${KELAS_INPUT}`}
              />
              {galatBaru.size && <p className="mt-1 text-sm text-danger">{galatBaru.size}</p>}
            </div>
            <div>
              <label htmlFor="warna-baru" className="block text-sm font-medium text-ink">
                Warna
              </label>
              <input
                id="warna-baru"
                value={baru.color}
                onChange={(e) => setBaru((lama) => ({ ...lama, color: e.target.value }))}
                aria-invalid={Boolean(galatBaru.color)}
                className={`mt-1 ${KELAS_INPUT}`}
              />
              {galatBaru.color && <p className="mt-1 text-sm text-danger">{galatBaru.color}</p>}
            </div>
            <div>
              <label htmlFor="minimum-baru" className="block text-sm font-medium text-ink">
                Batas minimum
              </label>
              <input
                id="minimum-baru"
                inputMode="numeric"
                value={baru.minimum_stock}
                onChange={(e) => setBaru((lama) => ({ ...lama, minimum_stock: e.target.value }))}
                aria-invalid={Boolean(galatBaru.minimum_stock)}
                className={`mt-1 ${KELAS_INPUT}`}
              />
              {galatBaru.minimum_stock && (
                <p className="mt-1 text-sm text-danger">{galatBaru.minimum_stock}</p>
              )}
            </div>
          </div>
          <button
            type="submit"
            disabled={sibuk}
            className="mt-4 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-navy disabled:opacity-60"
          >
            Tambah varian
          </button>
        </form>
      </div>
    </div>
  )
}

export default DialogVarian