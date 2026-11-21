import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { TOKO } from '../config/toko'
import { ambilUnggulan } from '../lib/katalogApi'
import { formatRupiah } from '../lib/format'
import VideoHero from '../components/VideoHero'
import Muncul from '../components/Muncul'

const ZOOM =
  'transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100'

function Foto({ src, alt, kelas }) {
  const [gagal, setGagal] = useState(false)
  if (!src || gagal) {
    return (
      <div className={`flex items-center justify-center bg-surface text-sm text-slate-600 ${kelas}`}>Tanpa foto</div>
    )
  }
  return <img src={src} alt={alt} loading="lazy" onError={() => setGagal(true)} className={kelas} />
}

// Tautan transparan di atas tombol yang tergambar di dalam gambar banner
function TautanDiGambar({ area, to, label, kelas }) {
  return (
    <Link
      to={to}
      aria-label={label}
      style={{ left: `${area.kiri}%`, top: `${area.atas}%`, width: `${area.lebar}%`, height: `${area.tinggi}%` }}
      className={`absolute rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 ${kelas}`}
    />
  )
}

function HeroBanner({ hero }) {
  return (
    <section>
      {/* Layar lebar: gambar desain utuh, tombolnya diberi tautan transparan */}
      <div className="relative hidden aspect-video w-full overflow-hidden bg-navy lg:block">
        <h1 className="sr-only">{hero.judul}</h1>
        <VideoHero video={hero.video} poster={hero.gambar} alt={hero.alt} />
        <TautanDiGambar
          area={hero.tombolArea}
          to="/katalog"
          label={hero.tombol}
          kelas="hover:bg-white/10 focus-visible:ring-white"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-b from-transparent to-white"
        />
      </div>

      {/* Layar lebih kecil: foto dipotong agar teks yang tergambar tidak ikut, teks asli di sampingnya */}
      <div className="bg-navy text-white sm:grid sm:grid-cols-2 lg:hidden">
        <div className="aspect-[4/5] overflow-hidden sm:order-2">
          <Foto src={hero.gambar} alt="" kelas="h-full w-full object-cover object-right" />
        </div>
        <div className="flex flex-col justify-center px-6 py-8 sm:order-1">
          <p className="text-xs font-semibold tracking-[0.2em] text-primary-soft">{hero.eyebrow}</p>
          <h1 className="mt-2 text-4xl font-extrabold italic leading-tight">{hero.judul}</h1>
          <p className="mt-3 text-primary-soft">{hero.subjudul}</p>
          <Link
            to="/katalog"
            className="mt-6 inline-block self-start rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-white hover:bg-white hover:text-navy"
          >
            {`${hero.tombol} →`}
          </Link>
        </div>
      </div>
    </section>
  )
}

function SeksiUnggulan({ produk }) {
  if (produk.length === 0) return null
  const [besar, ...kecil] = produk
  return (
    <Muncul>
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
              <Link
                key={p.id}
                to={`/katalog/${p.id}`}
                className="group flex items-center gap-4 overflow-hidden rounded-2xl bg-surface p-3"
              >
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
    </Muncul>
  )
}

function BrandStory({ cerita }) {
  return (
    <Muncul>
      <section>
        <div className="relative hidden aspect-video w-full overflow-hidden bg-surface lg:block">
          <h2 className="sr-only">{cerita.judul}</h2>
          <Foto src={cerita.gambar} alt={cerita.alt} kelas="h-full w-full object-cover" />
          <TautanDiGambar
            area={cerita.tautanArea}
            to="/tentang-kami"
            label={cerita.tombol}
            kelas="hover:bg-navy/5 focus-visible:ring-primary"
          />
        </div>

        <div className="bg-surface sm:grid sm:grid-cols-2 sm:items-center lg:hidden">
          <div className="aspect-[4/5] overflow-hidden">
            <Foto src={cerita.gambar} alt="" kelas="h-full w-full object-cover object-left" />
          </div>
          <div className="px-6 py-8">
            <h2 className="text-3xl font-extrabold text-navy">{cerita.judul}</h2>
            {cerita.paragraf.map((p) => (
              <p key={p} className="mt-4 text-ink">
                {p}
              </p>
            ))}
            <Link to="/tentang-kami" className="mt-4 inline-block font-semibold text-primary hover:underline">
              {`${cerita.tombol} →`}
            </Link>
          </div>
        </div>
      </section>
    </Muncul>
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
      <HeroBanner hero={hero} />

      <SeksiUnggulan produk={unggulan} />

      {kategori.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 py-12">
          <Muncul>
            <h2 className="text-2xl font-bold text-navy">Belanja per Kategori</h2>
          </Muncul>
          <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
            {kategori.map((k, i) => (
              <Muncul key={k.kategori} tunda={i * 120}>
                <Link
                  to={`/katalog?kategori=${encodeURIComponent(k.kategori)}`}
                  className="group block overflow-hidden rounded-2xl bg-surface"
                >
                  <div className="aspect-[4/5] overflow-hidden">
                    <Foto src={k.foto} alt="" kelas={`h-full w-full object-cover ${ZOOM}`} />
                  </div>
                  <p className="p-3 text-sm font-semibold text-navy">{k.nama}</p>
                </Link>
              </Muncul>
            ))}
          </div>
        </section>
      )}

      {brandStory.gambar && <BrandStory cerita={brandStory} />}
    </div>
  )
}

export default BerandaPage