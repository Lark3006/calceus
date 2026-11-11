// Pesan umum untuk kegagalan menyimpan data
export function pesanGalatSimpan(error, objek = 'data') {
  if (!error) return null
  const Objek = objek.charAt(0).toUpperCase() + objek.slice(1)

  if (error.code === '23505') return `${Objek} dengan nama itu sudah ada.`
  if (error.code === '42501') return 'Anda tidak memiliki izin untuk tindakan ini.'
  if (error.message?.startsWith('Perubahan ditolak')) {
    return 'Perubahan ditolak. Anda mungkin tidak memiliki izin.'
  }
  if (error.name === 'TypeError' || error.message === 'Failed to fetch') {
    return 'Tidak dapat terhubung ke server. Periksa koneksi internet lalu coba lagi.'
  }
  return `Gagal menyimpan ${objek}. Coba lagi beberapa saat.`
}