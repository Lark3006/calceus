import { supabase } from './supabaseClient'
import { batasWaktuWib } from './laporan'

export async function ambilRingkasan(dari, sampai) {
  const { data, error } = await supabase.rpc('sales_summary', { p_from: dari, p_to: sampai })
  if (error) throw error
  return data?.[0] ?? { total_sales: 0, transaction_count: 0, units_sold: 0 }
}

export async function ambilPenjualanHarian(dari, sampai) {
  const { data, error } = await supabase.rpc('sales_by_day', { p_from: dari, p_to: sampai })
  if (error) throw error
  return data ?? []
}

export async function ambilProdukTerlaris(dari, sampai, batas = 10) {
  const { data, error } = await supabase.rpc('top_products', {
    p_from: dari,
    p_to: sampai,
    p_limit: batas,
  })
  if (error) throw error
  return data ?? []
}

export async function ambilTransaksiPeriode(dari, sampai) {
  const { awal, akhir } = batasWaktuWib(dari, sampai)
  const { data, error } = await supabase
    .from('sales_transactions')
    .select('id, transaction_number, transaction_date, payment_method, total_amount')
    .eq('status', 'completed')
    .gte('transaction_date', awal)
    .lte('transaction_date', akhir)
    .order('transaction_date', { ascending: false })
    .limit(200)
  if (error) throw error
  return data
}