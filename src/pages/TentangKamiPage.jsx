import { Link } from 'react-router-dom'
import { ArrowRight, MapPin } from 'lucide-react'
import { TOKO } from '../config/toko'
import { tautanPeta } from '../lib/toko'
import Muncul from '../components/Muncul'

function TentangKamiPage() {
  const { brandStory } = TOKO
  const tentang = TOKO.tentangKami ?? {}
  const cerita = tentang.cerita ?? []
  const nilai = tentang.nilai ?? []
  const galeri = tentang.galeri ?? []
  const alamat = (TOKO.alamat ?? '').trim()
  const peta = tautanPeta(alamat)

  return (
    <div className="bg-white">
      {/* Pembuka editorial: foto di kiri, judul dan narasi di kanan */}
      <section className="relative overflow-hidden bg-primary-soft">
        <div className="brand-media relative aspect-[4/3] w-full sm:aspect-[16/9] lg:absolute lg:inset-y-0 lg:left-0 lg:aspect-auto lg:w-[50%]">
          {brandStory.gambar && (
            <img src={brandStory.gambar} alt={brandStory.alt} className="h-full w-full object-cover object-center" />
          )}
        </div>
        <div className="relative mx-auto flex max-w-6xl justify-end px-4 pb-16 lg:min-h-[560px] lg:items-center lg:py-20">
          <div className="naik-pelan mt-2 max-w-lg lg:mt-0 lg:w-[46%]">
            <h1 className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.25em] text-muted">
              Tentang Kami
              <span aria-hidden="true" className="h-px flex-1 bg-muted/40" />
            </h1>
            <p className="mt-5 text-4xl font-extrabold uppercase leading-[1.05] tracking-tight text-navy sm:text-5xl">
              {brandStory.judul}
              {brandStory.judulAksen && <span className="block italic text-primary">{brandStory.judulAksen}</span>}
            </p>
            {brandStory.paragraf.map((p) => (
              <p key={p} className="mt-5 text-ink/80">
                {p}
              </p>
            ))}
          </div>
        </div>
      </section>

      {(tentang.pengantar || cerita.length > 0) && (
        <section className="mx-auto grid max-w-6xl gap-10 px-4 py-16 md:grid-cols-[1fr_1.3fr] md:py-24">
          <Muncul>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Cerita Kami</p>
            {tentang.pengantar && (
              <p className="mt-3 text-2xl font-semibold leading-snug text-navy sm:text-3xl">{tentang.pengantar}</p>
            )}
          </Muncul>
          <Muncul tunda={120}>
            {cerita.map((p) => (
              <p key={p} className="mb-5 text-lg leading-relaxed text-ink/80 last:mb-0">
                {p}
              </p>
            ))}
          </Muncul>
        </section>
      )}

      {galeri.length > 0 && (
        <section className="mx-auto max-w-6xl px-4" aria-label="Foto lifestyle">
          <div className="grid gap-4 md:grid-cols-5">
            {galeri.map((g, i) => (
              <Muncul key={g.src} tunda={i * 120} kelas={i === 0 ? 'md:col-span-3' : 'md:col-span-2'}>
                <img
                  src={g.src}
                  alt={g.alt}
                  loading="lazy"
                  className="aspect-[4/3] h-full w-full rounded-2xl object-cover md:aspect-auto md:h-[420px]"
                />
              </Muncul>
            ))}
          </div>
        </section>
      )}

      {nilai.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 py-16 md:py-24">
          <Muncul>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Yang Kami Pegang</p>
            <h2 className="mt-1 text-2xl font-extrabold uppercase tracking-tight text-navy sm:text-3xl">
              Filosofi Calceus
            </h2>
          </Muncul>
          <div className="mt-10 grid gap-8 sm:grid-cols-3">
            {nilai.map((n, i) => (
              <Muncul key={n.judul} tunda={i * 120}>
                <div className="border-t-2 border-navy pt-5">
                  <p className="text-sm font-semibold text-muted">{String(i + 1).padStart(2, '0')}</p>
                  <h3 className="mt-2 text-xl font-bold text-navy">{n.judul}</h3>
                  <p className="mt-2 text-ink/80">{n.isi}</p>
                </div>
              </Muncul>
            ))}
          </div>
        </section>
      )}

      <section className="tetap-asli bg-navy text-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-14 md:flex-row md:items-center md:justify-between">
          <div>
            {alamat ? (
              <>
                <h2 className="text-2xl font-bold">Kunjungi Kami</h2>
                <p className="mt-2 flex gap-2 text-primary-soft">
                  <MapPin size={18} aria-hidden="true" className="mt-0.5 shrink-0" />
                  {alamat}
                </p>
                {peta && (
                  <a
                    href={peta}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 inline-block font-medium text-white underline-offset-4 hover:underline"
                  >
                    Buka di Google Maps
                  </a>
                )}
              </>
            ) : (
              <h2 className="text-2xl font-bold">Temukan sepasang yang pas untukmu.</h2>
            )}
          </div>
          <Link
            to="/katalog"
            className="group inline-flex items-center gap-2 self-start rounded-full bg-white px-6 py-3 text-sm font-semibold text-navy hover:bg-primary-soft md:self-auto"
          >
            Lihat Katalog
            <ArrowRight size={16} aria-hidden="true" className="transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
      </section>
    </div>
  )
}

export default TentangKamiPage