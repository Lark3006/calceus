import { Link, NavLink, Outlet } from 'react-router-dom'

// Menu bertambah (Beranda, Tentang Kami, Kontak) saat halamannya sudah ada
const MENU_PUBLIK = [{ to: '/katalog', label: 'Katalog' }]

function LayoutPublik() {
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <header className="border-b border-slate-200 bg-white">
        <nav
          aria-label="Navigasi utama"
          className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4"
        >
          <Link to="/katalog" className="text-xl font-bold tracking-[0.18em] text-navy">
            CALCEUS
          </Link>
          <div className="flex items-center gap-5 text-sm font-medium">
            {MENU_PUBLIK.map((menu) => (
              <NavLink
                key={menu.to}
                to={menu.to}
                className={({ isActive }) =>
                  isActive
                    ? 'border-b-2 border-primary pb-1 text-navy'
                    : 'border-b-2 border-transparent pb-1 text-muted hover:text-navy'
                }
              >
                {menu.label}
              </NavLink>
            ))}
            <Link
              to="/login"
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-navy hover:bg-surface"
            >
              Masuk staf
            </Link>
          </div>
        </nav>
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="bg-navy text-primary-soft">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-8 text-sm">
          <span className="text-lg font-bold tracking-[0.18em] text-white">CALCEUS</span>
          <span>© 2026 CALCEUS</span>
        </div>
      </footer>
    </div>
  )
}

export default LayoutPublik