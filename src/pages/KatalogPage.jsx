import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ambilKatalog } from '../lib/katalogApi'
import { URUTAN_KATALOG, daftarPilihan, saringKatalog, urutkanKatalog } from '../lib/katalog'
import { pesanGalatKatalog } from '../lib/pesanGalat'
import KartuProdukKatalog from '../components/KartuProdukKatalog'
import DialogProdukKatalog from '../components/DialogProdukKatalog'

const KELAS_KOLOM =
  'mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-ink focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30'

function KatalogPage() {
  const [percobaan, setPercobaan] = useState(0)
  const [hasil, setHasil] = useState({ untuk: -1, data: [], galat: null })
  const [kata, setKata] = useState('')
  const [kategori, setKategori] = useState('')
  const [merek, setMerek] = useState('')
  const [urutan, setUrutan] = useState('nama')
  const [dipilih, setDipilih] = useState(null)

  useEffect(() => {
    let dibatalkan = false
    ambilKatalog()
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
  const daftarKategori = useMemo(() => daftarPilihan(hasil.data, 'kategori'), [hasil.data])
  const daftarMerek = useMemo(() => daftarPilihan(hasil.data, 'merek'), [hasil.data])
  const tampil = useMemo(
    () => urutkanKatalog(saringKatalog(hasil.data, { kata, kategori, merek }), urutan),
    [hasil.data, kata, kategori, merek, urutan],
  )
  const adaFilter = kata.trim() !== '' || kategori !== '' || merek !== ''

  function hapusFilter() {
    setKata('')
    setKategori('')
    setMerek('')
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <span className="text-lg font-bold text-navy">Calceus</span>
          <Link to="/login" className="text-sm text-primary hover:underline">
            Masuk staf
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6">
        <h1 className="text-2xl font-bold text-navy">Katalog Sepatu</h1>
        <p className="mt-1 text-sm text-muted">
          Lihat koleksi dan ukuran yang tersedia. Harga dan ketersediaan dapat berubah sewaktu-waktu.
        </p>

        {memuat && <p className="mt-6 text-sm text-muted">Memuat katalog...</p>}

        {!memuat && hasil.galat && (
          <div role="alert" className="mt-6 text-sm">
            <p className="text-danger">{pesanGalatKatalog(hasil.galat)}</p>
            <button
              type="button"
              onClick={() => setPercobaan((n) => n + 1)}
              className="mt-2 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-ink hover:bg-slate-50"
            >
              Coba lagi
            </button>
          </div>
        )}

        {!memuat && !hasil.galat && hasil.data.length === 0 && (
          <p className="mt-6 text-sm text-muted">Belum ada produk.</p>
        )}

        {!memuat && !hasil.galat && hasil.data.length > 0 && (
          <>
            <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label htmlFor="cari-katalog" className="block text-sm font-medium text-ink">
                  Cari produk
                </label>
                <input
                  id="cari-katalog"
                  type="search"
                  value={kata}
                  onChange={(e) => setKata(e.target.value)}
                  placeholder="Nama atau merek"
                  className={KELAS_KOLOM}
                />
              </div>
              <div>
                <label htmlFor="filter-kategori" className="block text-sm font-medium text-ink">
                  Kategori
                </label>
                <select
                  id="filter-kategori"
                  value={kategori}
                  onChange={(e) => setKategori(e.target.value)}
                  className={KELAS_KOLOM}
                >
                  <option value="">Semua kategori</option>
                  {daftarKategori.map((k) => (
                    <option key={k} value={k}>
                      {k}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="filter-merek" className="block text-sm font-medium text-ink">
                  Merek
                </label>
                <select
                  id="filter-merek"
                  value={merek}
                  onChange={(e) => setMerek(e.target.value)}
                  className={KELAS_KOLOM}
                >
                  <option value="">Semua merek</option>
                  {daftarMerek.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="urutan-katalog" className="block text-sm font-medium text-ink">
                  Urutkan
                </label>
                <select
                  id="urutan-katalog"
                  value={urutan}
                  onChange={(e) => setUrutan(e.target.value)}
                  className={KELAS_KOLOM}
                >
                  {URUTAN_KATALOG.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between">
              <p role="status" className="text-sm text-muted">{`${tampil.length} produk`}</p>
              {adaFilter && (
                <button type="button" onClick={hapusFilter} className="text-sm text-primary hover:underline">
                  Hapus filter
                </button>
              )}
            </div>

            {tampil.length === 0 ? (
              <p className="mt-6 text-sm text-muted">Tidak ada produk yang cocok.</p>
            ) : (
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                {tampil.map((p) => (
                  <KartuProdukKatalog key={p.id} produk={p} onBuka={setDipilih} />
                ))}
              </div>
            )}
          </>
        )}
      </main>

      {dipilih && <DialogProdukKatalog produk={dipilih} onTutup={() => setDipilih(null)} />}
    </div>
  )
}

export default KatalogPage