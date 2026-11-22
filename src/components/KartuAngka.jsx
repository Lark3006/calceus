import { Link } from 'react-router-dom'

const WARNA_CATATAN = { naik: 'text-success', turun: 'text-danger', netral: 'text-muted' }

// Kartu angka ringkas. Jika "ke" diisi, seluruh kartu bisa diklik menuju halaman terkait.
function KartuAngka({ judul, nilai, id, ikon: Ikon, catatan, arah = 'netral', ke, peringatan = false }) {
  const isi = (
    <>
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm text-muted">{judul}</p>
        {Ikon && (
          <span
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
              peringatan ? 'bg-orange-50 text-warning' : 'bg-primary-soft text-primary'
            }`}
          >
            <Ikon size={18} aria-hidden="true" />
          </span>
        )}
      </div>
      <p data-testid={id} className="mt-1 text-2xl font-bold text-navy">
        {nilai}
      </p>
      {catatan && <p className={`mt-1 text-xs font-medium ${WARNA_CATATAN[arah]}`}>{catatan}</p>}
    </>
  )

  const kelas = 'block rounded-2xl bg-white p-4 shadow-sm'
  if (ke) {
    return (
      <Link to={ke} className={`${kelas} transition hover:shadow-md hover:ring-1 hover:ring-primary/30`}>
        {isi}
      </Link>
    )
  }
  return <div className={kelas}>{isi}</div>
}

export default KartuAngka