import { useEffect, useMemo, useState } from 'react'
import {
  labelVarian,
  siapkanItem,
  tanggalKeIso,
  tanggalLokal,
  urutkanOpsiVarian,
  validasiPenerimaan,
} from '../lib/barangMasuk'
import { pesanGalatBarangMasuk, pesanGalatSimpan } from '../lib/pesanGalat'

const KELAS_INPUT =
  'w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-ink focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30'

let urutan = 0
const barisBaru = () => ({ id: ++urutan, variant_id: '', quantity: '' })

function FormPenerimaan({ varianOpsi, pemasok, onSimpan, onBatal, onBuatPemasok }) {
  const [pemasokId, setPemasokId] = useState('')
  const [tanggal, setTanggal] = useState(() => tanggalLokal())
  const [catatan, setCatatan] = useState('')
  const [baris, setBaris] = useState(() => [barisBaru()])
  const [hasil, setHasil] = useState({ valid: true, galat: {}, galatBaris: {} })
  const [pesanUmum, setPesanUmum] = useState(null)
  const [menyimpan, setMenyimpan] = useState(false)
  const [menambah, setMenambah] = useState(false)
  const [namaBaru, setNamaBaru] = useState('')
  const [pesanPemasok, setPesanPemasok] = useState(null)

  const opsi = useMemo(() => urutkanOpsiVarian(varianOpsi), [varianOpsi])

  useEffect(() => {
    const tangani = (event) => {
      if (event.key === 'Escape' && !menyimpan) onBatal()
    }
    window.addEventListener('keydown', tangani)
    return () => window.removeEventListener('keydown', tangani)
  }, [menyimpan, onBatal])

  const ubahBaris = (id, kolom, nilai) =>
    setBaris((lama) => lama.map((b) => (b.id === id ? { ...b, [kolom]: nilai } : b)))
  const tambahBaris = () => setBaris((lama) => [...lama, barisBaru()])
  const hapusBaris = (id) => setBaris((lama) => lama.filter((b) => b.id !== id))

  async function simpanPemasok() {
    const nama = namaBaru.trim()
    if (!nama) {
      setPesanPemasok('Nama pemasok wajib diisi.')
      return
    }
    setPesanPemasok(null)
    try {
      const baru = await onBuatPemasok(nama)
      setPemasokId(baru.id)
      setNamaBaru('')
      setMenambah(false)
    } catch (error) {
      setPesanPemasok(pesanGalatSimpan(error, 'pemasok'))
    }
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setPesanUmum(null)

    const hasilValidasi = validasiPenerimaan({ tanggal, baris })
    setHasil(hasilValidasi)
    if (!hasilValidasi.valid) return

    setMenyimpan(true)
    try {
      await onSimpan({
        supplierId: pemasokId || null,
        tanggalIso: tanggalKeIso(tanggal),
        catatan: catatan.trim() || null,
        items: siapkanItem(baris),
      })
    } catch (error) {
      setPesanUmum(pesanGalatBarangMasuk(error))
      setMenyimpan(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/40 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="judul-penerimaan"
        className="mt-8 w-full max-w-2xl rounded-2xl bg-white p-6 shadow-xl"
      >
        <h2 id="judul-penerimaan" className="text-xl font-bold text-navy">
          Catat Barang Masuk
        </h2>

        <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-4">
          <div>
            <label htmlFor="pemasok" className="block text-sm font-medium text-ink">
              Pemasok (opsional)
            </label>
            <div className="mt-1 flex gap-2">
              <select
                id="pemasok"
                value={pemasokId}
                onChange={(e) => setPemasokId(e.target.value)}
                className={KELAS_INPUT}
              >
                <option value="">Tanpa pemasok</option>
                {pemasok.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.supplier_name}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => setMenambah((sekarang) => !sekarang)}
                className="shrink-0 rounded-lg border border-slate-300 px-3 text-sm text-ink hover:bg-slate-50"
              >
                {menambah ? 'Tutup' : 'Tambah baru'}
              </button>
            </div>
            {menambah && (
              <div className="mt-2 flex gap-2">
                <input
                  type="text"
                  aria-label="Nama pemasok baru"
                  value={namaBaru}
                  onChange={(e) => setNamaBaru(e.target.value)}
                  className={KELAS_INPUT}
                />
                <button
                  type="button"
                  onClick={simpanPemasok}
                  className="shrink-0 rounded-lg bg-primary px-3 text-sm font-medium text-white hover:bg-navy"
                >
                  Simpan pemasok
                </button>
              </div>
            )}
            {pesanPemasok && (
              <p role="alert" className="mt-1 text-sm text-danger">
                {pesanPemasok}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="tanggal-penerimaan" className="block text-sm font-medium text-ink">
              Tanggal penerimaan
            </label>
            <input
              id="tanggal-penerimaan"
              type="datetime-local"
              value={tanggal}
              onChange={(e) => setTanggal(e.target.value)}
              aria-invalid={Boolean(hasil.galat.tanggal)}
              className={`mt-1 ${KELAS_INPUT}`}
            />
            {hasil.galat.tanggal && <p className="mt-1 text-sm text-danger">{hasil.galat.tanggal}</p>}
          </div>

          <div>
            <label htmlFor="catatan-penerimaan" className="block text-sm font-medium text-ink">
              Catatan (opsional)
            </label>
            <textarea
              id="catatan-penerimaan"
              rows={2}
              value={catatan}
              onChange={(e) => setCatatan(e.target.value)}
              className={`mt-1 ${KELAS_INPUT}`}
            />
          </div>

          <fieldset>
            <legend className="text-sm font-medium text-ink">Barang yang diterima</legend>
            {hasil.galat.umum && <p className="mt-1 text-sm text-danger">{hasil.galat.umum}</p>}
            <div className="mt-2 space-y-3">
              {baris.map((b, i) => (
                <div key={b.id} className="grid gap-2 sm:grid-cols-[1fr_8rem_auto]">
                  <div>
                    <select
                      aria-label={`Varian baris ${i + 1}`}
                      value={b.variant_id}
                      onChange={(e) => ubahBaris(b.id, 'variant_id', e.target.value)}
                      aria-invalid={Boolean(hasil.galatBaris[b.id]?.variant_id)}
                      className={KELAS_INPUT}
                    >
                      <option value="">Pilih varian</option>
                      {opsi.map((v) => (
                        <option key={v.id} value={v.id}>
                          {labelVarian(v)}
                        </option>
                      ))}
                    </select>
                    {hasil.galatBaris[b.id]?.variant_id && (
                      <p className="mt-1 text-sm text-danger">{hasil.galatBaris[b.id].variant_id}</p>
                    )}
                  </div>
                  <div>
                    <input
                      aria-label={`Jumlah baris ${i + 1}`}
                      inputMode="numeric"
                      placeholder="Jumlah"
                      value={b.quantity}
                      onChange={(e) => ubahBaris(b.id, 'quantity', e.target.value)}
                      aria-invalid={Boolean(hasil.galatBaris[b.id]?.quantity)}
                      className={KELAS_INPUT}
                    />
                    {hasil.galatBaris[b.id]?.quantity && (
                      <p className="mt-1 text-sm text-danger">{hasil.galatBaris[b.id].quantity}</p>
                    )}
                  </div>
                  {baris.length > 1 && (
                    <button
                      type="button"
                      onClick={() => hapusBaris(b.id)}
                      aria-label={`Hapus baris ${i + 1}`}
                      className="self-start rounded-lg border border-slate-300 px-3 py-2 text-sm text-ink hover:bg-slate-50"
                    >
                      Hapus
                    </button>
                  )}
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={tambahBaris}
              className="mt-3 rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-ink hover:bg-slate-50"
            >
              Tambah baris
            </button>
          </fieldset>

          {pesanUmum && (
            <p role="alert" className="text-sm text-danger">
              {pesanUmum}
            </p>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onBatal}
              disabled={menyimpan}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm text-ink hover:bg-slate-50 disabled:opacity-60"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={menyimpan}
              className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-navy disabled:opacity-60"
            >
              {menyimpan ? 'Menyimpan...' : 'Simpan'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default FormPenerimaan