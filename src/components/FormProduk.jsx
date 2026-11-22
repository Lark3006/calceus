import { useEffect, useState } from 'react'
import { validasiFormProduk, siapkanPayloadProduk } from '../lib/validasiProduk'
import { pesanGalatSimpan, pesanGalatFoto } from '../lib/pesanGalat'
import FotoProdukField from './FotoProdukField'
import { hapusFotoProduk, unggahFotoProduk } from '../lib/gambarApi'

const KELAS_INPUT =
  'mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-ink focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30'

function PilihanDenganTambah({ id, label, objek, daftar, kolomNama, nilai, onUbah, onBuat, galat }) {
  const [menambah, setMenambah] = useState(false)
  const [namaBaru, setNamaBaru] = useState('')
  const [menyimpan, setMenyimpan] = useState(false)
  const [pesan, setPesan] = useState(null)
 

  async function simpanBaru() {
    const nama = namaBaru.trim()
    if (!nama) {
      setPesan(`Nama ${objek} wajib diisi.`)
      return
    }
    setMenyimpan(true)
    setPesan(null)
    try {
      const baru = await onBuat(nama)
      onUbah(baru.id)
      setNamaBaru('')
      setMenambah(false)
    } catch (error) {
      setPesan(pesanGalatSimpan(error, objek))
    } finally {
      setMenyimpan(false)
    }
  }

  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-ink">
        {label}
      </label>
      <div className="flex gap-2">
        <select
          id={id}
          value={nilai}
          onChange={(e) => onUbah(e.target.value)}
          aria-invalid={Boolean(galat)}
          className={KELAS_INPUT}
        >
          <option value="">Pilih {objek}</option>
          {daftar.map((item) => (
            <option key={item.id} value={item.id}>
              {item[kolomNama]}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={() => setMenambah((sekarang) => !sekarang)}
          className="mt-1 shrink-0 rounded-lg border border-slate-300 px-3 text-sm text-ink hover:bg-slate-50"
        >
          {menambah ? 'Tutup' : 'Tambah baru'}
        </button>
      </div>
      {galat && <p className="mt-1 text-sm text-danger">{galat}</p>}

      {menambah && (
        <div className="mt-2 flex gap-2">
          <input
            type="text"
            aria-label={`Nama ${objek} baru`}
            value={namaBaru}
            onChange={(e) => setNamaBaru(e.target.value)}
            className={KELAS_INPUT.replace('mt-1 ', '')}
          />
          <button
            type="button"
            onClick={simpanBaru}
            disabled={menyimpan}
            className="shrink-0 rounded-lg bg-primary px-3 text-sm font-medium text-white hover:bg-navy disabled:opacity-60"
          >
            Simpan {objek}
          </button>
        </div>
      )}
      {pesan && (
        <p role="alert" className="mt-1 text-sm text-danger">
          {pesan}
        </p>
      )}
    </div>
  )
}

function FormProduk({
  produk,
  kategori,
  merek,
  onSimpan,
  onBatal,
  onBuatKategori,
  onBuatMerek,
  bolehUnggulan = false,
}) {
  const [nilai, setNilai] = useState({
    product_name: produk?.product_name ?? '',
    category_id: produk?.category_id ?? '',
    brand_id: produk?.brand_id ?? '',
    sale_price: produk ? String(Math.round(Number(produk.sale_price))) : '',
    description: produk?.description ?? '',
  })
  const [galat, setGalat] = useState({})
  const [pesanUmum, setPesanUmum] = useState(null)
  const [menyimpan, setMenyimpan] = useState(false)
  const [foto, setFoto] = useState({ berkas: null, hapus: false })
  const [unggulan, setUnggulan] = useState(Boolean(produk?.featured_at))

  useEffect(() => {
    const tangani = (event) => {
      if (event.key === 'Escape' && !menyimpan) onBatal()
    }
    window.addEventListener('keydown', tangani)
    return () => window.removeEventListener('keydown', tangani)
  }, [menyimpan, onBatal])

  const ubah = (kolom) => (nilaiBaru) => setNilai((lama) => ({ ...lama, [kolom]: nilaiBaru }))

      async function handleSubmit(event) {
    event.preventDefault()
    setPesanUmum(null)

    const hasil = validasiFormProduk(nilai)
    setGalat(hasil)
    if (Object.keys(hasil).length > 0) return

    setMenyimpan(true)
    const payload = siapkanPayloadProduk(nilai)
          // Produk unggulan hanya diatur Owner (dijaga juga oleh database)
    if (bolehUnggulan && unggulan !== Boolean(produk?.featured_at)) {
      payload.featured_at = unggulan ? new Date().toISOString() : null
    }

    let urlBaru = null
    if (foto.berkas) {
      try {
        urlBaru = await unggahFotoProduk(foto.berkas)
      } catch (error) {
        setPesanUmum(pesanGalatFoto(error))
        setMenyimpan(false)
        return
      }
      payload.image_url = urlBaru
    } else if (foto.hapus) {
      payload.image_url = null
    }

    try {
      await onSimpan(payload)
    } catch (error) {
      // Produk gagal disimpan: foto yang baru diunggah dibersihkan agar tidak jadi berkas yatim
      if (urlBaru) Promise.resolve(hapusFotoProduk(urlBaru)).catch(() => {})
      setPesanUmum(pesanGalatSimpan(error, 'produk'))
      setMenyimpan(false)
      return
    }

    // Foto lama dibersihkan setelah produk berhasil disimpan; kegagalan di sini tidak mengganggu pengguna
    if ((foto.berkas || foto.hapus) && produk?.image_url) {
      Promise.resolve(hapusFotoProduk(produk.image_url)).catch(() => {})
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/40 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="judul-form-produk"
        className="mt-8 w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl"
      >
        <h2 id="judul-form-produk" className="text-xl font-bold text-navy">
          {produk ? 'Ubah Produk' : 'Tambah Produk'}
        </h2>

        <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-4">
          <FotoProdukField urlSaatIni={produk?.image_url ?? null} nilai={foto} onUbah={setFoto} />
          <div>
            <label htmlFor="nama-produk" className="block text-sm font-medium text-ink">
              Nama produk
            </label>
            <input
              id="nama-produk"
              type="text"
              value={nilai.product_name}
              onChange={(e) => ubah('product_name')(e.target.value)}
              aria-invalid={Boolean(galat.product_name)}
              className={KELAS_INPUT}
            />
            {galat.product_name && <p className="mt-1 text-sm text-danger">{galat.product_name}</p>}
          </div>

          <PilihanDenganTambah
            id="kategori-produk"
            label="Kategori"
            objek="kategori"
            daftar={kategori}
            kolomNama="category_name"
            nilai={nilai.category_id}
            onUbah={ubah('category_id')}
            onBuat={onBuatKategori}
            galat={galat.category_id}
          />

          <PilihanDenganTambah
            id="merek-produk"
            label="Merek"
            objek="merek"
            daftar={merek}
            kolomNama="brand_name"
            nilai={nilai.brand_id}
            onUbah={ubah('brand_id')}
            onBuat={onBuatMerek}
            galat={galat.brand_id}
          />

          <div>
            <label htmlFor="harga-produk" className="block text-sm font-medium text-ink">
              Harga (Rp)
            </label>
            <input
              id="harga-produk"
              type="text"
              inputMode="numeric"
              value={nilai.sale_price}
              onChange={(e) => ubah('sale_price')(e.target.value)}
              aria-invalid={Boolean(galat.sale_price)}
              className={KELAS_INPUT}
            />
            {galat.sale_price && <p className="mt-1 text-sm text-danger">{galat.sale_price}</p>}
          </div>

          <div>
            <label htmlFor="deskripsi-produk" className="block text-sm font-medium text-ink">
              Deskripsi (opsional)
            </label>
            <textarea
              id="deskripsi-produk"
              rows={3}
              value={nilai.description}
              onChange={(e) => ubah('description')(e.target.value)}
              aria-invalid={Boolean(galat.description)}
              className={KELAS_INPUT}
            />
            {galat.description && <p className="mt-1 text-sm text-danger">{galat.description}</p>}
          </div>

          {bolehUnggulan && (
            <label className="flex items-start gap-2 text-sm text-ink">
              <input
                type="checkbox"
                checked={unggulan}
                onChange={(e) => setUnggulan(e.target.checked)}
                className="mt-0.5 h-4 w-4"
              />
              <span>
                Tampilkan sebagai produk unggulan
                <span className="block text-xs text-muted">
                  Maksimal 4 produk tampil di Beranda. Yang terakhir ditandai tampil paling besar.
                </span>
              </span>
            </label>
          )}

          {pesanUmum && (
            <p role="alert" className="text-sm text-danger">
              {pesanUmum}
            </p>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onBatal}
              disabled={menyimpan}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm text-ink hover:bg-slate-50 disabled:opacity-60"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={menyimpan}
              className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-navy disabled:opacity-60"
            >
              {menyimpan ? 'Menyimpan...' : 'Simpan'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default FormProduk