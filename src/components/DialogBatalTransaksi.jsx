import { useEffect, useState } from 'react'
import { formatRupiah } from '../lib/format'
import { validasiAlasanBatal } from '../lib/kasir'
import { pesanGalatPembatalan } from '../lib/pesanGalat'

function DialogBatalTransaksi({ transaksi, onBatalkan, onTutup }) {
  const [alasan, setAlasan] = useState('')
  const [galat, setGalat] = useState(null)
  const [pesanUmum, setPesanUmum] = useState(null)
  const [menyimpan, setMenyimpan] = useState(false)

  useEffect(() => {
    const tangani = (event) => {
      if (event.key === 'Escape' && !menyimpan) onTutup()
    }
    window.addEventListener('keydown', tangani)
    return () => window.removeEventListener('keydown', tangani)
  }, [menyimpan, onTutup])

  async function handleSubmit(event) {
    event.preventDefault()
    setPesanUmum(null)

    const pesan = validasiAlasanBatal(alasan)
    setGalat(pesan)
    if (pesan) return

    setMenyimpan(true)
    try {
      await onBatalkan(alasan.trim())
    } catch (error) {
      setPesanUmum(pesanGalatPembatalan(error))
      setMenyimpan(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/40 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="judul-batal-transaksi"
        className="mt-8 w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
      >
        <h2 id="judul-batal-transaksi" className="text-xl font-bold text-navy">
          Batalkan Transaksi
        </h2>
        <p className="mt-2 text-sm text-ink">
          Transaksi {transaksi.transaction_number} senilai {formatRupiah(transaksi.total_amount)}.
        </p>
        <p className="mt-1 text-sm text-muted">
          Stok semua barang akan dikembalikan, dan pembatalan tidak dapat diurungkan.
        </p>

        <form onSubmit={handleSubmit} noValidate className="mt-4">
          <label htmlFor="alasan-batal" className="block text-sm font-medium text-ink">
            Alasan pembatalan
          </label>
          <textarea
            id="alasan-batal"
            rows={3}
            value={alasan}
            onChange={(e) => setAlasan(e.target.value)}
            aria-invalid={Boolean(galat)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-ink focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
          />
          {galat && <p className="mt-1 text-sm text-danger">{galat}</p>}

          {pesanUmum && (
            <p role="alert" className="mt-3 text-sm text-danger">
              {pesanUmum}
            </p>
          )}

          <div className="mt-4 flex justify-end gap-2">
            <button
              type="button"
              onClick={onTutup}
              disabled={menyimpan}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm text-ink hover:bg-slate-50 disabled:opacity-60"
            >
              Kembali
            </button>
            <button
              type="submit"
              disabled={menyimpan}
              className="rounded-lg bg-danger px-4 py-2 text-sm font-medium text-white hover:opacity-90 disabled:opacity-60"
            >
              {menyimpan ? 'Memproses...' : 'Batalkan Transaksi'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default DialogBatalTransaksi