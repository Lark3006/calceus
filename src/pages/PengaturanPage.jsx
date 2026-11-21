import { useEffect, useState } from 'react'
import { ExternalLink, Plus, Trash2 } from 'lucide-react'
import { TOKO } from '../config/toko'
import { ambilInfoToko, simpanInfoToko } from '../lib/pengaturanApi'
import { gabungInfoToko, lupakanInfoToko } from '../hooks/useInfoToko'
import { MAKS_SOSIAL, validasiInfoToko } from '../lib/toko'
import { pesanGalatSimpan } from '../lib/pesanGalat'

const KELAS_DASAR =
  'rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-ink focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30'
const KELAS_INPUT = `mt-1 w-full ${KELAS_DASAR}`

function Kolom({ id, label, petunjuk, galat, children }) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-ink">
        {label}
      </label>
      {children}
      {galat ? (
        <p className="mt-1 text-sm text-danger">{galat}</p>
      ) : (
        petunjuk && <p className="mt-1 text-xs text-muted">{petunjuk}</p>
      )}
    </div>
  )
}

function dariBaris(baris) {
  const info = gabungInfoToko(TOKO, baris)
  return {
    alamat: info.alamat ?? '',
    telepon: info.telepon ?? '',
    email: info.email ?? '',
    jamBuka: info.jamBuka ?? '',
    mediaSosial: (info.mediaSosial ?? []).map((s) => ({ nama: s.nama ?? '', url: s.url ?? '' })),
  }
}

