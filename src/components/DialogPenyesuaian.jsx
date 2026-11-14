import { useEffect, useState } from 'react'
import { labelVarian } from '../lib/barangMasuk'
import {
  formatSelisih,
  hitungSelisih,
  parseStokAkhir,
  validasiPenyesuaian,
} from '../lib/stokVarian'
import { pesanGalatPenyesuaian } from '../lib/pesanGalat'

const KELAS_INPUT =
  'mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-ink focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30'

function DialogPenyesuaian({ varian, onSimpan, onBatal }) {
  const [stokAkhir, setStokAkhir] = useState(String(varian.stock_quantity))
  const [alasan, setAlasan] = useState('')
  const [galat, setGalat] = useState({})
  const [pesanUmum, setPesanUmum] = useState(null)
  const [menyimpan, setMenyimpan] = useState(false)

  useEffect(() => {
    const tangani = (event) => {
      if (event.key === 'Escape' && !menyimpan) onBatal()
    }
    window.addEventListener('keydown', tangani)
    return () => window.removeEventListener('keydown', tangani)
  }, [menyimpan, onBatal])

  const selisih = hitungSelisih(varian.stock_quantity, stokAkhir)

  async function handleSubmit(event) {
    event.preventDefault()
    setPesanUmum(null)

    const hasil = validasiPenyesuaian({ stokAkhir, alasan }, varian.stock_quantity)
    setGalat(hasil)
    if (Object.keys(hasil).length > 0) return

    setMenyimpan(true)
    try {
      await onSimpan({
        variantId: varian.id,
        stokBaru: parseStokAkhir(stokAkhir),
        alasan: alasan.trim(),
      })
    } catch (error) {
      setPesanUmum(pesanGalatPenyesuaian(error))
      setMenyimpan(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/40 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="judul-penyesuaian"
        className="mt-8 w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
      >
        <h2 id="judul-penyesuaian" className="text-xl font-bold text-navy">
          Sesuaikan Stok
        </h2>
        <p className="mt-1 text-sm text-muted">{labelVarian(varian)}</p>
        <p className="mt-2 text-sm text-ink">Stok saat ini: {varian.stock_quantity}</p>

        <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-4">
          <div>
            <label htmlFor="stok-akhir" className="block text-sm font-medium text-ink">
              Stok akhir (hasil hitung)
            </label>
            <input
              id="stok-akhir"
              inputMode="numeric"
              value={stokAkhir}
              onChange={(e) => setStokAkhir(e.target.value)}
              aria-invalid={Boolean(galat.stokAkhir)}
              className={KELAS_INPUT}
            />
            {galat.stokAkhir && <p className="mt-1 text-sm text-danger">{galat.stokAkhir}</p>}
            <p className="mt-1 text-sm text-muted">Selisih: {formatSelisih(selisih)}</p>
          </div>

          <div>
            <label htmlFor="alasan-penyesuaian" className="block text-sm font-medium text-ink">
              Alasan penyesuaian
            </label>
            <textarea
              id="alasan-penyesuaian"
              rows={3}
              value={alasan}
              onChange={(e) => setAlasan(e.target.value)}
              aria-invalid={Boolean(galat.alasan)}
              className={KELAS_INPUT}
            />
            {galat.alasan && <p className="mt-1 text-sm text-danger">{galat.alasan}</p>}
          </div>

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

export default DialogPenyesuaian