import { useEffect, useMemo, useState } from 'react'
import { validasiBerkasGambar } from '../lib/gambarProduk'

const KELAS_TOMBOL =
  'cursor-pointer rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-ink hover:bg-slate-50 focus-within:ring-2 focus-within:ring-primary/30'

// nilai = { berkas, hapus }: berkas baru yang dipilih, atau tanda untuk menghapus foto yang ada
function FotoProdukField({ urlSaatIni, nilai, onUbah }) {
  const [galat, setGalat] = useState(null)
  const pratinjau = useMemo(() => (nilai.berkas ? URL.createObjectURL(nilai.berkas) : null), [nilai.berkas])

  useEffect(() => {
    return () => {
      if (pratinjau) URL.revokeObjectURL(pratinjau)
    }
  }, [pratinjau])

  const fotoTampil = pratinjau ?? (nilai.hapus ? null : urlSaatIni)

  function pilihBerkas(event) {
    const berkas = event.target.files?.[0]
    event.target.value = ''
    if (!berkas) return
    const pesan = validasiBerkasGambar(berkas)
    setGalat(pesan)
    if (!pesan) onUbah({ berkas, hapus: false })
  }

  function hapus() {
    setGalat(null)
    onUbah({ berkas: null, hapus: Boolean(urlSaatIni) })
  }

  return (
    <div>
      <span className="block text-sm font-medium text-ink">Foto produk</span>
      <div className="mt-1 flex items-center gap-4">
        <div className="flex h-28 w-28 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-slate-100 text-xs text-muted">
          {fotoTampil ? (
            <img src={fotoTampil} alt="Foto produk" className="h-full w-full object-cover" />
          ) : (
            'Belum ada foto'
          )}
        </div>
        <div className="space-y-2">
          <div className="flex flex-wrap gap-2">
            <label htmlFor="foto-produk" className={KELAS_TOMBOL}>
              {fotoTampil ? 'Ganti foto' : 'Pilih foto'}
            </label>
            {fotoTampil && (
              <button
                type="button"
                onClick={hapus}
                className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-ink hover:bg-slate-50"
              >
                Hapus foto
              </button>
            )}
          </div>
          <p className="text-xs text-muted">JPEG, PNG, atau WebP. Foto dikecilkan otomatis sebelum diunggah.</p>
        </div>
        <input
          id="foto-produk"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={pilihBerkas}
          className="sr-only"
        />
      </div>
      {galat && (
        <p role="alert" className="mt-1 text-sm text-danger">
          {galat}
        </p>
      )}
    </div>
  )
}

export default FotoProdukField