import { useEffect, useState } from 'react'
import { validasiPegawaiBaru } from '../lib/pengguna'
import { pesanGalatPengguna } from '../lib/pesanGalat'

const KELAS_INPUT =
  'mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-ink focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30'

function DialogTambahPegawai({ onSimpan, onBatal }) {
  const [isian, setIsian] = useState({ fullName: '', email: '', password: '' })
  const [tampil, setTampil] = useState(false)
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

  function ubah(kolom) {
    return (event) => setIsian((lama) => ({ ...lama, [kolom]: event.target.value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setPesanUmum(null)

    const { galat: hasil, data } = validasiPegawaiBaru(isian)
    setGalat(hasil)
    if (Object.keys(hasil).length > 0) return

    setMenyimpan(true)
    try {
      await onSimpan(data)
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
        aria-labelledby="judul-tambah-pegawai"
        className="mt-8 w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
      >
        <h2 id="judul-tambah-pegawai" className="text-xl font-bold text-navy">
          Tambah Pegawai
        </h2>
        <p className="mt-1 text-sm text-muted">
          Pegawai baru belum punya izin apa pun. Atur izinnya setelah akun dibuat.
        </p>

        <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-4">
          <div>
            <label htmlFor="nama-pegawai" className="block text-sm font-medium text-ink">
              Nama lengkap
            </label>
            <input
              id="nama-pegawai"
              type="text"
              value={isian.fullName}
              onChange={ubah('fullName')}
              aria-invalid={Boolean(galat.fullName)}
              className={KELAS_INPUT}
            />
            {galat.fullName && <p className="mt-1 text-sm text-danger">{galat.fullName}</p>}
          </div>

          <div>
            <label htmlFor="email-pegawai" className="block text-sm font-medium text-ink">
              Email
            </label>
            <input
              id="email-pegawai"
              type="email"
              value={isian.email}
              onChange={ubah('email')}
              aria-invalid={Boolean(galat.email)}
              className={KELAS_INPUT}
            />
            {galat.email && <p className="mt-1 text-sm text-danger">{galat.email}</p>}
          </div>

          <div>
            <label htmlFor="password-pegawai" className="block text-sm font-medium text-ink">
              Password awal
            </label>
            <div className="flex gap-2">
              <input
                id="password-pegawai"
                type={tampil ? 'text' : 'password'}
                autoComplete="new-password"
                value={isian.password}
                onChange={ubah('password')}
                aria-invalid={Boolean(galat.password)}
                className={KELAS_INPUT}
              />
              <button
                type="button"
                onClick={() => setTampil((t) => !t)}
                className="mt-1 shrink-0 rounded-lg border border-slate-300 px-3 text-sm text-ink hover:bg-slate-50"
              >
                {tampil ? 'Sembunyikan' : 'Tampilkan'}
              </button>
            </div>
            {galat.password && <p className="mt-1 text-sm text-danger">{galat.password}</p>}
            <p className="mt-1 text-xs text-muted">
              Berikan password ini langsung kepada pegawai. Saat ini pegawai belum bisa menggantinya sendiri.
            </p>
          </div>

          {pesanUmum && (
            <p role="alert" className="text-sm text-danger">
              {pesanUmum}
            </p>
          )}

          <div className="flex justify-end gap-2">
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
              {menyimpan ? 'Membuat...' : 'Buat Akun'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default DialogTambahPegawai