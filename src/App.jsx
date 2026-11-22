import { lazy, Suspense } from 'react'
import { Routes, Route } from 'react-router-dom'
import ProtectedRoute from './components/ProtectedRoute'
import AppShell from './components/AppShell'
import { DAFTAR_MENU } from './lib/menu'
import LayoutPublik from './components/LayoutPublik'

const LoginPage = lazy(() => import('./pages/LoginPage'))
const KatalogPage = lazy(() => import('./pages/KatalogPage'))
const HalamanSementara = lazy(() => import('./pages/HalamanSementara'))
const ProdukPage = lazy(() => import('./pages/ProdukPage'))
const BarangMasukPage = lazy(() => import('./pages/BarangMasukPage'))
const StokPage = lazy(() => import('./pages/StokPage'))
const PenjualanPage = lazy(() => import('./pages/PenjualanPage'))
const LaporanPage = lazy(() => import('./pages/LaporanPage'))
const DashboardPage = lazy(() => import('./pages/DashboardPage'))
const PenggunaPage = lazy(() => import('./pages/PenggunaPage'))
const DetailProdukPage = lazy(() => import('./pages/DetailProdukPage'))
const BerandaPage = lazy(() => import('./pages/BerandaPage'))
const TentangKamiPage = lazy(() => import('./pages/TentangKamiPage'))
const KontakPage = lazy(() => import('./pages/KontakPage'))
const PengaturanPage = lazy(() => import('./pages/PengaturanPage'))

// Halaman yang sudah dibangun; menu lain masih memakai halaman sementara
const HALAMAN_ASLI = {
  '/produk': ProdukPage,
  '/barang-masuk': BarangMasukPage,
  '/stok': StokPage,
  '/penjualan': PenjualanPage,
  '/laporan': LaporanPage,
  '/dashboard': DashboardPage,
  '/pengguna': PenggunaPage,
  '/pengaturan': PengaturanPage,
}

function App() {
  return (
    <Routes>
      <Route
        path="/login"
        element={
          <Suspense fallback={null}>
            <LoginPage />
          </Suspense>
        }
      />
      {/* Semua halaman pengunjung memakai navbar dan footer yang sama */}
      <Route element={<LayoutPublik />}>
        <Route
          index
          element={
            <Suspense fallback={null}>
              <BerandaPage />
            </Suspense>
          }
        />
        <Route
          path="/katalog"
          element={
            <Suspense fallback={null}>
              <KatalogPage />
            </Suspense>
          }
        />
        <Route
          path="/katalog/:id"
          element={
            <Suspense fallback={null}>
              <DetailProdukPage />
            </Suspense>
          }
        />
        <Route
          path="/tentang-kami"
          element={
            <Suspense fallback={null}>
              <TentangKamiPage />
            </Suspense>
          }
        />
        <Route
          path="/kontak"
          element={
            <Suspense fallback={null}>
              <KontakPage />
            </Suspense>
          }
        />
      </Route>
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
        </Route>
      </Route>
    </Routes>
  )
}

export default App