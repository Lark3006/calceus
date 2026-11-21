import { useEffect, useState } from 'react'
import { ambilPegawai, aturIzinPegawai, aturStatusPegawai, buatPegawai } from '../lib/penggunaApi'
import { DAFTAR_IZIN_PEGAWAI } from '../lib/pengguna'

const izinDari = (kunci) => DAFTAR_IZIN_PEGAWAI.filter((i) => (kunci ?? []).includes(i.key))
import { pesanGalatPengguna } from '../lib/pesanGalat'
import DialogTambahPegawai from '../components/DialogTambahPegawai'
import DialogIzinPegawai from '../components/DialogIzinPegawai'
import DialogStatusPegawai from '../components/DialogStatusPegawai'

const KELAS_TOMBOL =
  'rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-ink hover:bg-slate-50'

function PenggunaPage() {
  const [percobaan, setPercobaan] = useState(0)
  const [hasil, setHasil] = useState({ untuk: -1, data: [], galat: null })
  const [dialog, setDialog] = useState(null)
  const [pesan, setPesan] = useState(null)

  useEffect(() => {
    let dibatalkan = false
    ambilPegawai()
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

  const memuat = hasil.untuk !== percobaan

  function selesai(teks) {
    setDialog(null)
    setPesan(teks)
    setPercobaan((n) => n + 1)
  }

  async function tambah(isian) {
    await buatPegawai(isian)
    selesai('Pegawai ditambahkan. Atur izinnya agar bisa mengakses menu.')
  }

  async function simpanIzin(kunciIzin) {
    await aturIzinPegawai(dialog.pegawai.id, kunciIzin)
    selesai('Izin pegawai diperbarui.')
  }

  async function ubahStatus() {
    const aktifBaru = !dialog.pegawai.is_active
    await aturStatusPegawai(dialog.pegawai.id, aktifBaru)
    selesai(aktifBaru ? 'Pegawai diaktifkan.' : 'Pegawai dinonaktifkan.')
  }

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-navy">Manajemen Pengguna</h1>
          <p className="mt-1 text-sm text-muted">
            Kelola akun pegawai dan izin menunya. Akun Owner tidak ditampilkan di sini.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setPesan(null)
            setDialog({ jenis: 'tambah' })
          }}
          className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-navy"
        >
          Tambah Pegawai
        </button>
      </div>

      <div className="mt-6 rounded-2xl bg-white p-4 shadow-sm lg:p-6">
        {pesan && (
          <p role="status" className="mb-4 rounded-lg bg-green-50 px-3 py-2 text-sm text-success">
            {pesan}
          </p>
        )}

        {memuat && <p className="text-sm text-muted">Memuat daftar pegawai...</p>}

        {!memuat && hasil.galat && (
          <div role="alert" className="text-sm">
            <p className="text-danger">
              {hasil.galat.code === '42501' ? pesanGalatPengguna(hasil.galat) : 'Gagal memuat daftar pegawai.'}
            </p>
            <button
              type="button"
              onClick={() => setPercobaan((n) => n + 1)}
              className="mt-2 rounded-lg border border-slate-300 px-3 py-1.5 text-ink hover:bg-slate-50"
            >
              Coba lagi
            </button>
          </div>
        )}

        {!memuat && !hasil.galat && hasil.data.length === 0 && (
          <p className="text-sm text-muted">Belum ada pegawai.</p>
        )}

        {!memuat && !hasil.galat && hasil.data.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-190 text-left text-sm">
              <caption className="sr-only">Daftar pegawai</caption>
              <thead className="border-b border-slate-200 text-xs uppercase text-muted">
                <tr>
                  <th className="py-3 pr-4 font-medium">Nama</th>
                  <th className="py-3 pr-4 font-medium">Email</th>
                  <th className="py-3 pr-4 font-medium">Status</th>
                  <th className="py-3 pr-4 font-medium">Izin</th>
                  <th className="py-3 text-right font-medium">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {hasil.data.map((p) => (
                  <tr key={p.id}>
                    <td className="py-3 pr-4 font-medium text-ink">{p.full_name}</td>
                    <td className="py-3 pr-4 text-ink">{p.email}</td>
                    <td className="py-3 pr-4">
                      {p.is_active ? (
                        <span className="inline-block rounded-full bg-green-50 px-2.5 py-0.5 text-xs font-medium text-success">
                          Aktif
                        </span>
                      ) : (
                        <span className="inline-block rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-muted">
                          Nonaktif
                        </span>
                      )}
                    </td>
                    <td className="py-3 pr-4">
                      {izinDari(p.permission_keys).length === 0 ? (
                        <span className="text-muted">Tanpa izin</span>
                      ) : (
                        <ul className="flex flex-wrap gap-1.5">
                          {izinDari(p.permission_keys).map((i) => (
                            <li
                              key={i.key}
                              className="rounded-full bg-primary-soft px-2.5 py-0.5 text-xs font-medium text-primary"
                            >
                              {i.label}
                            </li>
                          ))}
                        </ul>
                      )}
                    </td>
                    <td className="py-3">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setPesan(null)
                            setDialog({ jenis: 'izin', pegawai: p })
                          }}
                          aria-label={`Atur izin ${p.full_name}`}
                          className={KELAS_TOMBOL}
                        >
                          Atur izin
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setPesan(null)
                            setDialog({ jenis: 'status', pegawai: p })
                          }}
                          aria-label={`${p.is_active ? 'Nonaktifkan' : 'Aktifkan'} ${p.full_name}`}
                          className={KELAS_TOMBOL}
                        >
                          {p.is_active ? 'Nonaktifkan' : 'Aktifkan'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {dialog?.jenis === 'tambah' && <DialogTambahPegawai onSimpan={tambah} onBatal={() => setDialog(null)} />}
      {dialog?.jenis === 'izin' && (
        <DialogIzinPegawai
          key={dialog.pegawai.id}
          pegawai={dialog.pegawai}
          onSimpan={simpanIzin}
          onBatal={() => setDialog(null)}
        />
      )}
      {dialog?.jenis === 'status' && (
        <DialogStatusPegawai
          key={dialog.pegawai.id}
          pegawai={dialog.pegawai}
          onKonfirmasi={ubahStatus}
          onBatal={() => setDialog(null)}
        />
      )}
    </div>
  )
}

export default PenggunaPage