import { useEffect } from 'react'
import { formatRupiah } from '../lib/format'
import { urutkanVarian } from '../lib/katalog'

function DialogProdukKatalog({ produk, onTutup }) {
  useEffect(() => {
    const tangani = (event) => {
      if (event.key === 'Escape') onTutup()
    }
    window.addEventListener('keydown', tangani)
    return () => window.removeEventListener('keydown', tangani)
  }, [onTutup])

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/40 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="judul-produk-katalog"
        className="mt-8 w-full max-w-xl rounded-2xl bg-white p-6 shadow-xl"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="judul-produk-katalog" className="text-xl font-bold text-navy">
              {produk.nama}
            </h2>
            <p className="mt-1 text-lg font-semibold text-ink">{formatRupiah(produk.harga)}</p>
          </div>
          <button
            type="button"
            onClick={onTutup}
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-ink hover:bg-slate-50"
          >
            Tutup
          </button>
        </div>

        <div className="mt-6 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 text-xs uppercase text-muted">
              <tr>
                <th className="py-2 pr-3 font-medium">Ukuran</th>
                <th className="py-2 pr-3 font-medium">Warna</th>
                <th className="py-2 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {urutkanVarian(produk.varian).map((varian) => (
                <tr key={varian.id}>
                  <td className="py-2 pr-3 text-ink">{varian.ukuran}</td>
                  <td className="py-2 pr-3 text-ink">{varian.warna}</td>
                  <td className="py-2 text-ink">{varian.tersedia ? 'Tersedia' : 'Habis'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default DialogProdukKatalog
