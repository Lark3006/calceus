import { useEffect, useMemo, useState } from 'react'
import { Package, Plus, Search, Star } from 'lucide-react'
import {
  ambilDaftarProduk,
  ambilKategori,
  ambilMerek,
  buatKategori,
  buatMerek,
  buatProduk,
  ubahProduk,
  ubahStatusProduk,
} from '../lib/produkApi'
import { formatRupiah } from '../lib/format'
import { ringkasStok } from '../lib/stok'
import { pesanGalatSimpan } from '../lib/pesanGalat'
import FormProduk from '../components/FormProduk'
import DialogVarian from '../components/DialogVarian'
import { useAuth } from '../hooks/useAuth'

const MAKS_UNGGULAN = 4

function Lencana({ kelas, children }) {
  return (
    <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${kelas}`}>
      {children}
    </span>
  )
}

function PanelOpsi({ galat, onTutup }) {
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/40 p-4">
      <div role="dialog" aria-modal="true" aria-label="Memuat formulir" className="mt-8 w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl">
        {galat ? (
          <>
            <p role="alert" className="text-sm text-danger">
              Gagal memuat kategori dan merek.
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
          <p className="text-sm text-muted">Memuat kategori dan merek...</p>
        )}
      </div>
    </div>
  )
}

const urutkanNama = (kolom) => (a, b) => a[kolom].localeCompare(b[kolom])

function ProdukPage() {
    const { profile } = useAuth()
  const pemilik = profile?.role === 'owner'
  const [percobaan, setPercobaan] = useState(0)
  const [hasil, setHasil] = useState({ untuk: -1, data: [], galat: null })
  const [cari, setCari] = useState('')
  const [form, setForm] = useState(null)
  const [opsi, setOpsi] = useState({ siap: false, galat: null, kategori: [], merek: [] })
  const [konfirmasiId, setKonfirmasiId] = useState(null)
  const [pesan, setPesan] = useState(null)
  const [produkVarian, setProdukVarian] = useState(null)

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

  // Daftar lama tetap tampil saat dimuat ulang setelah menyimpan
  const memuat = hasil.untuk === -1 || (hasil.galat && hasil.untuk !== percobaan)
  const jumlahUnggulan = hasil.data.filter((p) => p.featured_at && p.is_active).length

  const baris = useMemo(() => {
    const kata = cari.trim().toLowerCase()
    if (!kata) return hasil.data
    return hasil.data.filter(
      (p) =>
        p.product_name.toLowerCase().includes(kata) ||
        (p.brands?.brand_name ?? '').toLowerCase().includes(kata),
    )
  }, [hasil.data, cari])

  async function bukaForm(produk) {
    setPesan(null)
    setForm({ produk })
    setOpsi({ siap: false, galat: null, kategori: [], merek: [] })
    try {
      const [kategori, merek] = await Promise.all([ambilKategori(), ambilMerek()])
      setOpsi({ siap: true, galat: null, kategori, merek })
    } catch (galat) {
      setOpsi({ siap: false, galat, kategori: [], merek: [] })
    }
  }

  async function simpanProduk(payload) {
    if (form?.produk) await ubahProduk(form.produk.id, payload)
    else await buatProduk(payload)
    setForm(null)
    setPesan({ jenis: 'sukses', teks: 'Produk disimpan.' })
    setPercobaan((n) => n + 1)
  }

  async function buatKategoriBaru(nama) {
    const baru = await buatKategori(nama)
    setOpsi((lama) => ({
      ...lama,
      kategori: [...lama.kategori, baru].sort(urutkanNama('category_name')),
    }))
    return baru
  }

  async function buatMerekBaru(nama) {
    const baru = await buatMerek(nama)
    setOpsi((lama) => ({ ...lama, merek: [...lama.merek, baru].sort(urutkanNama('brand_name')) }))
    return baru
  }

  async function ubahStatus(produk, aktif) {
    setKonfirmasiId(null)
    try {
      await ubahStatusProduk(produk.id, aktif)
      setPesan({ jenis: 'sukses', teks: aktif ? 'Produk diaktifkan.' : 'Produk dinonaktifkan.' })
      setPercobaan((n) => n + 1)
    } catch (error) {
      setPesan({ jenis: 'galat', teks: pesanGalatSimpan(error, 'status produk') })
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-navy">Data Produk</h1>
          <p className="mt-1 text-sm text-muted">Kelola seluruh produk sepatu di toko Anda.</p>
          {pemilik && !memuat && !hasil.galat && (
            <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-800">
          <Star size={14} aria-hidden="true" className="fill-current" />
              {`Produk unggulan di Beranda: ${jumlahUnggulan}/${MAKS_UNGGULAN}`}
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={() => bukaForm(null)}
          className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-navy"
        >
          <Plus size={16} aria-hidden="true" />
          Tambah Produk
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
            <table className="w-full min-w-[860px] text-left text-sm">
              <caption className="sr-only">Daftar produk</caption>
              <thead className="border-b border-slate-200 text-xs uppercase text-muted">
                <tr>
                  <th className="py-3 pr-4 font-medium">Produk</th>
                  <th className="py-3 pr-4 font-medium">Merek</th>
                  <th className="py-3 pr-4 font-medium">Kategori</th>
                  <th className="py-3 pr-4 font-medium">Harga</th>
                  <th className="py-3 pr-4 font-medium">Stok</th>
                  <th className="py-3 pr-4 font-medium">Status</th>
                  <th className="py-3 text-right font-medium">Aksi</th>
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
                          <div>
                            <span className="font-medium text-ink">{p.product_name}</span>
                            {p.featured_at && (
                              <span className="mt-0.5 flex items-center gap-1 text-xs font-medium text-amber-700">
                                <Star size={12} aria-hidden="true" className="fill-current" />
                                Unggulan
                              </span>
                            )}
                          </div>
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
                      <td className="py-3 pr-4">
                        {p.is_active ? (
                          <Lencana kelas="bg-green-50 text-success">Aktif</Lencana>
                        ) : (
                          <Lencana kelas="bg-slate-100 text-muted">Nonaktif</Lencana>
                        )}
                      </td>
                      <td className="py-3">
                        {konfirmasiId === p.id ? (
                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => ubahStatus(p, false)}
                              className="rounded-lg bg-danger px-3 py-1.5 text-xs font-medium text-white hover:opacity-90"
                            >
                              Ya, nonaktifkan
                            </button>
                            <button
                              type="button"
                              onClick={() => setKonfirmasiId(null)}
                              className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-ink hover:bg-slate-50"
                            >
                              Batal
                            </button>
                          </div>
                        ) : (
                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => setProdukVarian(p)}
                              aria-label={`Varian ${p.product_name}`}
                              className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-ink hover:bg-slate-50"
                            >
                              Varian
                            </button>
                            <button
                              type="button"
                              onClick={() => bukaForm(p)}
                              aria-label={`Ubah ${p.product_name}`}
                              className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-ink hover:bg-slate-50"
                            >
                              Ubah
                            </button>
                            {p.is_active ? (
                              <button
                                type="button"
                                onClick={() => setKonfirmasiId(p.id)}
                                aria-label={`Nonaktifkan ${p.product_name}`}
                                className="rounded-lg border border-red-200 px-3 py-1.5 text-xs text-danger hover:bg-red-50"
                              >
                                Nonaktifkan
                              </button> 
                            ) : (
                              <button
                                type="button"
                                onClick={() => ubahStatus(p, true)}
                                aria-label={`Aktifkan ${p.product_name}`}
                                className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-ink hover:bg-slate-50"
                              >
                                Aktifkan
                              </button>
                            )}
                          </div>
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

      {form &&
        (opsi.siap ? (
          <FormProduk
            key={form.produk?.id ?? 'baru'}
            produk={form.produk}
            kategori={opsi.kategori}
            merek={opsi.merek}
            bolehUnggulan={pemilik}
            onSimpan={simpanProduk}
            onBatal={() => setForm(null)}
            onBuatKategori={buatKategoriBaru}
            onBuatMerek={buatMerekBaru}
          />
        ) : (
          <PanelOpsi galat={opsi.galat} onTutup={() => setForm(null)} />
        ))}

        {produkVarian && (
          <DialogVarian
            produk={produkVarian}
            onTutup={() => setProdukVarian(null)}
            onBerubah={() => setPercobaan((n) => n + 1)}
          />
        )}
    </div>
  )
}

export default ProdukPage
