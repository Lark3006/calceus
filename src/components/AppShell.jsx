import { Suspense, useEffect, useState } from 'react'
import { Outlet } from 'react-router-dom'
import { Menu, LogOut } from 'lucide-react'
import Sidebar from './Sidebar'
import { useAuth } from '../hooks/useAuth'

const LABEL_PERAN = { owner: 'Owner', employee: 'Pegawai' }
const FORMAT_HARI = new Intl.DateTimeFormat('id-ID', { dateStyle: 'full', timeZone: 'Asia/Jakarta' })

function AppShell() {
  const { profile, keluar } = useAuth()
  const [terbuka, setTerbuka] = useState(false)

  useEffect(() => {
    if (!terbuka) return undefined
    const tangani = (event) => {
      if (event.key === 'Escape') setTerbuka(false)
    }
    window.addEventListener('keydown', tangani)
    return () => window.removeEventListener('keydown', tangani)
  }, [terbuka])

  return (
    <div className="min-h-screen bg-surface">
      <Sidebar terbuka={terbuka} onTutup={() => setTerbuka(false)} />
      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center border-b border-slate-200 bg-white px-4 lg:px-8">
          <button
            type="button"
            onClick={() => setTerbuka(true)}
            aria-label="Buka menu"
            className="rounded p-2 text-ink hover:bg-slate-100 lg:hidden"
          >
            <Menu size={20} aria-hidden="true" />
          </button>
          <p className="ml-2 hidden text-sm text-muted sm:block lg:ml-0">{FORMAT_HARI.format(new Date())}</p>
          <div className="ml-auto flex items-center gap-4">
            <div className="text-right">
              <p className="text-sm font-medium text-ink">{profile?.full_name}</p>
              <p className="text-xs text-muted">{LABEL_PERAN[profile?.role] ?? ''}</p>
            </div>
            <button
              type="button"
              onClick={keluar}
              className="flex items-center gap-2 rounded-lg border border-slate-300 px-3 py-2 text-sm text-ink hover:bg-slate-50"
            >
              <LogOut size={16} aria-hidden="true" />
              Keluar
            </button>
          </div>
        </header>
        <main className="p-4 lg:p-8">
          <Suspense fallback={<p className="text-sm text-muted">Memuat halaman...</p>}>
            <Outlet />
          </Suspense>
        </main>
      </div>
    </div>
  )
}
  
export default AppShell