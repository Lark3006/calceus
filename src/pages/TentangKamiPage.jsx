import { TOKO } from '../config/toko'
import { tautanPeta } from '../lib/toko'

function TentangKamiPage() {
  const { brandStory } = TOKO
  const alamat = (TOKO.alamat ?? '').trim()
  const peta = tautanPeta(alamat)

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <h1 className="text-3xl font-bold text-navy">Tentang Kami</h1>
      <div className="mt-8 grid items-start gap-8 md:grid-cols-2">
        {brandStory.gambar && (
          <img src={brandStory.gambar} alt={brandStory.alt} className="aspect-[4/5] w-full rounded-2xl object-left" />
        )}
        <div>
          <h2 className="text-2xl font-extrabold text-navy">{brandStory.judul}</h2>
          {brandStory.paragraf.map((p) => (
            <p key={p} className="mt-4 text-ink">
              {p}
            </p>
          ))}
        </div>
      </div>

      {alamat && (
        <section className="mt-12">
          <h2 className="text-xl font-bold text-navy">Kunjungi Kami</h2>
          <p className="mt-2 text-ink">{alamat}</p>
          {peta && (
            <a href={peta} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block font-medium text-primary hover:underline">
              Buka di Google Maps
            </a>
          )}
        </section>
      )}
    </div>
  )
}

export default TentangKamiPage