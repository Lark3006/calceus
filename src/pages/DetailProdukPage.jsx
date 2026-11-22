import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ambilDetailProduk } from '../lib/katalogApi'
import { adaStok, urutkanVarian } from '../lib/katalog'
import { formatRupiah } from '../lib/format'
import { pesanGalatKatalog } from '../lib/pesanGalat'

function DetailProdukPage() {
  const { id } = useParams()
  const [percobaan, setPercobaan] = useState(0)
  const [hasil, setHasil] = useState({ untuk: '', produk: null, galat: null })
  const [pilihan, setPilihan] = useState('')

  const kunci = `${id}|${percobaan}`

  useEffect(() => {
    let dibatalkan = false
    const kunciIni = `${id}|${percobaan}`
    ambilDetailProduk(id)
      .then((produk) => {
        if (!dibatalkan) setHasil({ untuk: kunciIni, produk, galat: null })
      })
      .catch((galat) => {
        if (!dibatalkan) setHasil({ untuk: kunciIni, produk: null, galat })
      })
    return () => {
      dibatalkan = true
    }
  }, [id, percobaan])

  const memuat = hasil.untuk !== kunci
  const produk = hasil.produk
  const terpilih = produk?.varian.find((v) => v.id === pilihan)

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <Link to="/katalog" className="text-sm font-medium text-primary hover:underline">
        ← Kembali ke katalog
      </Link>

      {memuat && (
        <p role="status" className="mt-6 text-sm text-muted">
          Memuat produk...
        </p>
      )}

      {!memuat && hasil.galat && (
        <div role="alert" className="mt-6 text-sm">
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

      {!memuat && !hasil.galat && !produk && (
        <div className="mt-8 rounded-2xl bg-surface px-6 py-12 text-center">
          <p className="text-lg font-semibold text-navy">Produk tidak ditemukan.</p>
          <p className="mt-1 text-sm text-slate-600">Produk ini mungkin sudah tidak dijual.</p>
        </div>
      )}

      {!memuat && produk && (
        <div className="mt-6 grid gap-8 md:grid-cols-2">
          <div className="aspect-square overflow-hidden rounded-2xl bg-surface">
            {produk.gambar ? (
              <img src={produk.gambar} alt={produk.nama} className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-sm text-slate-600">Tanpa foto</div>
            )}
          </div>

          <div>
            <p className="text-sm text-muted">{[produk.merek, produk.kategori].filter(Boolean).join(' · ')}</p>
            <h1 className="mt-1 text-3xl font-bold text-navy">{produk.nama}</h1>
            <p className="mt-3 text-2xl font-bold text-navy">{formatRupiah(produk.harga)}</p>
            {produk.deskripsi && <p className="mt-4 whitespace-pre-line text-ink">{produk.deskripsi}</p>}

            <div className="mt-6">
              <label htmlFor="pilih-varian" className="block text-sm font-medium text-ink">
                Ukuran dan warna
              </label>
              <select
                id="pilih-varian"
                value={pilihan}
                onChange={(e) => setPilihan(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-ink focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
              >
                <option value="">Pilih ukuran dan warna</option>
                {urutkanVarian(produk.varian).map((v) => (
                  <option key={v.id} value={v.id}>
                    {`${v.ukuran} — ${v.warna}${v.tersedia ? '' : ' (Habis)'}`}
                  </option>
                ))}
              </select>
              <p role="status" className="mt-2 text-sm">
                {!terpilih && <span className="text-slate-600">Pilih ukuran untuk melihat ketersediaan.</span>}
                {terpilih && terpilih.tersedia && (
                  <span className="font-medium text-emerald-700">{`Ukuran ${terpilih.ukuran}, ${terpilih.warna}: tersedia.`}</span>
                )}
                {terpilih && !terpilih.tersedia && (
                  <span className="font-medium text-slate-600">{`Ukuran ${terpilih.ukuran}, ${terpilih.warna}: stok habis.`}</span>
                )}
              </p>
              {!adaStok(produk) && <p className="mt-2 text-sm text-slate-600">Semua ukuran produk ini sedang habis.</p>}
            </div>

            <p className="mt-6 text-xs text-muted">Harga dan ketersediaan dapat berubah sewaktu-waktu.</p>
          </div>
        </div>
      )}
    </div>
  )
}

export default DetailProdukPage