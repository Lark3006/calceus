import { supabase } from './supabaseClient'

export async function ambilPenerimaan() {
  const { data, error } = await supabase
    .from('goods_receipts')
    .select(
      'id, receipt_number, receipt_date, notes, suppliers ( supplier_name ), goods_receipt_items ( quantity )',
    )
    .order('receipt_date', { ascending: false })
    .limit(50)
  if (error) throw error
  return data
}

export async function ambilPemasok() {
  const { data, error } = await supabase
    .from('suppliers')
    .select('id, supplier_name')
    .order('supplier_name')
  if (error) throw error
  return data
}

export async function buatPemasok(nama) {
  const { data, error } = await supabase
    .from('suppliers')
    .insert({ supplier_name: nama })
    .select('id, supplier_name')
    .single()
  if (error) throw error
  return data
}

// Hanya varian milik produk aktif
export async function ambilVarianUntukPenerimaan() {
  const { data, error } = await supabase
    .from('product_variants')
    .select('id, size, color, products!inner ( product_name, is_active )')
    .eq('products.is_active', true)
  if (error) throw error
  return data
}

export async function catatBarangMasuk({ supplierId, tanggalIso, catatan, items }) {
  const { data, error } = await supabase.rpc('create_goods_receipt', {
    p_supplier_id: supplierId,
    p_receipt_date: tanggalIso,
    p_notes: catatan,
    p_items: items,
  })
  if (error) throw error
  return data
}