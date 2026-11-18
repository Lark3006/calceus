import { supabase } from './supabaseClient'

// Varian yang stoknya menipis (fungsi database hanya-baca)
export async function ambilStokMenipis(batas = 10) {
  const { data, error } = await supabase.rpc('low_stock_variants', { p_limit: batas })
  if (error) throw error
  return data ?? []
}

export async function ambilTransaksiTerbaru(batas = 5) {
  const { data, error } = await supabase
    .from('sales_transactions')
    .select('id, transaction_number, transaction_date, payment_method, total_amount, status')
    .order('transaction_date', { ascending: false })
    .limit(batas)
  if (error) throw error
  return data ?? []
}