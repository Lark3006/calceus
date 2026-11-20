import { BATAS_UNGGAH, buatGalatFoto, hitungUkuranBaru } from './gambarProduk'

const MAKS_SISI = 1600
const KUALITAS = [0.85, 0.7, 0.55]

function keBlob(kanvas, tipe, kualitas) {
  return new Promise((resolve) => kanvas.toBlob(resolve, tipe, kualitas))
}

// Mengecilkan foto di browser agar muat batas 2 MB. Hasilnya WebP, cadangannya JPEG.
export async function kecilkanGambar(berkas) {
  let bitmap
  try {
    bitmap = await createImageBitmap(berkas)
  } catch {
    throw buatGalatFoto('Foto tidak dapat dibaca. Coba berkas lain.')
  }

  const { lebar, tinggi } = hitungUkuranBaru(bitmap.width, bitmap.height, MAKS_SISI)
  const kanvas = document.createElement('canvas')
  kanvas.width = lebar
  kanvas.height = tinggi
  const konteks = kanvas.getContext('2d')
  konteks.fillStyle = '#ffffff'
  konteks.fillRect(0, 0, lebar, tinggi)
  konteks.drawImage(bitmap, 0, 0, lebar, tinggi)
  bitmap.close?.()

  for (const tipe of ['image/webp', 'image/jpeg']) {
    for (const kualitas of KUALITAS) {
      const blob = await keBlob(kanvas, tipe, kualitas)
      if (blob && blob.type === tipe && blob.size <= BATAS_UNGGAH) return { blob, tipe }
    }
  }
  throw buatGalatFoto('Foto terlalu besar. Pilih foto lain atau perkecil dulu.')
}