import { supabase } from './supabaseClient'
import { petakanKatalog } from './katalog'

const BUCKET_GAMBAR = 'product-images'
const UKURAN_HALAMAN = 1000
const MAKS_HALAMAN = 10
const KOLOM_PRODUK =
  'id, product_name, description, sale_price, image_url, category_name, brand_name, in_stock, created_at, featured_at'
const KOLOM_VARIAN = 'id, product_id, size, color, in_stock'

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
      supabase.from('catalog_products').select(KOLOM_PRODUK).order('product_name').order('id'),
    ),
    ambilSemuaBaris(() => supabase.from('catalog_variants').select(KOLOM_VARIAN).order('id')),
  ])
  return petakanKatalog(produk, varian, urlGambar)
}

// Detail satu produk aktif; null jika tidak ada (produk nonaktif tidak ada di view) atau id tidak valid
export async function ambilDetailProduk(id) {
  const { data: produk, error } = await supabase
    .from('catalog_products')
    .select(KOLOM_PRODUK)
    .eq('id', id)
    .maybeSingle()
  if (error) {
    if (error.code === '22P02') return null
    throw error
  }
  if (!produk) return null

  const { data: varian, error: galatVarian } = await supabase
    .from('catalog_variants')
    .select(KOLOM_VARIAN)
    .eq('product_id', id)
    .order('id')
  if (galatVarian) throw galatVarian
  return petakanKatalog([produk], varian, urlGambar)[0]
}

// Produk unggulan pilihan Owner; yang paling baru ditandai tampil pertama
export async function ambilUnggulan(batas = 4) {
  const { data, error } = await supabase
    .from('catalog_products')
    .select(KOLOM_PRODUK)
    .not('featured_at', 'is', null)
    .order('featured_at', { ascending: false })
    .limit(batas)
  if (error) throw error
  return petakanKatalog(data, [], urlGambar)
}