import { supabase } from './supabaseClient'

const KOLOM_DAFTAR =
  'id, product_name, description, sale_price, image_url, is_active, category_id, brand_id, categories ( category_name ), brands ( brand_name ), product_variants ( id, stock_quantity, minimum_stock ), featured_at'

function pastikanTerubah(data) {
  if (!data || data.length === 0) {
    throw new Error('Perubahan ditolak atau data tidak ditemukan.')
  }
}

export async function ambilDaftarProduk() {
  const { data, error } = await supabase
    .from('products')
    .select(KOLOM_DAFTAR)
    .order('created_at', { ascending: false })
  if (error) throw error
  return data
}

export async function ambilKategori() {
  const { data, error } = await supabase
    .from('categories')
    .select('id, category_name')
    .order('category_name')
  if (error) throw error
  return data
}

export async function ambilMerek() {
  const { data, error } = await supabase
    .from('brands')
    .select('id, brand_name')
    .order('brand_name')
  if (error) throw error
  return data
}

export async function buatKategori(nama) {
  const { data, error } = await supabase
    .from('categories')
    .insert({ category_name: nama })
    .select('id, category_name')
    .single()
  if (error) throw error
  return data
}

export async function buatMerek(nama) {
  const { data, error } = await supabase
    .from('brands')
    .insert({ brand_name: nama })
    .select('id, brand_name')
    .single()
  if (error) throw error
  return data
}

export async function buatProduk(payload) {
  const { data, error } = await supabase.from('products').insert(payload).select('id').single()
  if (error) throw error
  return data
}

export async function ubahProduk(id, payload) {
  const { data, error } = await supabase.from('products').update(payload).eq('id', id).select('id')
  if (error) throw error
  pastikanTerubah(data)
  return data[0]
}

export async function ubahStatusProduk(id, aktif) {
  const { data, error } = await supabase
    .from('products')
    .update({ is_active: aktif })
    .eq('id', id)
    .select('id')
  if (error) throw error
  pastikanTerubah(data)
  return data[0]
}

export async function ambilVarian(idProduk) {
  const { data, error } = await supabase
    .from('product_variants')
    .select('id, size, color, stock_quantity, minimum_stock')
    .eq('product_id', idProduk)
  if (error) throw error
  return data
}

export async function buatVarian(idProduk, payload) {
  const { data, error } = await supabase
    .from('product_variants')
    .insert({ product_id: idProduk, ...payload })
    .select('id')
    .single()
  if (error) throw error
  return data
}

export async function ubahVarian(id, payload) {
  const { data, error } = await supabase
    .from('product_variants')
    .update(payload)
    .eq('id', id)
    .select('id')
  if (error) throw error
  pastikanTerubah(data)
  return data[0]
}

export async function hapusVarian(id) {
  const { data, error } = await supabase
    .from('product_variants')
    .delete()
    .eq('id', id)
    .select('id')
  if (error) throw error
  pastikanTerubah(data)
  return data[0]
}