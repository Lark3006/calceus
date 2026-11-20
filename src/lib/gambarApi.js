import { supabase } from './supabaseClient'
import { kecilkanGambar } from './gambarKanvas'
import { namaBerkasUnik, pathDariUrl } from './gambarProduk'

const BUCKET = 'product-images'

function dasarUrlPublik() {
  return `${import.meta.env.VITE_SUPABASE_URL}/storage/v1/object/public/${BUCKET}/`
}

// Mengecilkan lalu mengunggah; mengembalikan alamat publik yang disimpan di image_url
export async function unggahFotoProduk(berkas) {
  const { blob, tipe } = await kecilkanGambar(berkas)
  const nama = namaBerkasUnik(tipe)
  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(nama, blob, { contentType: tipe, cacheControl: '31536000', upsert: false })
  if (error) throw error
  return supabase.storage.from(BUCKET).getPublicUrl(nama).data.publicUrl
}

// Menghapus berkas berdasarkan alamat publiknya; alamat dari luar bucket diabaikan
export async function hapusFotoProduk(url) {
  const path = pathDariUrl(url, dasarUrlPublik())
  if (!path) return
  const { error } = await supabase.storage.from(BUCKET).remove([path])
  if (error) throw error
}