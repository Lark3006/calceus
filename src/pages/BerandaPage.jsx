import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ImageOff } from 'lucide-react'
import { TOKO } from '../config/toko'
import { ambilKatalog, ambilUnggulan } from '../lib/katalogApi'
import { formatRupiah } from '../lib/format'
import { kategoriDariProduk } from '../lib/katalog'
import VideoHero from '../components/VideoHero'
import Muncul from '../components/Muncul'

const ZOOM =
  'transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100'

function Foto({ src, alt, kelas }) {
  const [gagal, setGagal] = useState(false)
  if (!src || gagal) {
    return (
      <div className={`flex flex-col items-center justify-center gap-2 bg-surface text-sm text-slate-500 ${kelas}`}>
        <ImageOff size={22} aria-hidden="true" />
        <span>Tanpa foto</span>
      </div>
    )
  }
  return <img src={src} alt={alt} loading="lazy" onError={() => setGagal(true)} className={kelas} />
}

function JudulSeksi({ label, judul, tautan }) {
  return (
    <div className="flex items-end justify-between gap-4">
      <div>
        {label && <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">{label}</p>}
        <h2 className="mt-1 text-2xl font-extrabold uppercase tracking-tight text-navy sm:text-3xl">{judul}</h2>
      </div>
      {tautan && (
        <Link
          to={tautan.to}
          className="group hidden shrink-0 items-center gap-1 text-sm font-semibold text-primary sm:inline-flex"
        >
          {tautan.label}
          <ArrowRight size={16} aria-hidden="true" className="transition-transform group-hover:translate-x-0.5" />
        </Link>
      )}
    </div>
  )
}

// Teks di kiri, video di kanan; keduanya menyatu lewat gradasi dan garis blur
function HeroBanner({ hero }) {
  return (
    <section className="relative overflow-hidden bg-white">
      <div className="hero-media relative aspect-4/3 w-full sm:aspect-[16/9] lg:absolute lg:inset-y-0 lg:right-0 lg:aspect-auto lg:w-[64%]">
        <VideoHero video={hero.video} poster={hero.poster} alt="" kelas="bg-surface" />
        <div
          aria-hidden="true"
          className="hero-blur pointer-events-none absolute inset-x-0 bottom-0 h-1/3 backdrop-blur-md lg:inset-y-0 lg:left-0 lg:right-auto lg:h-full lg:w-1/3"
        />
      </div>

      <div className="relative mx-auto flex max-w-6xl items-center px-4 pb-14 lg:min-h-[min(82vh,720px)] lg:py-20">
        <div className="naik-pelan mt-2 max-w-md sm:-mt-10 lg:mt-0">
          {hero.eyebrow && (
            <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.25em] text-primary">
              <span aria-hidden="true" className="h-px w-8 bg-primary" />
              {hero.eyebrow}
            </p>
          )}
          <h1 className="mt-4 text-4xl font-extrabold uppercase leading-[1.05] tracking-tight text-navy sm:text-5xl lg:text-6xl">
            {hero.judul}
            {hero.judulAksen && (
              <>
                {' '}
                <span className="block italic text-primary">{hero.judulAksen}</span>
              </>
            )}
          </h1>
          {hero.subjudul && <p className="mt-5 text-base text-muted sm:text-lg">{hero.subjudul}</p>}
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
            <Link
              to="/katalog"
              className="group inline-flex items-center gap-2 rounded-full bg-navy px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-navy/20 transition hover:bg-primary"
            >
              {hero.tombol}
              <ArrowRight size={16} aria-hidden="true" className="transition-transform group-hover:translate-x-0.5" />
            </Link>
            <Link to="/tentang-kami" className="text-sm font-semibold text-navy underline-offset-4 hover:underline">
              Tentang Calceus
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}

function SeksiUnggulan({ produk }) {
  if (produk.length === 0) return null
  const [besar, ...kecil] = produk
  return (
    <section className="mx-auto max-w-6xl px-4 pt-16">
      <Muncul>
        <JudulSeksi label="Pilihan Calceus" judul="Koleksi Unggulan" tautan={{ to: '/katalog', label: 'Lihat semua' }} />
      </Muncul>
      <div className="mt-8 grid gap-4 md:grid-cols-5">
        <Muncul kelas="md:col-span-3">
          <Link to={`/katalog/${besar.id}`} className="group block h-full overflow-hidden rounded-2xl bg-surface">
            <div className="aspect-[4/3] overflow-hidden">
              <Foto src={besar.gambar} alt={besar.nama} kelas={`h-full w-full object-cover ${ZOOM}`} />
            </div>
            <div className="flex items-end justify-between gap-4 p-5">
              <div>
                {besar.kategori && <p className="text-xs text-muted">{besar.kategori}</p>}
                <p className="text-lg font-semibold text-navy">{besar.nama}</p>
              </div>
              <p className="shrink-0 font-bold text-navy">{formatRupiah(besar.harga)}</p>
            </div>
          </Link>
        </Muncul>
        <div className="grid gap-4 md:col-span-2">
          {kecil.map((p, i) => (
            <Muncul key={p.id} tunda={(i + 1) * 120}>
              <Link
                to={`/katalog/${p.id}`}
                className="group flex h-full items-center gap-4 overflow-hidden rounded-2xl bg-surface p-3"
              >
                <div className="h-24 w-28 shrink-0 overflow-hidden rounded-xl">
                  <Foto src={p.gambar} alt={p.nama} kelas={`h-full w-full object-cover ${ZOOM}`} />
                </div>
                <div className="min-w-0">
                  {p.kategori && <p className="text-xs text-muted">{p.kategori}</p>}
                  <p className="truncate font-semibold text-navy">{p.nama}</p>
                  <p className="text-sm font-bold text-navy">{formatRupiah(p.harga)}</p>
                </div>
              </Link>
            </Muncul>
          ))}
        </div>
      </div>
    </section>
  )
}

function SeksiKategori({ kategori }) {
  if (kategori.length === 0) return null
  return (
    <section className="mx-auto max-w-6xl px-4 py-16">
      <Muncul>
        <JudulSeksi label="Temukan gayamu" judul="Belanja per Kategori" />
      </Muncul>
      <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4">
        {kategori.map((k, i) => (
          <Muncul key={k.kategori} tunda={i * 120}>
            <Link
              to={`/katalog?kategori=${encodeURIComponent(k.kategori)}`}
              className="tetap-asli group relative block aspect-[4/5] overflow-hidden rounded-2xl bg-gradient-to-br from-navy to-primary"
            >
              {k.foto && <Foto src={k.foto} alt="" kelas={`absolute inset-0 h-full w-full object-cover ${ZOOM}`} />}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-navy/80 via-navy/10 to-transparent"
              />
              <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 p-4 text-white">
                <p className="font-semibold">{k.nama}</p>
                <ArrowRight
                  size={18}
                  aria-hidden="true"
                  className="shrink-0 transition-transform group-hover:translate-x-1"
                />
              </div>
            </Link>
          </Muncul>
        ))}
      </div>
    </section>
  )
}

function BrandStory({ cerita }) {
  return (
    <section className="relative overflow-hidden bg-primary-soft">
      <div className="brand-media relative aspect-[4/3] w-full sm:aspect-[16/9] lg:absolute lg:inset-y-0 lg:left-0 lg:aspect-auto lg:w-[55%]">
        <Foto src={cerita.gambar} alt={cerita.alt} kelas="h-full w-full object-cover object-center" />
      </div>
      <div className="relative mx-auto flex max-w-6xl justify-end px-4 pb-16 lg:min-h-[600px] lg:items-center lg:py-20">
        <Muncul kelas="mt-2 max-w-lg lg:mt-0 lg:w-[45%]">
          <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.25em] text-muted">
            {cerita.label}
            <span aria-hidden="true" className="h-px flex-1 bg-muted/40" />
          </p>
          <h2 className="mt-5 text-4xl font-extrabold uppercase leading-[1.05] tracking-tight text-navy sm:text-5xl">
            {cerita.judul}
            {cerita.judulAksen && (
              <>
                {' '}
                <span className="block italic text-primary">{cerita.judulAksen}</span>
              </>
            )}
          </h2>
          {cerita.paragraf.map((p) => (
            <p key={p} className="mt-5 text-ink/80">
              {p}
            </p>
          ))}
          <Link
            to="/tentang-kami"
            className="group mt-8 inline-flex items-center gap-3 rounded-full bg-white/70 px-6 py-3 text-sm font-semibold uppercase tracking-wider text-navy ring-1 ring-navy/10 transition hover:bg-white"
          >
            {cerita.tombol}
            <ArrowRight size={18} aria-hidden="true" className="transition-transform group-hover:translate-x-1" />
          </Link>
        </Muncul>
      </div>
    </section>
  )
}

function BerandaPage() {
  const [unggulan, setUnggulan] = useState([])
  const [produk, setProduk] = useState([])
  const { hero, kategori, brandStory } = TOKO
  const kategoriManual = kategori.length > 0

  useEffect(() => {
    let dibatalkan = false
    // Bagian pendukung: jika gagal dimuat, bagian ini cukup tidak tampil
    ambilUnggulan()
      .then((data) => {
        if (!dibatalkan) setUnggulan(data ?? [])
      })
      .catch(() => {})
    if (!kategoriManual) {
      ambilKatalog()
        .then((data) => {
          if (!dibatalkan) setProduk(data ?? [])
        })
        .catch(() => {})
    }
    return () => {
      dibatalkan = true
    }
  }, [kategoriManual])

  const daftarKategori = useMemo(
    () => (kategoriManual ? kategori : kategoriDariProduk(produk)),
    [kategoriManual, kategori, produk],
  )

  return (
    <div>
      <HeroBanner hero={hero} />
      <SeksiUnggulan produk={unggulan} />
      <SeksiKategori kategori={daftarKategori} />
      {brandStory.gambar && <BrandStory cerita={brandStory} />}
    </div>
  )
}

export default BerandaPage