import { useState } from 'react'
import KasirTab from '../components/KasirTab'
import RiwayatTab from '../components/RiwayatTab'
import { useAuth } from '../hooks/useAuth'
import { bolehUbahTransaksi } from '../lib/kasir'

const TAB = [
  { id: 'kasir', label: 'Kasir' },
  { id: 'riwayat', label: 'Riwayat' },
]

function PenjualanPage() {
  const { profile } = useAuth()
  const [aktif, setAktif] = useState('kasir')

  return (
    <div>
      <h1 className="text-2xl font-bold text-navy">Transaksi Penjualan</h1>
      <p className="mt-1 text-sm text-muted">Catat penjualan dan lihat riwayat transaksi.</p>

      <div role="tablist" aria-label="Bagian penjualan" className="mt-4 flex gap-2 border-b border-slate-200">
        {TAB.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={aktif === t.id}
            onClick={() => setAktif(t.id)}
            className={`-mb-px border-b-2 px-4 py-2 text-sm font-medium ${
              aktif === t.id
                ? 'border-primary text-primary'
                : 'border-transparent text-muted hover:text-ink'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="mt-6">
        <div hidden={aktif !== 'kasir'}>
          <KasirTab />
        </div>
        {aktif === 'riwayat' && (
          <RiwayatTab
            bolehBatal={profile?.role === 'owner'}
            bolehUbah={(t) => bolehUbahTransaksi(t, profile)}
          />
        )}
      </div>
    </div>
  )
}

export default PenjualanPage