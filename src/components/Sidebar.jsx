import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  Package,
  Boxes,
  PackagePlus,
  ShoppingCart,
  FileText,
  Users,
  Settings,
  X,
} from 'lucide-react'
import { menuUntukPengguna } from '../lib/menu'
import { useAuth } from '../hooks/useAuth'

const IKON = {
  dashboard: LayoutDashboard,
  products: Package,
  inventory: Boxes,
  goods_in: PackagePlus,
  sales: ShoppingCart,
  reports: FileText,
  users: Users,
  pengaturan: Settings,
}

function Sidebar({ terbuka, onTutup }) {
  const { profile, permissionKeys } = useAuth()
  const menu = menuUntukPengguna(profile, permissionKeys)

  return (
    <>
      {terbuka && (
        <div className="fixed inset-0 z-30 bg-black/40 lg:hidden" onClick={onTutup} aria-hidden="true" />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-navy text-white transition-transform lg:translate-x-0 ${
          terbuka ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between px-5">
          <span className="text-xl font-bold tracking-tight">Calceus</span>
          <button
            type="button"
            onClick={onTutup}
            aria-label="Tutup menu"
            className="rounded p-1 hover:bg-white/10 lg:hidden"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>
        <nav aria-label="Menu utama" className="flex-1 space-y-1 overflow-y-auto px-3 py-2">
          {menu.map((item) => {
            const Ikon = IKON[item.key ?? 'pengaturan']
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={onTutup}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    isActive ? 'bg-primary text-white' : 'text-blue-100 hover:bg-white/10'
                  }`
                }
              >
                <Ikon size={18} aria-hidden="true" />
                {item.label}
              </NavLink>
            )
          })}
        </nav>
      </aside>
    </>
  )
}

export default Sidebar