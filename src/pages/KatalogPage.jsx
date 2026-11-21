import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search, X } from 'lucide-react'
import { ambilKatalog } from '../lib/katalogApi'
import {
  RENTANG_HARGA,
  URUTAN_KATALOG,
  daftarPilihan,
  daftarUkuran,
  saringKatalog,
  urutkanKatalog,
} from '../lib/katalog'
import { pesanGalatKatalog } from '../lib/pesanGalat'
import KartuProdukKatalog from '../components/KartuProdukKatalog'

const KELAS_KOLOM =
  'mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-ink focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30'

function Pilihan({ id, label, nilai, onUbah, children }) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-ink">
        {label}
      </label>
      <select id={id} value={nilai} onChange={(e) => onUbah(e.target.value)} className={KELAS_KOLOM}>
        {children}
      </select>
    </div>
  )
}

function KatalogPage() {
  const [params] = useSearchParams()
  const [percobaan, setPercobaan] = useState(0)
  const [hasil, setHasil] = useState({ untuk: -1, data: [], galat: null })
  const [kata, setKata] = useState('')
  const [kategori, setKategori] = useState(params.get('kategori') ?? '')
  const [ukuran, setUkuran] = useState('')
  const [harga, setHarga] = useState('semua')
  const [urutan, setUrutan] = useState('terbaru')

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
  const daftarUkuranOpsi = useMemo(() => daftarUkuran(hasil.data), [hasil.data])
  // Nilai yang tidak ada di pilihan (misalnya dari alamat) diabaikan agar tampilan tidak menyesatkan
  const kategoriAktif = daftarKategori.includes(kategori) ? kategori : ''
  const ukuranAktif = daftarUkuranOpsi.includes(ukuran) ? ukuran : ''

  const tampil = useMemo(
    () =>
      urutkanKatalog(saringKatalog(hasil.data, { kata, kategori: kategoriAktif, ukuran: ukuranAktif, harga }), urutan),
    [hasil.data, kata, kategoriAktif, ukuranAktif, harga, urutan],
  )
  const adaFilter = kata.trim() !== '' || kategoriAktif !== '' || ukuranAktif !== '' || harga !== 'semua'

  const labelHarga = RENTANG_HARGA.find((r) => r.id === harga)?.label
  const filterAktif = [
    kata.trim() && { id: 'kata', label: `“${kata.trim()}”`, hapus: () => setKata('') },
    kategoriAktif && { id: 'kategori', label: kategoriAktif, hapus: () => setKategori('') },
    ukuranAktif && { id: 'ukuran', label: `Ukuran ${ukuranAktif}`, hapus: () => setUkuran('') },
    harga !== 'semua' && { id: 'harga', label: labelHarga, hapus: () => setHarga('semua') },
  ].filter(Boolean)

  function resetFilter() {
    setKata('')
    setKategori('')
    setUkuran('')
    setHarga('semua')
  }

  return (
    <div>
      <section className="tetap-asli bg-gradient-to-br from-navy to-primary text-white">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:py-16">
          <h1 className="text-3xl font-bold sm:text-4xl">Katalog</h1>
          <p className="mt-2 max-w-xl text-primary-soft">
            Temukan sepasang yang pas. Lihat koleksi dan ukuran yang tersedia di Calceus.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 py-8">
        {memuat && (
          <div>
            <p role="status" className="sr-only">
              Memuat katalog...
            </p>
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-3" aria-hidden="true">
              {Array.from({ length: 6 }, (_, i) => (
                <div key={i} className="aspect-[4/5] animate-pulse rounded-2xl bg-surface motion-reduce:animate-none" />
              ))}
            </div>
          </div>
        )}

        {!memuat && hasil.galat && (
          <div role="alert" className="text-sm">
            <p className="text-danger">{pesanGalatKatalog(hasil.galat)}</p>
            <button
              type="button"
              onClick={() => setPercobaan((n) => n + 1)}
              className="mt-2 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-ink hover:bg-surface"
            >
              Coba lagi
            </button>
          </div>
        )}

        {!memuat && !hasil.galat && hasil.data.length === 0 && (
          <p className="text-sm text-muted">Belum ada produk.</p>
        )}

        {!memuat && !hasil.galat && hasil.data.length > 0 && (
          <>
            <div className="relative">
              <label htmlFor="cari-katalog" className="sr-only">
                Cari produk
              </label>
              <Search
                size={18}
                aria-hidden="true"
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-600"
              />
              <input
                id="cari-katalog"
                type="search"
                value={kata}
                onChange={(e) => setKata(e.target.value)}
                placeholder="Cari sepatu..."
                className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-3 text-sm text-ink focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
              />
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <Pilihan id="filter-kategori" label="Kategori" nilai={kategoriAktif} onUbah={setKategori}>
                <option value="">Semua kategori</option>
                {daftarKategori.map((k) => (
                  <option key={k} value={k}>
                    {k}
                  </option>
                ))}
              </Pilihan>
              <Pilihan id="filter-ukuran" label="Ukuran" nilai={ukuranAktif} onUbah={setUkuran}>
                <option value="">Semua ukuran</option>
                {daftarUkuranOpsi.map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </Pilihan>
              <Pilihan id="filter-harga" label="Harga" nilai={harga} onUbah={setHarga}>
                {RENTANG_HARGA.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.label}
                  </option>
                ))}
              </Pilihan>
              <Pilihan id="urutan-katalog" label="Urutkan" nilai={urutan} onUbah={setUrutan}>
                {URUTAN_KATALOG.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.label}
                  </option>
                ))}
              </Pilihan>
            </div>

            {filterAktif.length > 0 && (
              <div className="mt-4 flex flex-wrap items-center gap-2" aria-label="Filter aktif">
                <span className="text-sm text-muted">Filter aktif:</span>
                {filterAktif.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={f.hapus}
                    aria-label={`Hapus filter ${f.label}`}
                    className="inline-flex items-center gap-1.5 rounded-full bg-primary-soft px-3 py-1 text-sm font-medium text-navy hover:bg-primary hover:text-white"
                  >
                    {f.label}
                    <X size={14} aria-hidden="true" />
                  </button>
                ))}
              </div>
            )}

            <div className="mt-4 flex items-center justify-between">
              <p role="status" className="text-sm text-muted">{`${tampil.length} produk`}</p>
              {adaFilter && (
                <button type="button" onClick={resetFilter} className="text-sm font-medium text-primary hover:underline">
                  Reset filter
                </button>
              )}
            </div>

            {tampil.length === 0 ? (
              <div className="mt-8 rounded-2xl bg-surface px-6 py-12 text-center">
                <p className="text-lg font-semibold text-navy">Produk tidak ditemukan</p>
                <p className="mt-1 text-sm text-slate-600">Coba ubah kata kunci atau filter yang dipakai.</p>
              </div>
            ) : (
              <div className="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-3">
                {tampil.map((p) => (
                  <KartuProdukKatalog key={p.id} produk={p} />
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}

export default KatalogPage