function PengaturanPage() {
  const [percobaan, setPercobaan] = useState(0)
  const [muat, setMuat] = useState({ untuk: -1, galat: null })
  const [nilai, setNilai] = useState(null)
  const [galat, setGalat] = useState({})
  const [menyimpan, setMenyimpan] = useState(false)
  const [pesan, setPesan] = useState(null)

  useEffect(() => {
    let dibatalkan = false
    ambilInfoToko()
      .then((baris) => {
        if (dibatalkan) return
        setNilai(dariBaris(baris))
        setMuat({ untuk: percobaan, galat: null })
      })
      .catch((error) => {
        if (!dibatalkan) setMuat({ untuk: percobaan, galat: error })
      })
    return () => {
      dibatalkan = true
    }
  }, [percobaan])

  const memuat = muat.untuk !== percobaan

  const ubah = (kolom) => (e) => setNilai((lama) => ({ ...lama, [kolom]: e.target.value }))
  const ubahSosial = (i, kolom) => (e) =>
    setNilai((lama) => ({
      ...lama,
      mediaSosial: lama.mediaSosial.map((s, j) => (j === i ? { ...s, [kolom]: e.target.value } : s)),
    }))
  const tambahSosial = () =>
    setNilai((lama) => ({ ...lama, mediaSosial: [...lama.mediaSosial, { nama: '', url: '' }] }))
  const hapusSosial = (i) =>
    setNilai((lama) => ({ ...lama, mediaSosial: lama.mediaSosial.filter((_, j) => j !== i) }))

  async function simpan(event) {
    event.preventDefault()
    setPesan(null)
    const hasil = validasiInfoToko(nilai)
    setGalat(hasil)
    if (Object.keys(hasil).length > 0) return

    setMenyimpan(true)
    try {
      const baris = await simpanInfoToko(nilai)
      lupakanInfoToko()
      setNilai(dariBaris(baris))
      setPesan({ jenis: 'sukses', teks: 'Info toko disimpan. Website sudah memakai data terbaru.' })
    } catch (error) {
      setPesan({ jenis: 'galat', teks: pesanGalatSimpan(error, 'info toko') })
    } finally {
      setMenyimpan(false)
    }
  }

  return (
    <div className="max-w-3xl">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-navy">Pengaturan</h1>
          <p className="mt-1 text-sm text-muted">
            Info toko yang tampil di halaman Kontak, Tentang Kami, dan footer website.
          </p>
        </div>
        <a
          href="/kontak"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-ink hover:bg-slate-50"
        >
          <ExternalLink size={16} aria-hidden="true" />
          Lihat halaman Kontak
        </a>
      </div>

      {memuat && <p className="mt-6 text-sm text-muted">Memuat pengaturan...</p>}

      {!memuat && muat.galat && (
        <div role="alert" className="mt-6 text-sm">
          <p className="text-danger">Gagal memuat pengaturan.</p>
          <button
            type="button"
            onClick={() => setPercobaan((n) => n + 1)}
            className="mt-2 rounded-lg border border-slate-300 px-3 py-1.5 text-ink hover:bg-slate-50"
          >
            Coba lagi
          </button>
        </div>
      )}

      {!memuat && !muat.galat && nilai && (
        <form onSubmit={simpan} noValidate className="mt-6 space-y-6">
          <section className="space-y-4 rounded-2xl bg-white p-4 shadow-sm lg:p-6">
            <h2 className="text-lg font-bold text-navy">Kontak toko</h2>
            <Kolom id="alamat" label="Alamat" galat={galat.alamat} petunjuk="Dipakai juga untuk peta Google Maps.">
              <textarea id="alamat" rows={3} value={nilai.alamat} onChange={ubah('alamat')} className={KELAS_INPUT} />
            </Kolom>
            <div className="grid gap-4 sm:grid-cols-2">
              <Kolom id="telepon" label="Telepon / WhatsApp" galat={galat.telepon} petunjuk="Contoh: +62 812 3456 7890">
                <input id="telepon" type="tel" value={nilai.telepon} onChange={ubah('telepon')} className={KELAS_INPUT} />
              </Kolom>
              <Kolom id="email" label="Email" galat={galat.email}>
                <input id="email" type="email" value={nilai.email} onChange={ubah('email')} className={KELAS_INPUT} />
              </Kolom>
            </div>
            <Kolom id="jam-buka" label="Jam buka" galat={galat.jamBuka} petunjuk="Contoh: Senin–Sabtu, 10.00–21.00 WIB">
              <input id="jam-buka" value={nilai.jamBuka} onChange={ubah('jamBuka')} className={KELAS_INPUT} />
            </Kolom>
          </section>

          <section className="rounded-2xl bg-white p-4 shadow-sm lg:p-6">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-lg font-bold text-navy">Media sosial</h2>
              {nilai.mediaSosial.length < MAKS_SOSIAL && (
                <button
                  type="button"
                  onClick={tambahSosial}
                  className="flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-ink hover:bg-slate-50"
                >
                  <Plus size={16} aria-hidden="true" />
                  Tambah
                </button>
              )}
            </div>
            {nilai.mediaSosial.length === 0 ? (
              <p className="mt-4 text-sm text-muted">Belum ada media sosial.</p>
            ) : (
              <ul className="mt-4 space-y-3">
                {nilai.mediaSosial.map((s, i) => (
                  <li key={i}>
                    <div className="flex gap-2">
                      <input
                        aria-label={`Nama media sosial ${i + 1}`}
                        placeholder="Instagram"
                        value={s.nama}
                        onChange={ubahSosial(i, 'nama')}
                        className={`${KELAS_DASAR} w-32 shrink-0 sm:w-40`}
                      />
                      <input
                        aria-label={`Tautan media sosial ${i + 1}`}
                        placeholder="https://instagram.com/calceus"
                        value={s.url}
                        onChange={ubahSosial(i, 'url')}
                        className={`${KELAS_DASAR} min-w-0 flex-1`}
                      />
                      <button
                        type="button"
                        onClick={() => hapusSosial(i)}
                        aria-label={`Hapus media sosial ${i + 1}`}
                        className="shrink-0 rounded-lg border border-red-200 px-2.5 text-danger hover:bg-red-50"
                      >
                        <Trash2 size={16} aria-hidden="true" />
                      </button>
                    </div>
                    {galat[`sosial_${i}`] && <p className="mt-1 text-sm text-danger">{galat[`sosial_${i}`]}</p>}
                  </li>
                ))}
              </ul>
            )}
          </section>

          {pesan && (
            <p
              role="status"
              className={`rounded-lg px-3 py-2 text-sm ${
                pesan.jenis === 'sukses' ? 'bg-green-50 text-success' : 'bg-red-50 text-danger'
              }`}
            >
              {pesan.teks}
            </p>
          )}

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={menyimpan}
              className="rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-white hover:bg-navy disabled:opacity-60"
            >
              {menyimpan ? 'Menyimpan...' : 'Simpan Pengaturan'}
            </button>
          </div>
        </form>
      )}
    </div>
  )
}

export default PengaturanPage
