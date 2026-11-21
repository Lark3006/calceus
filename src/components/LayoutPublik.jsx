import { useState } from 'react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { Menu, X } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { TOKO } from '../config/toko'
import { adaKontak, sosialValid, tautanTelepon } from '../lib/toko'

const MENU_PUBLIK = [
  { to: '/', label: 'Beranda', end: true },
  { to: '/katalog', label: 'Katalog' },
  { to: '/tentang-kami', label: 'Tentang Kami' },
  { to: '/kontak', label: 'Kontak' },
]

const kelasDesktop = ({ isActive }) =>
  isActive
    ? 'border-b-2 border-primary pb-1 text-navy'
    : 'border-b-2 border-transparent pb-1 text-muted hover:text-navy'
const kelasMobile = ({ isActive }) => (isActive ? 'font-semibold text-navy' : 'text-slate-600 hover:text-navy')

function LayoutPublik() {
  const { session, profile } = useAuth()
  const [menuTerbuka, setMenuTerbuka] = useState(false)

  const staf = Boolean(session && profile?.is_active)
  const tautStaf = staf ? { to: '/dashboard', label: 'Dashboard' } : { to: '/login', label: 'Masuk staf' }
  const alamat = (TOKO.alamat ?? '').trim()
  const telepon = tautanTelepon(TOKO.telepon)
  const email = (TOKO.email ?? '').trim()
  const sosial = sosialValid(TOKO.mediaSosial)

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <header className="border-b border-slate-200 bg-white">
        <nav aria-label="Navigasi utama" className="mx-auto max-w-6xl px-4">
          <div className="flex items-center justify-between gap-4 py-4">
            <Link to="/dashboard" className="text-xl font-bold tracking-[0.18em] text-navy">
              {TOKO.nama}
            </Link>
            <div className="hidden items-center gap-6 text-sm font-medium md:flex">
              {MENU_PUBLIK.map((m) => (
                <NavLink key={m.to} to={m.to} end={m.end} className={kelasDesktop}>
                  {m.label}
                </NavLink>
              ))}
              <Link to={tautStaf.to} className="rounded-lg border border-slate-300 px-3 py-1.5 text-navy hover:bg-surface">
                {tautStaf.label}
              </Link>
            </div>
            <button
              type="button"
              onClick={() => setMenuTerbuka((t) => !t)}
              aria-expanded={menuTerbuka}
              aria-controls="menu-mobile"
              aria-label={menuTerbuka ? 'Tutup menu' : 'Buka menu'}
              className="rounded-lg p-2 text-navy hover:bg-surface md:hidden"
            >
              {menuTerbuka ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
            </button>
          </div>
          {menuTerbuka && (
            <div id="menu-mobile" className="flex flex-col gap-3 border-t border-slate-200 py-4 text-sm font-medium md:hidden">
              {MENU_PUBLIK.map((m) => (
                <NavLink key={m.to} to={m.to} end={m.end} onClick={() => setMenuTerbuka(false)} className={kelasMobile}>
                  {m.label}
                </NavLink>
              ))}
              <Link to={tautStaf.to} onClick={() => setMenuTerbuka(false)} className="text-primary">
                {tautStaf.label}
              </Link>
            </div>
          )}
        </nav>
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="bg-navy text-primary-soft">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 text-sm md:grid-cols-3">
          <div>
            <p className="text-lg font-bold tracking-[0.18em] text-white">{TOKO.nama}</p>
            {TOKO.tagline && <p className="mt-2">{TOKO.tagline}</p>}
          </div>
          <nav aria-label="Navigasi footer">
            <p className="font-semibold text-white">Menu</p>
            <ul className="mt-2 space-y-1">
              {MENU_PUBLIK.map((m) => (
                <li key={m.to}>
                  <Link to={m.to} className="hover:underline">
                    {m.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          {adaKontak(TOKO) && (
            <div>
              <p className="font-semibold text-white">Kontak</p>
              <ul className="mt-2 space-y-1">
                {alamat && <li>{alamat}</li>}
                {telepon && (
                  <li>
                    <a href={telepon} className="hover:underline">
                      {TOKO.telepon}
                    </a>
                  </li>
                )}
                {email && (
                  <li>
                    <a href={`mailto:${email}`} className="hover:underline">
                      {email}
                    </a>
                  </li>
                )}
              </ul>
              {sosial.length > 0 && (
                <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1">
                  {sosial.map((s) => (
                    <li key={s.url}>
                      <a href={s.url} target="_blank" rel="noopener noreferrer" className="hover:underline">
                        {s.nama}
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
        <div className="border-t border-white/10 py-4 text-center text-xs">{`© 2026 ${TOKO.nama}`}</div>
      </footer>
    </div>
  )
}

export default LayoutPublik