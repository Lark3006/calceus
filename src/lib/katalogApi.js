import { supabase } from './supabaseClient'
import { petakanKatalog } from './katalog'

const BUCKET_GAMBAR = 'product-images'
const UKURAN_HALAMAN = 1000
const MAKS_HALAMAN = 10

// Alamat penuh dipakai apa adanya; selain itu dianggap path di bucket gambar yang publik
function urlGambar(nilai) {
  if (/^https?:\/\//i.test(nilai)) return nilai
  return supabase.storage.from(BUCKET_GAMBAR).getPublicUrl(nilai).data.publicUrl
}

// Mengambil seluruh baris per halaman agar tidak terpotong batas baris per permintaan
async function ambilSemuaBaris(buatKueri) {
  const semua = []
  for (let halaman = 0; halaman < MAKS_HALAMAN; halaman += 1) {
    const dari = halaman * UKURAN_HALAMAN
    const { data, error } = await buatKueri().range(dari, dari + UKURAN_HALAMAN - 1)
    if (error) throw error
    semua.push(...data)
    if (data.length < UKURAN_HALAMAN) break
  }
  return semua
}

export async function ambilKatalog() {
  const [produk, varian] = await Promise.all([
    ambilSemuaBaris(() =>
      supabase
        .from('catalog_products')
        .select('id, product_name, description, sale_price, image_url, category_name, brand_name, in_stock')
        .order('product_name')
        .order('id'),
    ),
    ambilSemuaBaris(() =>
      supabase.from('catalog_variants').select('id, product_id, size, color, in_stock').order('id'),
    ),
  ])
  return petakanKatalog(produk, varian, urlGambar)
}