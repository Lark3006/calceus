import { formatRupiah } from '../lib/format'
import { adaStok, ringkasUkuran } from '../lib/katalog'

const MAKS_UKURAN = 6

function KartuProdukKatalog({ produk, onBuka }) {
  const ukuran = ringkasUkuran(produk.varian)
  const tampil = ukuran.slice(0, MAKS_UKURAN)
  const sisa = ukuran.length - tampil.length

  return (
    <article data-testid="kartu-produk" className="flex h-full flex-col overflow-hidden rounded-2xl bg-white shadow-sm">
      {produk.gambar ? (
        <img src={produk.gambar} alt={produk.nama} loading="lazy" className="aspect-square w-full object-cover" />
      ) : (
        <div className="flex aspect-square w-full items-center justify-center bg-slate-100 text-sm text-muted">
          Tanpa foto
        </div>
      )}
      <div className="flex flex-1 flex-col gap-1 p-4">
        <p className="text-xs text-muted">{[produk.merek, produk.kategori].filter(Boolean).join(' · ')}</p>
        <h2 className="text-base font-semibold text-ink">{produk.nama}</h2>
        <p className="text-lg font-bold text-navy">{formatRupiah(produk.harga)}</p>
        {adaStok(produk) ? (
          <div className="mt-1 flex flex-wrap gap-1">
            {tampil.map((u) => (
              <span key={u} className="rounded-md border border-slate-200 px-1.5 py-0.5 text-xs text-ink">
                {u}
              </span>
            ))}
            {sisa > 0 && <span className="px-1.5 py-0.5 text-xs text-muted">{`+${sisa}`}</span>}
          </div>
        ) : (
          <div className="mt-1">
            <span className="inline-block rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-muted">
              Stok habis
            </span>
          </div>
        )}
        <button
          type="button"
          onClick={() => onBuka(produk)}
          aria-label={`Lihat detail ${produk.nama}`}
          className="mt-auto rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-ink hover:bg-slate-50"
        >
          Lihat detail
        </button>
      </div>
    </article>
  )
}

export default KartuProdukKatalog