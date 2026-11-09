import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { canAccess } from '../lib/access'

function Layar({ judul, children }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-surface p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 text-center shadow-lg">
        <h1 className="text-xl font-semibold text-navy">{judul}</h1>
        {children}
      </div>
    </div>
  )
}

function TombolKeluar({ onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="mt-4 rounded-lg bg-primary px-4 py-2 text-white hover:bg-navy"
    >
      Keluar
    </button>
  )
}

// menuKey opsional: jika diisi, pengguna juga harus punya akses ke menu itu.
// Ini lapisan UX saja. Keamanan data tetap ditegakkan RLS di database.
function ProtectedRoute({ menuKey }) {
  const { session, profile, permissionKeys, sedangMemuat, gagalMemuat, keluar } = useAuth()

  if (sedangMemuat) return <Layar judul="Memuat..." />
  if (!session) return <Navigate to="/login" replace />

  if (gagalMemuat) {
    return (
      <Layar judul="Gagal memuat data akun">
        <p className="mt-2 text-sm text-muted">Periksa koneksi internet lalu muat ulang halaman.</p>
        <TombolKeluar onClick={keluar} />
      </Layar>
    )
  }

  if (!profile || !profile.is_active) {
    return (
      <Layar judul="Akun tidak aktif atau belum terdaftar">
        <p className="mt-2 text-sm text-muted">Hubungi Owner untuk bantuan.</p>
        <TombolKeluar onClick={keluar} />
      </Layar>
    )
  }

  if (menuKey && !canAccess(profile, permissionKeys, menuKey)) {
    return (
      <Layar judul="Anda tidak memiliki akses ke halaman ini">
        <p className="mt-2 text-sm text-muted">Hubungi Owner jika Anda memerlukan akses.</p>
      </Layar>
    )
  }

  return <Outlet />
}

export default ProtectedRoute