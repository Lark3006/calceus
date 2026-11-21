import { useEffect, useState } from 'react'
import { PackagePlus, Plus } from 'lucide-react'
import {
  ambilPenerimaan,
  ambilPemasok,
  buatPemasok,
  ambilVarianUntukPenerimaan,
  catatBarangMasuk,
} from '../lib/barangMasukApi'
import { ringkasPenerimaan } from '../lib/barangMasuk'
import { formatTanggal } from '../lib/format'
import FormPenerimaan from '../components/FormPenerimaan'

function PanelOpsi({ galat, onTutup }) {
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/40 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Memuat formulir"
        className="mt-8 w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl"
      >
        {galat ? (
          <>
            <p role="alert" className="text-sm text-danger">
              Gagal memuat data formulir.
            </p>
            <button
              type="button"
              onClick={onTutup}
              className="mt-3 rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-ink hover:bg-slate-50"
            >
              Tutup
            </button>
          </>
        ) : (
          <p className="text-sm text-muted">Memuat formulir...</p>
        )}
      </div>
    </div>
  )
}

function BarangMasukPage() {
  const [percobaan, setPercobaan] = useState(0)
  const [hasil, setHasil] = useState({ untuk: -1, data: [], galat: null })
  const [form, setForm] = useState(false)
  const [opsi, setOpsi] = useState({ siap: false, galat: null, pemasok: [], varian: [] })
  const [pesan, setPesan] = useState(null)

  useEffect(() => {
    let dibatalkan = false
    ambilPenerimaan()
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

  async function bukaForm() {
    setPesan(null)
    setForm(true)
    setOpsi({ siap: false, galat: null, pemasok: [], varian: [] })
    try {
      const [pemasok, varian] = await Promise.all([ambilPemasok(), ambilVarianUntukPenerimaan()])
      setOpsi({ siap: true, galat: null, pemasok, varian })
    } catch (galat) {
      setOpsi({ siap: false, galat, pemasok: [], varian: [] })
    }
  }

  async function simpan(payload) {
    await catatBarangMasuk(payload)
    setForm(false)
    setPesan({ jenis: 'sukses', teks: 'Barang masuk dicatat.' })
    setPercobaan((n) => n + 1)
  }

  async function buatPemasokBaru(nama) {
    const baru = await buatPemasok(nama)
    setOpsi((lama) => ({
      ...lama,
      pemasok: [...lama.pemasok, baru].sort((a, b) => a.supplier_name.localeCompare(b.supplier_name)),
    }))
    return baru
  }

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-navy">Barang Masuk</h1>
          <p className="mt-1 text-sm text-muted">Catat penerimaan barang dari pemasok.</p>
        </div>
        <button
          type="button"
          onClick={bukaForm}
          className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-navy"
        >
          <Plus size={16} aria-hidden="true" />
          Catat Barang Masuk
        </button>
      </div>

      {pesan && (
        <p
          role="status"
          className={`mt-4 rounded-lg px-3 py-2 text-sm ${
            pesan.jenis === 'sukses' ? 'bg-green-50 text-success' : 'bg-red-50 text-danger'
          }`}
        >
          {pesan.teks}
        </p>
      )}

      <div className="mt-6 rounded-2xl bg-white p-4 shadow-sm lg:p-6">
        {memuat && <p className="text-sm text-muted">Memuat penerimaan...</p>}

        {!memuat && hasil.galat && (
          <div role="alert" className="text-sm">
            <p className="text-danger">Gagal memuat data penerimaan.</p>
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
          <div className="py-10 text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary-soft text-primary">
              <PackagePlus size={22} aria-hidden="true" />
            </span>
            <p className="mt-3 font-semibold text-navy">Belum ada penerimaan barang.</p>
            <p className="mt-1 text-sm text-muted">
              Catat setiap barang yang datang dari pemasok agar stok bertambah otomatis.
            </p>
          </div>
        )}

        {!memuat && !hasil.galat && hasil.data.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <caption className="sr-only">Riwayat penerimaan barang</caption>
              <thead className="border-b border-slate-200 text-xs uppercase text-muted">
                <tr>
                  <th className="py-3 pr-4 font-medium">Nomor</th>
                  <th className="py-3 pr-4 font-medium">Tanggal</th>
                  <th className="py-3 pr-4 font-medium">Pemasok</th>
                  <th className="py-3 pr-4 font-medium">Baris</th>
                  <th className="py-3 font-medium">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {hasil.data.map((p) => {
                  const ringkas = ringkasPenerimaan(p)
                  return (
                    <tr key={p.id}>
                      <td className="py-3 pr-4 font-medium text-ink">{p.receipt_number}</td>
                      <td className="py-3 pr-4 text-ink">{formatTanggal(p.receipt_date)}</td>
                      <td className="py-3 pr-4 text-ink">{p.suppliers?.supplier_name ?? '-'}</td>
                      <td className="py-3 pr-4 text-ink">{ringkas.jumlahBaris}</td>
                      <td className="py-3 text-ink">{ringkas.totalPasang} pasang</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {form &&
        (opsi.siap ? (
          <FormPenerimaan
            varianOpsi={opsi.varian}
            pemasok={opsi.pemasok}
            onSimpan={simpan}
            onBatal={() => setForm(false)}
            onBuatPemasok={buatPemasokBaru}
          />
        ) : (
          <PanelOpsi galat={opsi.galat} onTutup={() => setForm(false)} />
        ))}
    </div>
  )
}

export default BarangMasukPage