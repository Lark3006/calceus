import { supabase } from './supabaseClient'

const KOLOM = 'address, phone, email, opening_hours, social_links, updated_at'

// Info toko (satu baris). null jika tabel belum ada atau baris kosong.
export async function ambilInfoToko() {
  const { data, error } = await supabase.from('store_settings').select(KOLOM).eq('id', 1).maybeSingle()
  if (error) throw error
  return data
}

// Hanya Owner yang lolos RLS; selain itu tidak ada baris yang berubah
export async function simpanInfoToko(info) {
  const { data, error } = await supabase
    .from('store_settings')
    .update({
      address: info.alamat.trim(),
      phone: info.telepon.trim(),
      email: info.email.trim(),
      opening_hours: info.jamBuka.trim(),
      social_links: info.mediaSosial.map((s) => ({ nama: s.nama.trim(), url: s.url.trim() })),
    })
    .eq('id', 1)
    .select(KOLOM)
  if (error) throw error
  if (!data || data.length === 0) {
    throw Object.assign(new Error('Perubahan ditolak'), { code: '42501' })
  }
  return data[0]
}