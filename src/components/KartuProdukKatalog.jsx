import { Link } from 'react-router-dom'
import { ImageOff } from 'lucide-react'
import { formatRupiah } from '../lib/format'
import { adaStok, ringkasUkuran } from '../lib/katalog'

const MAKS_UKURAN = 5

function KartuProdukKatalog({ produk }) {
  const ukuran = ringkasUkuran(produk.varian)
  const tampil = ukuran.slice(0, MAKS_UKURAN)
  const sisa = ukuran.length - tampil.length
  const tersedia = adaStok(produk)

  return (
    <Link
      to={`/katalog/${produk.id}`}
      data-testid="kartu-produk"
      className="group block overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200 transition hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-surface">
        {produk.gambar ? (
          <img
            src={produk.gambar}
            alt={produk.nama}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-sm text-slate-500">
            <ImageOff size={22} aria-hidden="true" />
            <span>Tanpa foto</span>
          </div>
        )}
        {!tersedia && (
          <span className="absolute left-3 top-3 rounded-full bg-navy px-2.5 py-0.5 text-xs font-medium text-white">
            Stok habis
          </span>
        )}
      </div>
      <div className="p-4">
        <p className="text-xs text-muted">{[produk.merek, produk.kategori].filter(Boolean).join(' · ')}</p>
        <h2 className="mt-1 text-base font-semibold text-navy">{produk.nama}</h2>
        <p className="mt-1 text-lg font-bold text-navy">{formatRupiah(produk.harga)}</p>
        {tersedia && tampil.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1">
            {tampil.map((u) => (
              <span key={u} className="rounded-md border border-slate-200 px-1.5 py-0.5 text-xs text-ink">
                {u}
              </span>
            ))}
            {sisa > 0 && <span className="px-1.5 py-0.5 text-xs text-muted">{`+${sisa}`}</span>}
          </div>
        )}
      </div>
    </Link>
  )
}

export default KartuProdukKatalog