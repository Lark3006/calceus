const POLA_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function validasiFormLogin({ email, password }) {
  const galat = {}
  const emailBersih = (email ?? '').trim()

  if (!emailBersih) galat.email = 'Email wajib diisi.'
  else if (!POLA_EMAIL.test(emailBersih)) galat.email = 'Format email tidak valid.'

  if (!password) galat.password = 'Password wajib diisi.'
  return galat
}

// Pesan sengaja umum agar tidak membocorkan apakah sebuah email terdaftar
export function pesanErrorLogin(error) {
  if (!error) return null

  if (error.code === 'email_not_confirmed') {
    return 'Akun belum dikonfirmasi. Hubungi Owner.'
  }
  if (
    error.code === 'invalid_credentials' ||
    (error.status === 400 && /invalid login credentials/i.test(error.message ?? ''))
  ) {
    return 'Email atau password salah.'
  }
  if (error.status === 429 || error.code === 'over_request_rate_limit') {
    return 'Terlalu banyak percobaan. Tunggu sebentar lalu coba lagi.'
  }
  if (
    error.name === 'AuthRetryableFetchError' ||
    error.status === 0 ||
    error.status === undefined
  ) {
    return 'Tidak dapat terhubung ke server. Periksa koneksi internet lalu coba lagi.'
  }
  return 'Gagal masuk. Coba lagi beberapa saat.'
}