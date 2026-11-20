import { useEffect, useState } from 'react'
import { pesanGalatPengguna } from '../lib/pesanGalat'

function DialogStatusPegawai({ pegawai, onKonfirmasi, onBatal }) {
  const aktifkan = !pegawai.is_active
  const [pesanUmum, setPesanUmum] = useState(null)
  const [memproses, setMemproses] = useState(false)

  useEffect(() => {
    const tangani = (event) => {
      if (event.key === 'Escape' && !memproses) onBatal()
    }
    window.addEventListener('keydown', tangani)
    return () => window.removeEventListener('keydown', tangani)
  }, [memproses, onBatal])

  async function konfirmasi() {
    setPesanUmum(null)
    setMemproses(true)
    try {
      await onKonfirmasi()
    } catch (error) {
      setPesanUmum(pesanGalatPengguna(error))
      setMemproses(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/40 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="judul-status-pegawai"
        className="mt-8 w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
      >
        <h2 id="judul-status-pegawai" className="text-xl font-bold text-navy">
          {aktifkan ? 'Aktifkan Pegawai' : 'Nonaktifkan Pegawai'}
        </h2>
        <p className="mt-2 text-sm text-ink">
          {aktifkan
            ? `Aktifkan kembali ${pegawai.full_name}? Pegawai dapat bekerja lagi sesuai izinnya.`
            : `Nonaktifkan ${pegawai.full_name}? Pegawai tidak akan dapat bekerja di sistem sampai diaktifkan kembali. Riwayat transaksinya tetap tersimpan.`}
        </p>

        {pesanUmum && (
          <p role="alert" className="mt-3 text-sm text-danger">
            {pesanUmum}
          </p>
        )}

        <div className="mt-4 flex justify-end gap-2">
          <button
            type="button"
            onClick={onBatal}
            disabled={memproses}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm text-ink hover:bg-slate-50 disabled:opacity-60"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={konfirmasi}
            disabled={memproses}
            className={`rounded-lg px-4 py-2 text-sm font-medium text-white hover:opacity-90 disabled:opacity-60 ${
              aktifkan ? 'bg-primary' : 'bg-danger'
            }`}
          >
            {memproses ? 'Memproses...' : aktifkan ? 'Ya, aktifkan' : 'Ya, nonaktifkan'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default DialogStatusPegawai