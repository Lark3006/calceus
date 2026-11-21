import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { validasiFormLogin, pesanErrorLogin } from '../lib/validasiLogin'

const KELAS_INPUT =
  'mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-ink focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30'

function LoginPage() {
  const { session, profile, sedangMemuat, masuk, keluar } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [tampilPassword, setTampilPassword] = useState(false)
  const [galat, setGalat] = useState({})
  const [pesan, setPesan] = useState(null)
  const [mengirim, setMengirim] = useState(false)

  if (!sedangMemuat && session && profile?.is_active) {
    return <Navigate to="/dashboard" replace />
  }

  const akunBermasalah = !sedangMemuat && session && !profile?.is_active

  async function handleSubmit(event) {
    event.preventDefault()
    setPesan(null)

    const hasilValidasi = validasiFormLogin({ email, password })
    setGalat(hasilValidasi)
    if (Object.keys(hasilValidasi).length > 0) return

    setMengirim(true)
    const { error } = await masuk(email.trim(), password)
    setMengirim(false)
    if (error) setPesan(pesanErrorLogin(error))
  }

  return (
    <div className="grid min-h-screen bg-white lg:grid-cols-[1.1fr_1fr]">
      {/* Panel brand: hanya di layar lebar */}
      <div className="relative hidden overflow-hidden bg-navy lg:block">
        <img
          src="/media/brand-story-foto.jpg"
          alt=""
          className="absolute inset-0 h-full w-full object-cover opacity-60"
        />
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-navy via-navy/40 to-navy/10" />
        <div className="relative flex h-full flex-col justify-between p-10 text-white">
          <p className="text-xl font-bold tracking-[0.18em]">CALCEUS</p>
          <div>
            <p className="text-4xl font-extrabold uppercase leading-tight">
              Kelola toko,
              <span className="block italic text-primary-soft">langkah demi langkah.</span>
            </p>
            <p className="mt-3 max-w-sm text-primary-soft/80">
              Produk, stok, kasir, dan laporan penjualan Calceus dalam satu tempat.
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-col p-6 sm:p-10">
        <Link to="/" className="flex w-fit items-center gap-2 text-sm font-medium text-muted hover:text-navy">
          <ArrowLeft size={16} aria-hidden="true" />
          Kembali ke website
        </Link>

        <div className="m-auto w-full max-w-sm py-10">
          <p className="text-lg font-bold tracking-[0.18em] text-navy lg:hidden">CALCEUS</p>
          <h1 className="mt-6 text-2xl font-bold text-navy lg:mt-0">Masuk ke Dashboard</h1>
          <p className="mt-1 text-sm text-muted">Khusus Owner dan pegawai Calceus.</p>

          {akunBermasalah && (
            <div role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-danger">
              <p>Akun tidak aktif atau belum terdaftar di sistem.</p>
              <button type="button" onClick={keluar} className="mt-2 font-medium underline">
                Keluar
              </button>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-ink">
                Email
              </label>
              <input
                id="email"
                type="email"
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                aria-invalid={Boolean(galat.email)}
                aria-describedby={galat.email ? 'email-galat' : undefined}
                className={KELAS_INPUT}
              />
              {galat.email && (
                <p id="email-galat" className="mt-1 text-sm text-danger">
                  {galat.email}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-ink">
                Password
              </label>
              <div className="flex gap-2">
                <input
                  id="password"
                  type={tampilPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  aria-invalid={Boolean(galat.password)}
                  aria-describedby={galat.password ? 'password-galat' : undefined}
                  className={KELAS_INPUT}
                />
                <button
                  type="button"
                  onClick={() => setTampilPassword((nilai) => !nilai)}
                  aria-pressed={tampilPassword}
                  className="mt-1 shrink-0 rounded-lg border border-slate-300 px-3 text-sm text-muted hover:bg-slate-50"
                >
                  {tampilPassword ? 'Sembunyikan' : 'Tampilkan'}
                </button>
              </div>
              {galat.password && (
                <p id="password-galat" className="mt-1 text-sm text-danger">
                  {galat.password}
                </p>
              )}
            </div>

            {pesan && (
              <p role="alert" className="text-sm text-danger">
                {pesan}
              </p>
            )}

            <button
              type="submit"
              disabled={mengirim}
              className="w-full rounded-lg bg-primary px-4 py-2.5 font-medium text-white hover:bg-navy disabled:opacity-60"
            >
              {mengirim ? 'Memproses...' : 'Masuk'}
            </button>
          </form>
          <p className="mt-6 text-xs text-muted">Lupa password? Hubungi Owner toko untuk mengatur ulang akun.</p>
        </div>
      </div>
    </div>
  )
}

export default LoginPage
