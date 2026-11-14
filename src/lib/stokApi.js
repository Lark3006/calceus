import { supabase } from './supabaseClient'

export async function ambilStokVarian() {
  const { data, error } = await supabase
    .from('product_variants')
    .select('id, size, color, stock_quantity, minimum_stock, products ( product_name, is_active )')
  if (error) throw error
  return data
}

// Stok hanya berubah lewat fungsi database adjust_stock (izin inventory)
export async function sesuaikanStok({ variantId, stokBaru, alasan }) {
  const { data, error } = await supabase.rpc('adjust_stock', {
    p_variant_id: variantId,
    p_new_quantity: stokBaru,
    p_reason: alasan,
  })
  if (error) throw error
  return data
}