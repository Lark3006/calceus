import { TOKO } from '../config/toko'
import { adaKontak, sosialValid, tautanPeta, tautanTelepon } from '../lib/toko'

function Baris({ judul, children }) {
  return (
    <div>
      <dt className="text-sm font-medium text-muted">{judul}</dt>
      <dd className="mt-1 text-ink">{children}</dd>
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

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <h1 className="text-3xl font-bold text-navy">Kontak</h1>
      <p className="mt-2 text-slate-600">Kunjungi atau hubungi kami.</p>

      {!adaKontak(TOKO) && <p className="mt-8 text-sm text-slate-600">Informasi kontak belum tersedia.</p>}

      <dl className="mt-8 grid gap-6 sm:grid-cols-2">
        {alamat && (
          <Baris judul="Alamat">
            <p>{alamat}</p>
            {peta && (
              <a href={peta} target="_blank" rel="noopener noreferrer" className="font-medium text-primary hover:underline">
                Buka di Google Maps
              </a>
            )}
          </Baris>
        )}
        {telepon && (
          <Baris judul="Telepon">
            <a href={telepon} className="text-primary hover:underline">
              {TOKO.telepon}
            </a>
          </Baris>
        )}
        {email && (
          <Baris judul="Email">
            <a href={`mailto:${email}`} className="text-primary hover:underline">
              {email}
            </a>
          </Baris>
        )}
        {jamBuka && <Baris judul="Jam buka">{jamBuka}</Baris>}
        {sosial.length > 0 && (
          <Baris judul="Media sosial">
            <ul className="flex flex-wrap gap-x-4 gap-y-1">
              {sosial.map((s) => (
                <li key={s.url}>
                  <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                    {s.nama}
                  </a>
                </li>
              ))}
            </ul>
          </Baris>
        )}
      </dl>
    </div>
  )
}

export default KontakPage