import { useState } from 'react'
import { Navigate } from 'react-router-dom'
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
    <div className="flex min-h-screen items-center justify-center bg-surface p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-lg">
        <h1 className="text-2xl font-bold text-navy">Masuk ke Calceus</h1>
        <p className="mt-1 text-sm text-muted">Sistem manajemen toko sepatu.</p>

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
            className="w-full rounded-lg bg-primary px-4 py-2 font-medium text-white hover:bg-navy disabled:opacity-60"
          >
            {mengirim ? 'Memproses...' : 'Masuk'}
          </button>
        </form>
      </div>
    </div>
  )
}

export default LoginPage