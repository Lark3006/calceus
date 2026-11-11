import { useEffect, useMemo, useState } from 'react'
import { Package, Search } from 'lucide-react'
import { ambilDaftarProduk } from '../lib/produkApi'
import { formatRupiah } from '../lib/format'
import { ringkasStok } from '../lib/stok'

function Lencana({ kelas, children }) {
  return (
    <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${kelas}`}>
      {children}
    </span>
  )
}

function ProdukPage() {
  const [percobaan, setPercobaan] = useState(0)
  const [hasil, setHasil] = useState({ untuk: -1, data: [], galat: null })
  const [cari, setCari] = useState('')

  useEffect(() => {
    let dibatalkan = false
    ambilDaftarProduk()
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

  const baris = useMemo(() => {
    const kata = cari.trim().toLowerCase()
    if (!kata) return hasil.data
    return hasil.data.filter(
      (p) =>
        p.product_name.toLowerCase().includes(kata) ||
        (p.brands?.brand_name ?? '').toLowerCase().includes(kata),
    )
  }, [hasil.data, cari])

  return (
    <div>
      <h1 className="text-2xl font-bold text-navy">Data Produk</h1>
      <p className="mt-1 text-sm text-muted">Kelola seluruh produk sepatu di toko Anda.</p>

      <div className="mt-6 rounded-2xl bg-white p-4 shadow-sm lg:p-6">
        <div className="relative max-w-sm">
          <Search
            size={16}
            aria-hidden="true"
            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted"
          />
          <input
            type="search"
            aria-label="Cari produk"
            placeholder="Cari nama atau merek"
            value={cari}
            onChange={(e) => setCari(e.target.value)}
            className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm text-ink focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
          />
        </div>

        {memuat && <p className="mt-6 text-sm text-muted">Memuat produk...</p>}

        {!memuat && hasil.galat && (
          <div role="alert" className="mt-6 text-sm">
            <p className="text-danger">Gagal memuat data produk.</p>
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
          <p className="mt-6 text-sm text-muted">Belum ada produk.</p>
        )}

        {!memuat && !hasil.galat && hasil.data.length > 0 && baris.length === 0 && (
          <p className="mt-6 text-sm text-muted">Tidak ada produk yang cocok.</p>
        )}

        {!memuat && !hasil.galat && baris.length > 0 && (
          <div className="mt-6 overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <caption className="sr-only">Daftar produk</caption>
              <thead className="border-b border-slate-200 text-xs uppercase text-muted">
                <tr>
                  <th className="py-3 pr-4 font-medium">Produk</th>
                  <th className="py-3 pr-4 font-medium">Merek</th>
                  <th className="py-3 pr-4 font-medium">Kategori</th>
                  <th className="py-3 pr-4 font-medium">Harga</th>
                  <th className="py-3 pr-4 font-medium">Stok</th>
                  <th className="py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {baris.map((p) => {
                  const stok = ringkasStok(p.product_variants)
                  return (
                    <tr key={p.id}>
                      <td className="py-3 pr-4">
                        <div className="flex items-center gap-3">
                          {p.image_url ? (
                            <img
                              src={p.image_url}
                              alt={p.product_name}
                              className="h-12 w-12 rounded-lg object-cover"
                            />
                          ) : (
                            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary-soft text-primary">
                              <Package size={20} aria-hidden="true" />
                            </div>
                          )}
                          <span className="font-medium text-ink">{p.product_name}</span>
                        </div>
                      </td>
                      <td className="py-3 pr-4 text-ink">{p.brands?.brand_name ?? '-'}</td>
                      <td className="py-3 pr-4 text-ink">{p.categories?.category_name ?? '-'}</td>
                      <td className="py-3 pr-4 text-ink">{formatRupiah(p.sale_price)}</td>
                      <td className="py-3 pr-4">
                        {stok.jumlahVarian === 0 ? (
                          <span className="text-muted">Belum ada varian</span>
                        ) : (
                          <div className="flex items-center gap-2">
                            <span className="text-ink">{stok.total} pasang</span>
                            {stok.menipis > 0 && (
                              <Lencana kelas="bg-orange-50 text-warning">Menipis</Lencana>
                            )}
                          </div>
                        )}
                      </td>
                      <td className="py-3">
                        {p.is_active ? (
                          <Lencana kelas="bg-green-50 text-success">Aktif</Lencana>
                        ) : (
                          <Lencana kelas="bg-slate-100 text-muted">Nonaktif</Lencana>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

export default ProdukPage