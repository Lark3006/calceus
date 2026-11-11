import { Routes, Route } from 'react-router-dom'
import ProtectedRoute from './components/ProtectedRoute'
import AppShell from './components/AppShell'
import LoginPage from './pages/LoginPage'
import HalamanSementara from './pages/HalamanSementara'
import ProdukPage from './pages/ProdukPage'
import { DAFTAR_MENU } from './lib/menu'

// Halaman yang sudah dibangun; menu lain masih memakai halaman sementara
const HALAMAN_ASLI = { '/produk': ProdukPage }

function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<AppShell />}>
          {DAFTAR_MENU.filter((menu) => menu.key !== null).map((menu) => {
            const Halaman = HALAMAN_ASLI[menu.to]
            return (
              <Route key={menu.to} element={<ProtectedRoute menuKey={menu.key} />}>
                <Route
                  path={menu.to}
                  element={Halaman ? <Halaman /> : <HalamanSementara judul={menu.label} />}
                />
              </Route>
            )
          })}
          <Route path="/pengaturan" element={<HalamanSementara judul="Pengaturan" />} />
        </Route>
      </Route>
    </Routes>
  )
}

export default App