import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { TOKO } from '../config/toko'
import { ambilUnggulan } from '../lib/katalogApi'
import { formatRupiah } from '../lib/format'
import VideoHero from '../components/VideoHero'

const ZOOM = 'transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100'

function Foto({ src, alt, kelas }) {
  return src ? (
    <img src={src} alt={alt} loading="lazy" className={kelas} />
  ) : (
    <div className={`flex items-center justify-center bg-surface text-sm text-slate-600 ${kelas}`}>Tanpa foto</div>
  )
}

function SeksiUnggulan({ produk }) {
  if (produk.length === 0) return null
  const [besar, ...kecil] = produk
  return (
    <section className="mx-auto max-w-6xl px-4 py-12">
      <h2 className="text-2xl font-bold text-navy">Koleksi Unggulan</h2>
      <div className="mt-6 grid gap-4 md:grid-cols-5">
        <Link to={`/katalog/${besar.id}`} className="group block overflow-hidden rounded-2xl bg-surface md:col-span-3">
          <div className="aspect-[4/3] overflow-hidden">
            <Foto src={besar.gambar} alt={besar.nama} kelas={`h-full w-full object-cover ${ZOOM}`} />
          </div>
          <div className="p-4">
            <p className="font-semibold text-navy">{besar.nama}</p>
            <p className="font-bold text-navy">{formatRupiah(besar.harga)}</p>
          </div>
        </Link>
        <div className="grid gap-4 md:col-span-2">
          {kecil.map((p) => (
            <Link key={p.id} to={`/katalog/${p.id}`} className="group flex items-center gap-4 overflow-hidden rounded-2xl bg-surface p-3">
              <div className="h-20 w-28 shrink-0 overflow-hidden rounded-xl">
                <Foto src={p.gambar} alt={p.nama} kelas={`h-full w-full object-cover ${ZOOM}`} />
              </div>
              <div>
                <p className="font-semibold text-navy">{p.nama}</p>
                <p className="text-sm font-bold text-navy">{formatRupiah(p.harga)}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}

function BerandaPage() {
  const [unggulan, setUnggulan] = useState([])
  const { hero, kategori, brandStory } = TOKO

  useEffect(() => {
    let dibatalkan = false
    // Bagian pendukung: jika gagal dimuat, bagian ini cukup tidak tampil
    ambilUnggulan()
      .then((data) => {
        if (!dibatalkan) setUnggulan(data)
      })
      .catch(() => {})
    return () => {
      dibatalkan = true
    }
  }, [])

  return (
    <div>
      <section className="bg-gradient-to-br from-primary-soft via-white to-primary-soft">
        <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-12 md:grid-cols-2 md:py-20">
          <div>
            <p className="text-sm font-semibold tracking-[0.2em] text-navy">{hero.eyebrow}</p>
            <h1 className="mt-3 text-4xl font-extrabold leading-tight text-navy sm:text-5xl">{hero.judul}</h1>
            <Link
              to="/katalog"
              className="mt-8 inline-block rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-white hover:bg-navy"
            >
              {`${hero.tombol} →`}
            </Link>
          </div>
          <div className="aspect-[4/3] overflow-hidden rounded-2xl bg-navy">
            <VideoHero video={hero.video} poster={hero.poster} />
          </div>
        </div>
      </section>

      <SeksiUnggulan produk={unggulan} />

      {kategori.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 py-12">
          <h2 className="text-2xl font-bold text-navy">Belanja per Kategori</h2>
          <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
            {kategori.map((k) => (
              <Link
                key={k.kategori}
                to={`/katalog?kategori=${encodeURIComponent(k.kategori)}`}
                className="group block overflow-hidden rounded-2xl bg-surface"
              >
                <div className="aspect-[4/5] overflow-hidden">
                  <Foto src={k.foto} alt="" kelas={`h-full w-full object-cover ${ZOOM}`} />
                </div>
                <p className="p-3 text-sm font-semibold text-navy">{k.nama}</p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {brandStory.paragraf.length > 0 && (
        <section className="bg-surface">
          <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-12 md:grid-cols-2">
            <Foto src={brandStory.foto} alt="" kelas="aspect-[4/3] w-full rounded-2xl object-cover" />
            <div>
              <h2 className="text-3xl font-extrabold text-navy">{brandStory.judul}</h2>
              {brandStory.paragraf.map((p) => (
                <p key={p} className="mt-4 text-ink">
                  {p}
                </p>
              ))}
              <Link to="/tentang-kami" className="mt-4 inline-block font-semibold text-primary hover:underline">
                Pelajari lebih lanjut →
              </Link>
            </div>
          </div>
        </section>
      )}
    </div>
  )
}

export default BerandaPage