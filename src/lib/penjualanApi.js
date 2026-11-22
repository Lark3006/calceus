import { supabase } from './supabaseClient'

// Hanya varian berstok milik produk aktif
export async function ambilVarianDijual() {
  const { data, error } = await supabase
    .from('product_variants')
    .select(
      'id, size, color, stock_quantity, products!inner ( id, product_name, sale_price, is_active, brands ( brand_name ) )',
    )
    .eq('products.is_active', true)
    .gt('stock_quantity', 0)
  if (error) throw error
  return data
}

export async function simpanPenjualan({ metode, catatan, items }) {
  const { data: id, error } = await supabase.rpc('create_sale', {
    p_payment_method: metode,
    p_notes: catatan,
    p_items: items,
  })
  if (error) throw error

  // Nomor dan total dibaca dari database; jika gagal dibaca, penjualan tetap sudah tersimpan
  const { data: ringkas } = await supabase
    .from('sales_transactions')
    .select('transaction_number, total_amount')
    .eq('id', id)
    .maybeSingle()
  return { id, nomor: ringkas?.transaction_number ?? null, total: ringkas?.total_amount ?? null }
}

export async function ambilTransaksi() {
  const { data, error } = await supabase
    .from('sales_transactions')
    .select('id, transaction_number, transaction_date, payment_method, total_amount, status, notes, created_by')
    .order('transaction_date', { ascending: false })
    .limit(50)
  if (error) throw error
  return data
}

export async function ambilItemTransaksi(idTransaksi) {
  const { data, error } = await supabase
    .from('transaction_items')
    .select(
      'id, variant_id, quantity, unit_price, subtotal, product_variants ( size, color, stock_quantity, products ( product_name ) )',
    )
    .eq('transaction_id', idTransaksi)
  if (error) throw error
  return data
}

// Edit isi keranjang lewat fungsi database edit_sale (izin sales)
export async function editPenjualan({ idTransaksi, catatan, items }) {
  const { data, error } = await supabase.rpc('edit_sale', {
    p_transaction_id: idTransaksi,
    p_notes: catatan,
    p_items: items,
  })
  if (error) throw error
  return data
}

// Pembatalan lewat fungsi database cancel_sale (hanya Owner)
export async function batalkanPenjualan({ idTransaksi, alasan }) {
  const { error } = await supabase.rpc('cancel_sale', {
    p_transaction_id: idTransaksi,
    p_reason: alasan,
  })
  if (error) throw error
}