import { useAuth } from '../hooks/useAuth'

function BerandaSementara() {
  const { profile, keluar } = useAuth()

  return (
    <div className="min-h-screen bg-surface p-8">
      <h1 className="text-3xl font-bold text-navy">Calceus</h1>
      <p className="mt-2 text-muted">
        Masuk sebagai {profile?.full_name} ({profile?.role}).
      </p>
      <button
        type="button"
        onClick={keluar}
        className="mt-4 rounded-lg bg-primary px-4 py-2 text-white hover:bg-navy"
      >
        Keluar
      </button>
    </div>
  )
}

export default BerandaSementara