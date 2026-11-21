// Pesan umum untuk kegagalan menyimpan data
export function pesanGalatSimpan(error, objek = 'data') {
  if (!error) return null
  const Objek = objek.charAt(0).toUpperCase() + objek.slice(1)

  if (error.code === '23505') return `${Objek} dengan nama itu sudah ada.`
    // Pesan dari fungsi database (misalnya batas produk unggulan) sudah berbahasa Indonesia
  if (error.code === '22023' && error.message) return error.message
  if (error.code === '42501') return 'Anda tidak memiliki izin untuk tindakan ini.'
  if (error.message?.startsWith('Perubahan ditolak')) {
    return 'Perubahan ditolak. Anda mungkin tidak memiliki izin.'
  }
  if (error.name === 'TypeError' || error.message === 'Failed to fetch') {
    return 'Tidak dapat terhubung ke server. Periksa koneksi internet lalu coba lagi.'
  }
  return `Gagal menyimpan ${objek}. Coba lagi beberapa saat.`
}

export function pesanGalatVarian(error) {
  if (!error) return null
  if (error.code === '23505') return 'Varian dengan ukuran dan warna itu sudah ada.'
  if (error.code === '23503') {
    return 'Varian ini sudah punya riwayat stok atau transaksi sehingga tidak dapat dihapus.'
  }
  return pesanGalatSimpan(error, 'varian')
}

// Pesan dari fungsi database (kode 22023) sudah berbahasa Indonesia dan aman ditampilkan
export function pesanGalatBarangMasuk(error) {
  if (!error) return null
  if (error.code === '22023' && error.message) return error.message
  if (error.code === '42501') return 'Anda tidak memiliki izin mencatat barang masuk.'
  if (error.code === '23503') return 'Varian atau pemasok tidak ditemukan. Muat ulang halaman lalu coba lagi.'
  if (error.name === 'TypeError' || error.message === 'Failed to fetch') {
    return 'Tidak dapat terhubung ke server. Periksa koneksi internet lalu coba lagi.'
  }
  return 'Gagal mencatat barang masuk. Coba lagi beberapa saat.'
}

export function pesanGalatPenyesuaian(error) {
  if (!error) return null
  if (error.code === '22023' && error.message) return error.message
  if (error.code === '42501') return 'Anda tidak memiliki izin menyesuaikan stok.'
  if (error.code === 'P0002') return 'Varian tidak ditemukan. Muat ulang halaman lalu coba lagi.'
  if (error.name === 'TypeError' || error.message === 'Failed to fetch') {
    return 'Tidak dapat terhubung ke server. Periksa koneksi internet lalu coba lagi.'
  }
  return 'Gagal menyesuaikan stok. Coba lagi beberapa saat.'
}

export function pesanGalatPenjualan(error) {
  if (!error) return null
  if (error.code === '22023' && error.message) return error.message
  if (error.code === '42501') return 'Anda tidak memiliki izin membuat transaksi.'
  if (error.code === 'P0002') return 'Varian tidak ditemukan. Muat ulang halaman lalu coba lagi.'
  if (error.name === 'TypeError' || error.message === 'Failed to fetch') {
    return 'Tidak dapat terhubung ke server. Periksa koneksi internet lalu coba lagi.'
  }
  return 'Gagal menyimpan transaksi. Coba lagi beberapa saat.'
}

export function pesanGalatEdit(error) {
  if (!error) return null
  if (error.code === '22023' && error.message) return error.message
    if (error.code === '42501') {
    return error.message?.startsWith('Pegawai hanya')
      ? error.message
      : 'Anda tidak memiliki izin mengedit transaksi.'
  }
  if (error.code === 'P0002') return 'Transaksi atau varian tidak ditemukan. Muat ulang halaman lalu coba lagi.'
  if (error.name === 'TypeError' || error.message === 'Failed to fetch') {
    return 'Tidak dapat terhubung ke server. Periksa koneksi internet lalu coba lagi.'
  }
  return 'Gagal menyimpan perubahan. Coba lagi beberapa saat.'
}

export function pesanGalatPembatalan(error) {
  if (!error) return null
  if (error.code === '22023' && error.message) return error.message
  if (error.code === '42501') return 'Hanya Owner yang boleh membatalkan transaksi.'
  if (error.code === 'P0002') return 'Transaksi tidak ditemukan. Muat ulang halaman lalu coba lagi.'
  if (error.name === 'TypeError' || error.message === 'Failed to fetch') {
    return 'Tidak dapat terhubung ke server. Periksa koneksi internet lalu coba lagi.'
  }
  return 'Gagal membatalkan transaksi. Coba lagi beberapa saat.'
}

export function pesanGalatLaporan(error) {
  if (!error) return null
  if (error.code === '22023' && error.message) return error.message
  if (error.code === '42501') return 'Anda tidak memiliki izin melihat laporan.'
  if (error.name === 'TypeError' || error.message === 'Failed to fetch') {
    return 'Tidak dapat terhubung ke server. Periksa koneksi internet lalu coba lagi.'
  }
  return 'Gagal memuat laporan. Coba lagi beberapa saat.'
}

export function pesanGalatDashboard(error) {
  if (!error) return null
  if (error.code === '22023' && error.message) return error.message
  if (error.code === '42501') return 'Anda tidak memiliki izin melihat dashboard.'
  if (error.name === 'TypeError' || error.message === 'Failed to fetch') {
    return 'Tidak dapat terhubung ke server. Periksa koneksi internet lalu coba lagi.'
  }
  return 'Gagal memuat dashboard. Coba lagi beberapa saat.'
}

export function pesanGalatKatalog(error) {
  if (!error) return null
  if (error.name === 'TypeError' || error.message === 'Failed to fetch') {
    return 'Tidak dapat terhubung ke server. Periksa koneksi internet lalu coba lagi.'
  }
  return 'Gagal memuat katalog. Coba lagi beberapa saat.'
}

export function pesanGalatPengguna(error) {
  if (!error) return null
  if ((error.code === '22023' || error.status === 400 || error.status === 409) && error.message) {
    return error.message
  }
  if (error.code === '42501' || error.status === 401 || error.status === 403) {
    return 'Hanya Owner yang boleh mengelola pegawai.'
  }
  if (error.code === 'P0002') return 'Pegawai tidak ditemukan. Muat ulang halaman lalu coba lagi.'
  if (error.name === 'TypeError' || error.message === 'Failed to fetch') {
    return 'Tidak dapat terhubung ke server. Periksa koneksi internet lalu coba lagi.'
  }
  return 'Gagal memproses permintaan. Coba lagi beberapa saat.'
}

export function pesanGalatFoto(error) {
  if (!error) return null
  if (error.name === 'GalatFoto' && error.message) return error.message
  const status = Number(error.statusCode ?? error.status)
  if (status === 413) return 'Ukuran foto melebihi batas 2 MB.'
  if (status === 415) return 'Format foto harus JPEG, PNG, atau WebP.'
  if (status === 401 || status === 403) return 'Anda tidak memiliki izin mengunggah foto produk.'
  if (error.name === 'TypeError' || error.message === 'Failed to fetch') {
    return 'Tidak dapat terhubung ke server. Periksa koneksi internet lalu coba lagi.'
  }
  return 'Gagal mengunggah foto. Coba lagi beberapa saat.'
}