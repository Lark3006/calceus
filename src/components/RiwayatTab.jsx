import { useEffect, useState } from 'react'
import {
  ambilTransaksi,
  ambilItemTransaksi,
  editPenjualan,
  batalkanPenjualan,
} from '../lib/penjualanApi'
import { formatRupiah, formatTanggal } from '../lib/format'
import { labelMetode } from '../lib/kasir'
import { labelVarian } from '../lib/barangMasuk'
import DialogEditTransaksi from './DialogEditTransaksi'
import DialogBatalTransaksi from './DialogBatalTransaksi'

const KELAS_TOMBOL =
  'rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-ink hover:bg-slate-50'

function DetailTransaksi({ transaksi, onTutup }) {
  const [hasil, setHasil] = useState({ untuk: null, data: [], galat: null })

  useEffect(() => {
    let dibatalkan = false
    ambilItemTransaksi(transaksi.id)
      .then((data) => {
        if (!dibatalkan) setHasil({ untuk: transaksi.id, data, galat: null })
      })
      .catch((galat) => {
        if (!dibatalkan) setHasil({ untuk: transaksi.id, data: [], galat })
      })
    return () => {
      dibatalkan = true
    }
  }, [transaksi.id])

  useEffect(() => {
    const tangani = (event) => {
      if (event.key === 'Escape') onTutup()
    }
    window.addEventListener('keydown', tangani)
    return () => window.removeEventListener('keydown', tangani)
  }, [onTutup])

  const memuat = hasil.untuk !== transaksi.id

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/40 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="judul-detail-transaksi"
        className="mt-8 w-full max-w-2xl rounded-2xl bg-white p-6 shadow-xl"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="judul-detail-transaksi" className="text-xl font-bold text-navy">
              Transaksi {transaksi.transaction_number}
            </h2>
            <p className="mt-1 text-sm text-muted">
              {formatTanggal(transaksi.transaction_date)} · {labelMetode(transaksi.payment_method)}
            </p>
          </div>
          <button type="button" onClick={onTutup} className={KELAS_TOMBOL}>
            Tutup
          </button>
        </div>

        {memuat && <p className="mt-6 text-sm text-muted">Memuat item...</p>}
        {!memuat && hasil.galat && (
          <p role="alert" className="mt-6 text-sm text-danger">
            Gagal memuat item transaksi.
          </p>
        )}

        {!memuat && !hasil.galat && (
          <div className="mt-6 overflow-x-auto">
            <table className="w-full min-w-[480px] text-left text-sm">
              <caption className="sr-only">Item transaksi</caption>
              <thead className="border-b border-slate-200 text-xs uppercase text-muted">
                <tr>
                  <th className="py-2 pr-3 font-medium">Barang</th>
                  <th className="py-2 pr-3 font-medium">Jumlah</th>
                  <th className="py-2 pr-3 font-medium">Harga</th>
                  <th className="py-2 font-medium">Subtotal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {hasil.data.map((i) => (
                  <tr key={i.id}>
                    <td className="py-2 pr-3 text-ink">{labelVarian(i.product_variants)}</td>
                    <td className="py-2 pr-3 text-ink">{i.quantity}</td>
                    <td className="py-2 pr-3 text-ink">{formatRupiah(i.unit_price)}</td>
                    <td className="py-2 text-ink">{formatRupiah(i.subtotal)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="mt-4 flex items-center justify-between border-t border-slate-200 pt-4">
          <span className="text-sm font-medium text-ink">Total</span>
          <span className="text-lg font-bold text-navy">{formatRupiah(transaksi.total_amount)}</span>
        </div>
        {transaksi.notes && (
          <p className="mt-3 whitespace-pre-line text-sm text-muted">Catatan: {transaksi.notes}</p>
        )}
      </div>
    </div>
  )
}

function RiwayatTab({ bolehBatal = false, bolehUbah = () => true }) {
  const [percobaan, setPercobaan] = useState(0)
  const [hasil, setHasil] = useState({ untuk: -1, data: [], galat: null })
  const [dipilih, setDipilih] = useState(null)
  const [edit, setEdit] = useState(null)
  const [batal, setBatal] = useState(null)
  const [pesan, setPesan] = useState(null)

  useEffect(() => {
    let dibatalkan = false
    ambilTransaksi()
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

  async function simpanEdit(payload) {
    await editPenjualan({ idTransaksi: edit.id, ...payload })
    setEdit(null)
    setPesan({ jenis: 'sukses', teks: 'Transaksi diperbarui.' })
    setPercobaan((n) => n + 1)
  }

  async function batalkan(alasan) {
    await batalkanPenjualan({ idTransaksi: batal.id, alasan })
    setBatal(null)
    setPesan({ jenis: 'sukses', teks: 'Transaksi dibatalkan.' })
    setPercobaan((n) => n + 1)
  }

  return (
    <div className="rounded-2xl bg-white p-4 shadow-sm lg:p-6">
      {pesan && (
        <p role="status" className="mb-4 rounded-lg bg-green-50 px-3 py-2 text-sm text-success">
          {pesan.teks}
        </p>
      )}

      {memuat && <p className="text-sm text-muted">Memuat transaksi...</p>}

      {!memuat && hasil.galat && (
        <div role="alert" className="text-sm">
          <p className="text-danger">Gagal memuat data transaksi.</p>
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
        <p className="text-sm text-muted">Belum ada transaksi.</p>
      )}

      {!memuat && !hasil.galat && hasil.data.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <caption className="sr-only">Riwayat transaksi</caption>
            <thead className="border-b border-slate-200 text-xs uppercase text-muted">
              <tr>
                <th className="py-3 pr-4 font-medium">Nomor</th>
                <th className="py-3 pr-4 font-medium">Tanggal</th>
                <th className="py-3 pr-4 font-medium">Metode</th>
                <th className="py-3 pr-4 font-medium">Total</th>
                <th className="py-3 pr-4 font-medium">Status</th>
                <th className="py-3 text-right font-medium">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {hasil.data.map((t) => (
                <tr key={t.id}>
                  <td className="py-3 pr-4 font-medium text-ink">{t.transaction_number}</td>
                  <td className="py-3 pr-4 text-ink">{formatTanggal(t.transaction_date)}</td>
                  <td className="py-3 pr-4 text-ink">{labelMetode(t.payment_method)}</td>
                  <td className="py-3 pr-4 text-ink">{formatRupiah(t.total_amount)}</td>
                  <td className="py-3 pr-4">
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
                  <td className="py-3">
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setDipilih(t)}
                        aria-label={`Detail ${t.transaction_number}`}
                        className={KELAS_TOMBOL}
                      >
                        Detail
                      </button>
                      {t.status === 'completed' && bolehUbah(t,) && (
                        <button
                          type="button"
                          onClick={() => {
                            setPesan(null)
                            setEdit(t)
                          }}
                          aria-label={`Ubah ${t.transaction_number}`}
                          className={KELAS_TOMBOL}
                        >
                          Ubah
                        </button>
                      )}
                      {t.status === 'completed' && bolehBatal && (
                        <button
                          type="button"
                          onClick={() => {
                            setPesan(null)
                            setBatal(t)
                          }}
                          aria-label={`Batalkan ${t.transaction_number}`}
                          className={KELAS_TOMBOL}
                        >
                          Batalkan
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {dipilih && <DetailTransaksi transaksi={dipilih} onTutup={() => setDipilih(null)} />}
      {edit && (
        <DialogEditTransaksi
          key={edit.id}
          transaksi={edit}
          onSimpan={simpanEdit}
          onBatal={() => setEdit(null)}
        />
      )}
      {batal && (
        <DialogBatalTransaksi
          key={batal.id}
          transaksi={batal}
          onBatalkan={batalkan}
          onTutup={() => setBatal(null)}
        />
      )}
    </div>
  )
}

export default RiwayatTab