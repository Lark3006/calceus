import { useEffect, useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import { ambilStokVarian, sesuaikanStok } from '../lib/stokApi'
import { urutkanOpsiVarian, labelVarian } from '../lib/barangMasuk'
import { saringStok, statusStok } from '../lib/stokVarian'
import DialogPenyesuaian from '../components/DialogPenyesuaian'

function Lencana({ kelas, children }) {
  return (
    <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${kelas}`}>
      {children}
    </span>
  )
}

function StokPage() {
  const [percobaan, setPercobaan] = useState(0)
  const [hasil, setHasil] = useState({ untuk: -1, data: [], galat: null })
  const [cari, setCari] = useState('')
    // Dari kartu "stok menipis" di Dashboard (/stok?menipis=1) filter langsung aktif
  const [hanyaMenipis, setHanyaMenipis] = useState(
    () => new URLSearchParams(window.location.search).get('menipis') === '1',
  )
  const [dipilih, setDipilih] = useState(null)
  const [pesan, setPesan] = useState(null)

  useEffect(() => {
    let dibatalkan = false
    ambilStokVarian()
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

  const memuat = hasil.untuk === -1 || (hasil.galat && hasil.untuk !== percobaan)

  const baris = useMemo(
    () => saringStok(urutkanOpsiVarian(hasil.data), { kata: cari, hanyaMenipis }),
    [hasil.data, cari, hanyaMenipis],
  )

  async function simpan(payload) {
    await sesuaikanStok(payload)
    setDipilih(null)
    setPesan({ jenis: 'sukses', teks: 'Stok disesuaikan.' })
    setPercobaan((n) => n + 1)
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-navy">Manajemen Stok</h1>
      <p className="mt-1 text-sm text-muted">
        Pantau stok per ukuran dan warna. Stok bertambah lewat Barang Masuk dan berkurang lewat Transaksi;
        gunakan Sesuaikan untuk koreksi hasil hitung fisik.
      </p>

      {pesan && (
        <p
          role="status"
          className="mt-4 rounded-lg bg-green-50 px-3 py-2 text-sm text-success"
        >
          {pesan.teks}
        </p>
      )}

      <div className="mt-6 rounded-2xl bg-white p-4 shadow-sm lg:p-6">
        <div className="flex flex-wrap items-center gap-4">
          <div className="relative w-full max-w-sm">
            <Search
              size={16}
              aria-hidden="true"
              className="absolute left-3 top-1/2 -translate-y-1/2 text-muted"
            />
            <input
              type="search"
              aria-label="Cari varian"
              placeholder="Cari produk, ukuran, atau warna"
              value={cari}
              onChange={(e) => setCari(e.target.value)}
              className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm text-ink focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
            />
          </div>
          <label className="flex items-center gap-2 text-sm text-ink">
            <input
              type="checkbox"
              checked={hanyaMenipis}
              onChange={(e) => setHanyaMenipis(e.target.checked)}
            />
            Hanya yang menipis
          </label>
        </div>

        {memuat && <p className="mt-6 text-sm text-muted">Memuat stok...</p>}

        {!memuat && hasil.galat && (
          <div role="alert" className="mt-6 text-sm">
            <p className="text-danger">Gagal memuat data stok.</p>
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
          <p className="mt-6 text-sm text-muted">Belum ada varian produk.</p>
        )}

        {!memuat && !hasil.galat && hasil.data.length > 0 && baris.length === 0 && (
          <p className="mt-6 text-sm text-muted">Tidak ada varian yang cocok.</p>
        )}

        {!memuat && !hasil.galat && baris.length > 0 && (
          <div className="mt-6 overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <caption className="sr-only">Stok per varian</caption>
              <thead className="border-b border-slate-200 text-xs uppercase text-muted">
                <tr>
                  <th className="py-3 pr-4 font-medium">Produk</th>
                  <th className="py-3 pr-4 font-medium">Ukuran</th>
                  <th className="py-3 pr-4 font-medium">Warna</th>
                  <th className="py-3 pr-4 font-medium">Stok</th>
                  <th className="py-3 pr-4 font-medium">Batas minimum</th>
                  <th className="py-3 pr-4 font-medium">Status</th>
                  <th className="py-3 text-right font-medium">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {baris.map((v) => (
                  <tr key={v.id}>
                    <td className="py-3 pr-4 font-medium text-ink">
                      {v.products?.product_name ?? '-'}
                      {v.products?.is_active === false && (
                        <span className="ml-2 text-xs font-normal text-muted">(produk nonaktif)</span>
                      )}
                    </td>
                    <td className="py-3 pr-4 text-ink">{v.size}</td>
                    <td className="py-3 pr-4 text-ink">{v.color}</td>
                    <td className="py-3 pr-4 text-ink">{v.stock_quantity}</td>
                    <td className="py-3 pr-4 text-ink">{v.minimum_stock}</td>
                    <td className="py-3 pr-4">
                      {statusStok(v) === 'habis' ? (
                        <Lencana kelas="bg-red-50 text-danger">Habis</Lencana>
                      ) : statusStok(v) === 'menipis' ? (
                        <Lencana kelas="bg-orange-50 text-warning">Menipis</Lencana>
                      ) : (
                        <Lencana kelas="bg-green-50 text-success">Aman</Lencana>
                      )}
                    </td>
                    <td className="py-3 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          setPesan(null)
                          setDipilih(v)
                        }}
                        aria-label={`Sesuaikan stok ${labelVarian(v)}`}
                        className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-ink hover:bg-slate-50"
                      >
                        Sesuaikan
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {dipilih && (
        <DialogPenyesuaian
          key={dipilih.id}
          varian={dipilih}
          onSimpan={simpan}
          onBatal={() => setDipilih(null)}
        />
      )}
    </div>
  )
}

export default StokPage