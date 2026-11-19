import { useEffect, useState } from 'react'
import { useAuth } from '../hooks/useAuth'
import { ambilRingkasan, ambilPenjualanHarian, ambilProdukTerlaris } from '../lib/laporanApi'
import { ambilStokMenipis, ambilTransaksiTerbaru } from '../lib/dashboardApi'
import { labelMetode } from '../lib/kasir'
import { formatRupiah, formatTanggal } from '../lib/format'
import { pesanGalatDashboard } from '../lib/pesanGalat'
import Kartu from '../components/KartuAngka'
import { formatHariPendek, geserHari, hariIniWib, siapkanDataGrafik } from '../lib/laporan'
import GrafikPenjualan from '../components/GrafikPenjualan'

function DashboardPage() {
  const { profile } = useAuth()
  const [percobaan, setPercobaan] = useState(0)
  const [hasil, setHasil] = useState({ untuk: -1, data: null, galat: null })

  useEffect(() => {
    let dibatalkan = false
    const hari = hariIniWib()
    const dari7 = geserHari(hari, -6)
    Promise.all([
      ambilRingkasan(hari, hari),
      ambilPenjualanHarian(dari7, hari),
      ambilProdukTerlaris(dari7, hari, 5),
      ambilStokMenipis(10),
      ambilTransaksiTerbaru(5),
    ])
      .then(([hariIni, harian, terlaris, menipis, terbaru]) => {
        if (!dibatalkan) {
          setHasil({ untuk: percobaan, data: { hariIni, harian, terlaris, menipis, terbaru }, galat: null })
        }
      })
      .catch((galat) => {
        if (!dibatalkan) setHasil({ untuk: percobaan, data: null, galat })
      })
    return () => {
      dibatalkan = true
    }
  }, [percobaan])

  const memuat = hasil.untuk !== percobaan
  const data = hasil.data
  const totalMenipis = data ? Number(data.menipis[0]?.total_low ?? 0) : 0

  return (
    <div>
      <h1 className="text-2xl font-bold text-navy">Dashboard</h1>
      <p className="mt-1 text-sm text-muted">
        Selamat datang, {profile?.full_name ?? 'Pengguna'}. Hari dihitung menurut WIB; pendapatan bukan laba
        bersih.
      </p>

      {memuat && <p className="mt-6 text-sm text-muted">Memuat dashboard...</p>}

      {!memuat && hasil.galat && (
        <div role="alert" className="mt-6 text-sm">
          <p className="text-danger">{pesanGalatDashboard(hasil.galat)}</p>
          <button
            type="button"
            onClick={() => setPercobaan((n) => n + 1)}
            className="mt-2 rounded-lg border border-slate-300 px-3 py-1.5 text-ink hover:bg-slate-50"
          >
            Coba lagi
          </button>
        </div>
      )}

      {!memuat && data && (
        <>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Kartu
              id="kartu-pendapatan-hari-ini"
              judul="Penjualan hari ini"
              nilai={formatRupiah(data.hariIni.total_sales)}
            />
            <Kartu
              id="kartu-transaksi-hari-ini"
              judul="Transaksi hari ini"
              nilai={String(data.hariIni.transaction_count)}
            />
            <Kartu id="kartu-unit-hari-ini" judul="Barang terjual hari ini" nilai={String(data.hariIni.units_sold)} />
            <Kartu id="kartu-menipis" judul="Varian stok menipis" nilai={String(totalMenipis)} />
          </div>

          <section className="mt-6 rounded-2xl bg-white p-4 shadow-sm lg:p-6">
            <h2 className="text-lg font-bold text-navy">Peringatan stok minimum</h2>
            {totalMenipis === 0 ? (
              <p className="mt-4 text-sm text-muted">Semua stok di atas batas minimum.</p>
            ) : (
              <>
                <ul className="mt-4 divide-y divide-slate-100">
                  {data.menipis.map((r) => (
                    <li key={r.variant_id} className="flex items-center justify-between gap-3 py-2 text-sm">
                      <span className="text-ink">{`${r.product_name} — ${r.size} / ${r.color}`}</span>
                      <span className="shrink-0 font-medium text-danger">
                        {`stok ${r.stock_quantity} (minimum ${r.minimum_stock})`}
                      </span>
                    </li>
                  ))}
                </ul>
                {totalMenipis > data.menipis.length && (
                  <p className="mt-3 text-sm text-muted">
                    {`Menampilkan ${data.menipis.length} dari ${totalMenipis} varian. Selengkapnya ada di Manajemen Stok.`}
                  </p>
                )}
              </>
            )}
          </section>

          <section className="mt-6 rounded-2xl bg-white p-4 shadow-sm lg:p-6">
            <h2 className="text-lg font-bold text-navy">Penjualan 7 hari terakhir</h2>
            <div className="mt-4 overflow-x-auto">
              <h2 className="text-lg font-bold text-navy">Penjualan 7 hari terakhir</h2>
              <div className="mt-4">
                <GrafikPenjualan data={siapkanDataGrafik(data.harian)} />
              </div>
              <table className="w-full min-w-[360px] text-left text-sm">
                <caption className="sr-only">Pendapatan dan jumlah transaksi per hari</caption>
                <thead className="border-b border-slate-200 text-xs uppercase text-muted">
                  <tr>
                    <th className="py-2 pr-4 font-medium">Tanggal</th>
                    <th className="py-2 pr-4 font-medium">Pendapatan</th>
                    <th className="py-2 font-medium">Transaksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.harian.map((h) => (
                    <tr key={h.day}>
                      <td className="py-2 pr-4 text-ink">{formatHariPendek(h.day)}</td>
                      <td className="py-2 pr-4 text-ink">{formatRupiah(h.total_sales)}</td>
                      <td className="py-2 text-ink">{h.transaction_count}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="mt-6 rounded-2xl bg-white p-4 shadow-sm lg:p-6">
            <h2 className="text-lg font-bold text-navy">Produk terlaris (7 hari)</h2>
            {data.terlaris.length === 0 ? (
              <p className="mt-4 text-sm text-muted">Belum ada penjualan.</p>
            ) : (
              <ul className="mt-4 divide-y divide-slate-100">
                {data.terlaris.map((p) => (
                  <li key={p.product_id} className="flex items-center justify-between gap-3 py-2 text-sm">
                    <span className="font-medium text-ink">{p.product_name}</span>
                    <span className="shrink-0 text-ink">{`${p.units_sold} pasang`}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="mt-6 rounded-2xl bg-white p-4 shadow-sm lg:p-6">
            <h2 className="text-lg font-bold text-navy">Transaksi terbaru</h2>
            {data.terbaru.length === 0 ? (
              <p className="mt-4 text-sm text-muted">Belum ada transaksi.</p>
            ) : (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[560px] text-left text-sm">
                  <caption className="sr-only">Lima transaksi terbaru</caption>
                  <thead className="border-b border-slate-200 text-xs uppercase text-muted">
                    <tr>
                      <th className="py-2 pr-4 font-medium">Nomor</th>
                      <th className="py-2 pr-4 font-medium">Tanggal</th>
                      <th className="py-2 pr-4 font-medium">Metode</th>
                      <th className="py-2 pr-4 font-medium">Total</th>
                      <th className="py-2 font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {data.terbaru.map((t) => (
                      <tr key={t.id}>
                        <td className="py-2 pr-4 font-medium text-ink">{t.transaction_number}</td>
                        <td className="py-2 pr-4 text-ink">{formatTanggal(t.transaction_date)}</td>
                        <td className="py-2 pr-4 text-ink">{labelMetode(t.payment_method)}</td>
                        <td className="py-2 pr-4 text-ink">{formatRupiah(t.total_amount)}</td>
                        <td className="py-2">
                          {t.status === 'completed' ? (
                            <span className="inline-block rounded-full bg-green-50 px-2.5 py-0.5 text-xs font-medium text-success">
                              Selesai
                            </span>
                          ) : (
                            <span className="inline-block rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-muted">
                              Dibatalkan
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  )
}

export default DashboardPage