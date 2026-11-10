export type HasilValidasi =
  | { ok: true; data: { email: string; password: string; fullName: string } }
  | { ok: false; error: string }

const POLA_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function validasiInputPegawai(body: unknown): HasilValidasi {
  if (typeof body !== 'object' || body === null) {
    return { ok: false, error: 'Data tidak valid.' }
  }

  const mentah = body as Record<string, unknown>
  const email = typeof mentah.email === 'string' ? mentah.email.trim().toLowerCase() : ''
  const password = typeof mentah.password === 'string' ? mentah.password : ''
  const fullName = typeof mentah.full_name === 'string' ? mentah.full_name.trim() : ''

  if (!POLA_EMAIL.test(email)) return { ok: false, error: 'Format email tidak valid.' }
  if (password.length < 8) return { ok: false, error: 'Password minimal 8 karakter.' }
  if (password.length > 72) return { ok: false, error: 'Password maksimal 72 karakter.' }
  if (!fullName) return { ok: false, error: 'Nama lengkap wajib diisi.' }
  if (fullName.length > 100) return { ok: false, error: 'Nama lengkap maksimal 100 karakter.' }

  return { ok: true, data: { email, password, fullName } }
}