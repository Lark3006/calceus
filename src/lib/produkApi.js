import { supabase } from './supabaseClient'

export async function ambilDaftarProduk() {
  const { data, error } = await supabase
    .from('products')
    .select(
      'id, product_name, sale_price, image_url, is_active, categories ( category_name ), brands ( brand_name ), product_variants ( id, stock_quantity, minimum_stock )',
    )
    .order('created_at', { ascending: false })

  if (error) throw error
  return data
}