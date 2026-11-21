import { useEffect, useState } from 'react'
import { Download } from 'lucide-react'
import {
  ambilRingkasan,
  ambilPenjualanHarian,
  ambilProdukTerlaris,
  ambilTransaksiPeriode,
} from '../lib/laporanApi'
import {
  RENTANG_CEPAT,
  buatCsvLaporan,
  formatHariPendek,
  rentangCepat,
  siapkanDataGrafik,
  unduhCsv,
  validasiRentang,
} from '../lib/laporan'
import { labelMetode } from '../lib/kasir'
import { formatRupiah, formatTanggal } from '../lib/format'
import { pesanGalatLaporan } from '../lib/pesanGalat'
import KartuAngka from '../components/KartuAngka'
import GrafikPenjualan from '../components/GrafikPenjualan'

const KELAS_INPUT =
  'mt-1 rounded-lg border border-slate-300 px-3 py-2 text-sm text-ink focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30'


function LaporanPage() {
  const awal = rentangCepat('bulan_ini')
  const [periode, setPeriode] = useState(awal)
  const [isian, setIsian] = useState(awal)
  const [galatRentang, setGalatRentang] = useState(null)
  const [percobaan, setPercobaan] = useState(0)
  const [hasil, setHasil] = useState({ untuk: null, data: null, galat: null })

  const kunci = `${periode.dari}|${periode.sampai}|${percobaan}`

  useEffect(() => {
    let dibatalkan = false
    const kunciIni = `${periode.dari}|${periode.sampai}|${percobaan}`
    Promise.all([
      ambilRingkasan(periode.dari, periode.sampai),
      ambilPenjualanHarian(periode.dari, periode.sampai),
      ambilProdukTerlaris(periode.dari, periode.sampai, 10),
      ambilTransaksiPeriode(periode.dari, periode.sampai),
    ])
      .then(([ringkasan, harian, terlaris, transaksi]) => {
        if (!dibatalkan) {
          setHasil({ untuk: kunciIni, data: { ringkasan, harian, terlaris, transaksi }, galat: null })
        }
      })
      .catch((galat) => {
        if (!dibatalkan) setHasil({ untuk: kunciIni, data: null, galat })
      })
    return () => {
      dibatalkan = true
    }
  }, [periode.dari, periode.sampai, percobaan])

  const memuat = hasil.untuk !== kunci
  const cepatAktif = RENTANG_CEPAT.find((r) => {
    const x = rentangCepat(r.id)
    return x.dari === periode.dari && x.sampai === periode.sampai
  })?.id

  function pilihCepat(id) {
    const rentang = rentangCepat(id)
    setGalatRentang(null)
    setIsian(rentang)
    setPeriode(rentang)
  }

  function terapkan() {
    const pesan = validasiRentang(isian.dari, isian.sampai)
    setGalatRentang(pesan)
    if (!pesan) setPeriode({ dari: isian.dari, sampai: isian.sampai })
  }

  const data = hasil.data

  function unduh() {
    const isi = buatCsvLaporan({ periode, ...data, labelMetode })
    unduhCsv(`laporan-calceus_${periode.dari}_${periode.sampai}.csv`, isi)
  }

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-navy">Laporan Penjualan</h1>
          <p className="mt-1 text-sm text-muted">
            Pendapatan penjualan (bukan laba bersih). Transaksi yang dibatalkan tidak dihitung. Hari dihitung
            menurut WIB.
          </p>
        </div>
        <button
          type="button"
          onClick={unduh}
          disabled={memuat || !data}
          className="flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-ink hover:bg-slate-50 disabled:opacity-50"
        >
          <Download size={16} aria-hidden="true" />
          Unduh CSV (Excel)
        </button>
      </div>

      <div className="mt-6 rounded-2xl bg-white p-4 shadow-sm lg:p-6">
        <div className="flex flex-wrap gap-2">
          {RENTANG_CEPAT.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => pilihCepat(r.id)}
              aria-pressed={cepatAktif === r.id}
              className={`rounded-lg border px-3 py-1.5 text-sm ${
                cepatAktif === r.id
                  ? 'border-primary bg-primary-soft text-primary'
                  : 'border-slate-300 text-ink hover:bg-slate-50'
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>

        <div className="mt-4 flex flex-wrap items-end gap-3">
          <div>
            <label htmlFor="tanggal-dari" className="block text-sm font-medium text-ink">
              Dari tanggal
            </label>
            <input
              id="tanggal-dari"
              type="date"
              value={isian.dari}
              onChange={(e) => setIsian((lama) => ({ ...lama, dari: e.target.value }))}
              className={KELAS_INPUT}
            />
          </div>
          <div>
            <label htmlFor="tanggal-sampai" className="block text-sm font-medium text-ink">
              Sampai tanggal
            </label>
            <input
              id="tanggal-sampai"
              type="date"
              value={isian.sampai}
              onChange={(e) => setIsian((lama) => ({ ...lama, sampai: e.target.value }))}
              className={KELAS_INPUT}
            />
          </div>
          <button
            type="button"
            onClick={terapkan}
            className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-navy"
          >
            Terapkan
          </button>
        </div>
        {galatRentang && (
          <p role="alert" className="mt-2 text-sm text-danger">
            {galatRentang}
          </p>
        )}
      </div>

      {memuat && <p className="mt-6 text-sm text-muted">Memuat laporan...</p>}

      {!memuat && hasil.galat && (
        <div role="alert" className="mt-6 text-sm">
          <p className="text-danger">{pesanGalatLaporan(hasil.galat)}</p>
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
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            <KartuAngka
              id="kartu-pendapatan"
              judul="Total pendapatan"
              nilai={formatRupiah(data.ringkasan.total_sales)}
            />
            <KartuAngka id="kartu-transaksi" judul="Jumlah transaksi" nilai={String(data.ringkasan.transaction_count)} />
            <KartuAngka id="kartu-unit" judul="Unit terjual" nilai={String(data.ringkasan.units_sold)} />
          </div>

          <section className="mt-6 rounded-2xl bg-white p-4 shadow-sm lg:p-6">
            <h2 className="text-lg font-bold text-navy">Penjualan per hari</h2>
            <div className="mt-4">
              <GrafikPenjualan
                data={siapkanDataGrafik(data.harian)}
                jenis={data.harian.length > 31 ? 'garis' : 'batang'}
              />
            </div>
            <div className="mt-4 overflow-x-auto">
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
            <h2 className="text-lg font-bold text-navy">Produk terlaris</h2>
            {data.terlaris.length === 0 ? (
              <p className="mt-4 text-sm text-muted">Belum ada penjualan.</p>
            ) : (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[420px] text-left text-sm">
                  <caption className="sr-only">Produk terlaris pada periode ini</caption>
                  <thead className="border-b border-slate-200 text-xs uppercase text-muted">
                    <tr>
                      <th className="py-2 pr-4 font-medium">Produk</th>
                      <th className="py-2 pr-4 font-medium">Terjual</th>
                      <th className="py-2 font-medium">Pendapatan</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {data.terlaris.map((p) => (
                      <tr key={p.product_id}>
                        <td className="py-2 pr-4 font-medium text-ink">{p.product_name}</td>
                        <td className="py-2 pr-4 text-ink">{p.units_sold} pasang</td>
                        <td className="py-2 text-ink">{formatRupiah(p.total_sales)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <section className="mt-6 rounded-2xl bg-white p-4 shadow-sm lg:p-6">
            <h2 className="text-lg font-bold text-navy">Transaksi pada periode ini</h2>
            {data.transaksi.length === 0 ? (
              <p className="mt-4 text-sm text-muted">Belum ada transaksi pada periode ini.</p>
            ) : (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[520px] text-left text-sm">
                  <caption className="sr-only">Transaksi selesai pada periode ini</caption>
                  <thead className="border-b border-slate-200 text-xs uppercase text-muted">
                    <tr>
                      <th className="py-2 pr-4 font-medium">Nomor</th>
                      <th className="py-2 pr-4 font-medium">Tanggal</th>
                      <th className="py-2 pr-4 font-medium">Metode</th>
                      <th className="py-2 font-medium">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {data.transaksi.map((t) => (
                      <tr key={t.id}>
                        <td className="py-2 pr-4 font-medium text-ink">{t.transaction_number}</td>
                        <td className="py-2 pr-4 text-ink">{formatTanggal(t.transaction_date)}</td>
                        <td className="py-2 pr-4 text-ink">{labelMetode(t.payment_method)}</td>
                        <td className="py-2 text-ink">{formatRupiah(t.total_amount)}</td>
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

export default LaporanPage