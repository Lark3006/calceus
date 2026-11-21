import { Link } from 'react-router-dom'
import { AtSign, Clock, Mail, MapPin, Phone } from 'lucide-react'
import { TOKO } from '../config/toko'
import { adaKontak, sosialValid, tautanPeta, tautanTelepon } from '../lib/toko'

function Kartu({ ikon: Ikon, judul, children }) {
  return (
    <div className="flex gap-4 rounded-2xl bg-white p-5 ring-1 ring-slate-200">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary">
        <Ikon size={20} aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <dt className="text-sm font-medium text-muted">{judul}</dt>
        <dd className="mt-1 break-words text-ink">{children}</dd>
      </div>
    </div>
  )
}

function KontakPage() {
  const alamat = (TOKO.alamat ?? '').trim()
  const telepon = tautanTelepon(TOKO.telepon)
  const email = (TOKO.email ?? '').trim()
  const jamBuka = (TOKO.jamBuka ?? '').trim()
  const peta = tautanPeta(alamat)
  const sosial = sosialValid(TOKO.mediaSosial)
  const kosong = !adaKontak(TOKO) && !jamBuka

  return (
    <div className="bg-surface">
      <section className="tetap-asli bg-gradient-to-br from-navy to-primary text-white">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:py-16">
          <h1 className="text-3xl font-bold sm:text-4xl">Kontak</h1>
          <p className="mt-2 max-w-xl text-primary-soft">
            Kunjungi atau hubungi kami. Cek ukuran dan stok di katalog, lalu coba langsung di toko.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 py-12">
        {kosong ? (
          <div className="rounded-2xl bg-white px-6 py-12 text-center ring-1 ring-slate-200">
            <p className="text-lg font-semibold text-navy">Informasi kontak belum tersedia.</p>
            <p className="mt-1 text-sm text-slate-600">Sementara itu, kamu tetap bisa melihat koleksi kami.</p>
            <Link
              to="/katalog"
              className="mt-6 inline-block rounded-full bg-navy px-6 py-3 text-sm font-semibold text-white hover:bg-primary"
            >
              Lihat Katalog
            </Link>
          </div>
        ) : (
          <div className={`grid gap-8 ${alamat ? 'lg:grid-cols-2' : ''}`}>
            <dl className="grid content-start gap-4 sm:grid-cols-2 lg:grid-cols-1">
              {alamat && (
                <Kartu ikon={MapPin} judul="Alamat">
                  <p>{alamat}</p>
                  {peta && (
                    <a
                      href={peta}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1 inline-block font-medium text-primary hover:underline"
                    >
                      Buka di Google Maps
                    </a>
                  )}
                </Kartu>
              )}
              {telepon && (
                <Kartu ikon={Phone} judul="Telepon">
                  <a href={telepon} className="text-primary hover:underline">
                    {TOKO.telepon}
                  </a>
                </Kartu>
              )}
              {email && (
                <Kartu ikon={Mail} judul="Email">
                  <a href={`mailto:${email}`} className="text-primary hover:underline">
                    {email}
                  </a>
                </Kartu>
              )}
              {jamBuka && (
                <Kartu ikon={Clock} judul="Jam buka">
                  {jamBuka}
                </Kartu>
              )}
              {sosial.length > 0 && (
                <Kartu ikon={AtSign} judul="Media sosial">
                  <ul className="flex flex-wrap gap-x-4 gap-y-1">
                    {sosial.map((s) => (
                      <li key={s.url}>
                        <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                          {s.nama}
                        </a>
                      </li>
                    ))}
                  </ul>
                </Kartu>
              )}
            </dl>

            {alamat && (
              <iframe
                title={`Peta lokasi ${TOKO.nama}`}
                src={`https://www.google.com/maps?q=${encodeURIComponent(alamat)}&output=embed`}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="h-80 w-full rounded-2xl border-0 ring-1 ring-slate-200 lg:h-full lg:min-h-[420px]"
              />
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default KontakPage