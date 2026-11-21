import { useState } from 'react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { Clock, Mail, MapPin, Menu, Moon, Phone, Sun, X } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { useTema } from '../hooks/useTema'
import { useInfoToko } from '../hooks/useInfoToko'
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

function TombolTema({ gelap, onKlik }) {
  return (
    <button
      type="button"
      onClick={onKlik}
      aria-label={gelap ? 'Ganti ke mode terang' : 'Ganti ke mode gelap'}
      title={gelap ? 'Mode terang' : 'Mode gelap'}
      className="rounded-full p-2 text-navy transition-colors hover:bg-surface"
    >
      {gelap ? <Sun size={20} aria-hidden="true" /> : <Moon size={20} aria-hidden="true" />}
    </button>
  )
}

function LayoutPublik() {
  const { session, profile } = useAuth()
  const [menuTerbuka, setMenuTerbuka] = useState(false)
  const { gelap, gantiTema } = useTema()
  const TOKO = useInfoToko()

  const staf = Boolean(session && profile?.is_active)
  const jamBuka = (TOKO.jamBuka ?? '').trim()
  const alamat = (TOKO.alamat ?? '').trim()
  const telepon = tautanTelepon(TOKO.telepon)
  const email = (TOKO.email ?? '').trim()
  const sosial = sosialValid(TOKO.mediaSosial)

  return (
    <div className={`flex min-h-screen flex-col bg-white text-ink ${gelap ? 'tema-gelap' : ''}`}>
      <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/85 backdrop-blur-md">
        <nav aria-label="Navigasi utama" className="mx-auto max-w-6xl px-4">
          <div className="flex items-center justify-between gap-4 py-4">
            <Link to="/" className="text-xl font-bold tracking-[0.18em] text-navy">
              {TOKO.nama}
            </Link>
            <div className="hidden items-center gap-6 text-sm font-medium md:flex">
              {MENU_PUBLIK.map((m) => (
                <NavLink key={m.to} to={m.to} end={m.end} className={kelasDesktop}>
                  {m.label}
                </NavLink>
              ))}
              <TombolTema gelap={gelap} onKlik={gantiTema} />
              {/* Pengunjung tidak punya akun; tautan dashboard hanya muncul untuk staf yang sudah login */}
              {staf && (
                <Link
                  to="/dashboard"
                  className="rounded-lg border border-slate-300 px-3 py-1.5 text-navy hover:bg-surface"
                >
                  Dashboard
                </Link>
              )}
            </div>
            <div className="flex items-center gap-1 md:hidden">
              <TombolTema gelap={gelap} onKlik={gantiTema} />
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
          </div>
          {menuTerbuka && (
            <div
              id="menu-mobile"
              className="flex flex-col gap-3 border-t border-slate-200 py-4 text-sm font-medium md:hidden"
            >
              {MENU_PUBLIK.map((m) => (
                <NavLink key={m.to} to={m.to} end={m.end} onClick={() => setMenuTerbuka(false)} className={kelasMobile}>
                  {m.label}
                </NavLink>
              ))}
              {staf && (
                <Link to="/dashboard" onClick={() => setMenuTerbuka(false)} className="text-primary">
                  Dashboard
                </Link>
              )}
            </div>
          )}
        </nav>
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="tetap-asli bg-navy text-primary-soft">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 text-sm md:grid-cols-[1.4fr_1fr_1.4fr]">
          <div>
            <p className="text-lg font-bold tracking-[0.18em] text-white">{TOKO.nama}</p>
            {TOKO.tagline && <p className="mt-2">{TOKO.tagline}</p>}
            <p className="mt-4 max-w-xs text-primary-soft/70">
              Katalog sepatu Calceus. Cek koleksi dan ukuran di sini, lalu coba langsung di toko.
            </p>
          </div>
          <nav aria-label="Navigasi footer">
            <p className="font-semibold text-white">Menu</p>
            <ul className="mt-3 space-y-2">
              {MENU_PUBLIK.map((m) => (
                <li key={m.to}>
                  <Link to={m.to} className="hover:text-white hover:underline">
                    {m.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div>
            <p className="font-semibold text-white">Kontak</p>
            {adaKontak(TOKO) || jamBuka ? (
              <ul className="mt-3 space-y-2">
                {alamat && (
                  <li className="flex gap-2">
                    <MapPin size={16} aria-hidden="true" className="mt-0.5 shrink-0" />
                    <span>{alamat}</span>
                  </li>
                )}
                {telepon && (
                  <li className="flex gap-2">
                    <Phone size={16} aria-hidden="true" className="mt-0.5 shrink-0" />
                    <a href={telepon} className="hover:text-white hover:underline">
                      {TOKO.telepon}
                    </a>
                  </li>
                )}
                {email && (
                  <li className="flex gap-2">
                    <Mail size={16} aria-hidden="true" className="mt-0.5 shrink-0" />
                    <a href={`mailto:${email}`} className="hover:text-white hover:underline">
                      {email}
                    </a>
                  </li>
                )}
                {jamBuka && (
                  <li className="flex gap-2">
                    <Clock size={16} aria-hidden="true" className="mt-0.5 shrink-0" />
                    <span>{jamBuka}</span>
                  </li>
                )}
              </ul>
            ) : (
              <p className="mt-3">
                <Link to="/kontak" className="hover:text-white hover:underline">
                  Lihat halaman kontak
                </Link>
              </p>
            )}
            {sosial.length > 0 && (
              <ul className="mt-4 flex flex-wrap gap-2">
                {sosial.map((s) => (
                  <li key={s.url}>
                    <a
                      href={s.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-block rounded-full border border-white/20 px-3 py-1 hover:border-white hover:text-white"
                    >
                      {s.nama}
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
        <div className="border-t border-white/10">
          <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-4 text-xs sm:flex-row">
            <p>{`© 2026 ${TOKO.nama}. Semua hak dilindungi.`}</p>
            {!staf && (
              <Link to="/login" className="text-primary-soft/60 hover:text-white">
                Masuk staf
              </Link>
            )}
          </div>
        </div>
      </footer>
    </div>
  )
}

export default LayoutPublik