import { useEffect, useState } from 'react'
import { DAFTAR_IZIN_PEGAWAI, izinBerubah } from '../lib/pengguna'
import { pesanGalatPengguna } from '../lib/pesanGalat'

function DialogIzinPegawai({ pegawai, onSimpan, onBatal }) {
  const awal = pegawai.permission_keys ?? []
  const [dipilih, setDipilih] = useState(awal)
  const [pesanUmum, setPesanUmum] = useState(null)
  const [menyimpan, setMenyimpan] = useState(false)

  useEffect(() => {
    const tangani = (event) => {
      if (event.key === 'Escape' && !menyimpan) onBatal()
    }
    window.addEventListener('keydown', tangani)
    return () => window.removeEventListener('keydown', tangani)
  }, [menyimpan, onBatal])

  function pilih(kunci) {
    setDipilih((lama) => (lama.includes(kunci) ? lama.filter((k) => k !== kunci) : [...lama, kunci]))
  }

  async function simpan() {
    setPesanUmum(null)
    setMenyimpan(true)
    try {
      await onSimpan(DAFTAR_IZIN_PEGAWAI.filter((i) => dipilih.includes(i.key)).map((i) => i.key))
    } catch (error) {
      setPesanUmum(pesanGalatPengguna(error))
      setMenyimpan(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/40 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="judul-izin-pegawai"
        className="mt-8 w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
      >
        <h2 id="judul-izin-pegawai" className="text-xl font-bold text-navy">
          Atur Izin
        </h2>
        <p className="mt-1 text-sm text-muted">
          {`Pilih menu yang boleh dibuka oleh ${pegawai.full_name}. Izin Pengguna hanya untuk Owner.`}
        </p>

        <fieldset className="mt-4 space-y-2">
          <legend className="sr-only">Izin menu</legend>
          {DAFTAR_IZIN_PEGAWAI.map((izin) => (
            <label key={izin.key} className="flex items-center gap-2 text-sm text-ink">
              <input
                type="checkbox"
                checked={dipilih.includes(izin.key)}
                onChange={() => pilih(izin.key)}
                className="h-4 w-4"
              />
              {izin.label}
            </label>
          ))}
        </fieldset>

        {pesanUmum && (
          <p role="alert" className="mt-3 text-sm text-danger">
            {pesanUmum}
          </p>
        )}

        <div className="mt-4 flex justify-end gap-2">
          <button
            type="button"
            onClick={onBatal}
            disabled={menyimpan}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm text-ink hover:bg-slate-50 disabled:opacity-60"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={simpan}
            disabled={menyimpan || !izinBerubah(awal, dipilih)}
            className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-navy disabled:opacity-60"
          >
            {menyimpan ? 'Menyimpan...' : 'Simpan Izin'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default DialogIzinPegawai