import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { AlertTriangle, ArrowRight, Package, Receipt, Wallet } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { canAccess } from '../lib/access'
import { ambilRingkasan, ambilPenjualanHarian, ambilProdukTerlaris } from '../lib/laporanApi'
import { ambilStokMenipis, ambilTransaksiTerbaru } from '../lib/dashboardApi'
import { labelMetode } from '../lib/kasir'
import { formatRupiah, formatTanggal } from '../lib/format'
import { pesanGalatDashboard } from '../lib/pesanGalat'
import Kartu from '../components/KartuAngka'
import { bandingkan, geserHari, hariIniWib, siapkanDataGrafik } from '../lib/laporan'
import GrafikPenjualan from '../components/GrafikPenjualan'

function Panel({ judul, tautan, children, kelas = '' }) {
  return (
    <section className={`rounded-2xl bg-white p-4 shadow-sm lg:p-6 ${kelas}`}>
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-bold text-navy">{judul}</h2>
        {tautan && (
          <Link to={tautan.to} className="group flex items-center gap-1 text-sm font-medium text-primary">
            {tautan.label}
            <ArrowRight size={14} aria-hidden="true" className="transition-transform group-hover:translate-x-0.5" />
          </Link>
        )}
      </div>
      {children}
    </section>
  )
}

function DashboardPage() {
  const { profile, permissionKeys } = useAuth()
  const [percobaan, setPercobaan] = useState(0)
  const [hasil, setHasil] = useState({ untuk: -1, data: null, galat: null })

  // Tautan "lihat semua" hanya muncul jika pengguna punya akses ke halaman tujuan
  const boleh = (kunci) => canAccess(profile, permissionKeys, kunci)

  useEffect(() => {
    let dibatalkan = false
    const hari = hariIniWib()
    const kemarin = geserHari(hari, -1)
    const dari7 = geserHari(hari, -6)
    Promise.all([
      ambilRingkasan(hari, hari),
      ambilRingkasan(kemarin, kemarin),
      ambilPenjualanHarian(dari7, hari),
      ambilProdukTerlaris(dari7, hari, 5),
      ambilStokMenipis(10),
      ambilTransaksiTerbaru(5),
    ])
      .then(([hariIni, kemarinIni, harian, terlaris, menipis, terbaru]) => {
        if (!dibatalkan) {
          setHasil({
            untuk: percobaan,
            data: { hariIni, kemarin: kemarinIni, harian, terlaris, menipis, terbaru },
            galat: null,
          })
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
  const bandingPenjualan = data ? bandingkan(data.hariIni.total_sales, data.kemarin?.total_sales) : null
  const bandingTransaksi = data
    ? bandingkan(data.hariIni.transaction_count, data.kemarin?.transaction_count)
    : null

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
              ikon={Wallet}
              catatan={bandingPenjualan.teks}
              arah={bandingPenjualan.arah}
              ke={boleh('reports') ? '/laporan' : undefined}
            />
            <Kartu
              id="kartu-transaksi-hari-ini"
              judul="Transaksi hari ini"
              nilai={String(data.hariIni.transaction_count)}
              ikon={Receipt}
              catatan={bandingTransaksi.teks}
              arah={bandingTransaksi.arah}
              ke={boleh('sales') ? '/penjualan' : undefined}
            />
            <Kartu
              id="kartu-unit-hari-ini"
              judul="Barang terjual hari ini"
              nilai={String(data.hariIni.units_sold)}
              ikon={Package}
              catatan="pasang sepatu"
            />
            <Kartu
              id="kartu-menipis"
              judul="Varian stok menipis"
              nilai={String(totalMenipis)}
              ikon={AlertTriangle}
              peringatan={totalMenipis > 0}
              catatan={totalMenipis > 0 ? 'Perlu diisi ulang' : 'Semua stok aman'}
              arah={totalMenipis > 0 ? 'turun' : 'netral'}
              ke={boleh('inventory') ? '/stok?menipis=1' : undefined}
            />
          </div>

          <div className="mt-6 grid gap-6 xl:grid-cols-3">
            <Panel
              judul="Penjualan 7 hari terakhir"
              kelas="xl:col-span-2"
              tautan={boleh('reports') ? { to: '/laporan', label: 'Laporan lengkap' } : null}
            >
              <p className="mt-1 text-xs text-muted">Batang paling kanan adalah hari ini. Arahkan kursor untuk detail.</p>
              <div className="mt-4">
                <GrafikPenjualan
                  data={siapkanDataGrafik(data.harian)}
                  sorotTerakhir
                  keterangan="Batang paling kanan adalah hari ini."
                />
              </div>
            </Panel>

            <Panel
              judul="Peringatan stok"
              tautan={boleh('inventory') && totalMenipis > 0 ? { to: '/stok?menipis=1', label: 'Kelola' } : null}
            >
              {totalMenipis === 0 ? (
                <p className="mt-4 text-sm text-muted">Semua stok di atas batas minimum.</p>
              ) : (
                <>
                  <ul className="mt-4 divide-y divide-slate-100">
                    {data.menipis.map((r) => (
                      <li key={r.variant_id} className="flex items-center justify-between gap-3 py-2 text-sm">
                        <span className="min-w-0">
                          <span className="block truncate font-medium text-ink">{r.product_name}</span>
                          <span className="text-xs text-muted">{`${r.size} / ${r.color}`}</span>
                        </span>
                        <span
                          className={`shrink-0 text-xs font-medium ${
                            Number(r.stock_quantity) <= 0 ? 'text-danger' : 'text-warning'
                          }`}
                        >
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
            </Panel>

            <Panel
              judul="Transaksi terbaru"
              kelas="xl:col-span-2"
              tautan={boleh('sales') ? { to: '/penjualan', label: 'Lihat semua' } : null}
            >
              {data.terbaru.length === 0 ? (
                <p className="mt-4 text-sm text-muted">Belum ada transaksi.</p>
              ) : (
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full min-w-140 text-left text-sm">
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
            </Panel>

            <Panel judul="Produk terlaris (7 hari)">
              {data.terlaris.length === 0 ? (
                <p className="mt-4 text-sm text-muted">Belum ada penjualan.</p>
              ) : (
                <ol className="mt-4 space-y-3">
                  {data.terlaris.map((p, i) => (
                    <li key={p.product_id} className="flex items-center gap-3 text-sm">
                      <span
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                          i === 0 ? 'bg-primary text-white' : 'bg-primary-soft text-primary'
                        }`}
                      >
                        {i + 1}
                      </span>
                      <span className="min-w-0 flex-1 truncate font-medium text-ink">{p.product_name}</span>
                      <span className="shrink-0 text-muted">{`${p.units_sold} pasang`}</span>
                    </li>
                  ))}
                </ol>
              )}
            </Panel>
          </div>
        </>
      )}
    </div>
  )
}

export default DashboardPage
