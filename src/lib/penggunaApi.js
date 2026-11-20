import { supabase } from './supabaseClient'

// Galat dari Edge Function: pesan Indonesia ada di isi respons (field error)
async function ubahGalatFungsi(error) {
  let pesan
  try {
    const isi = await error.context.json()
    pesan = isi?.error
  } catch {
    // Biarkan pesan undefined jika isi respons tidak bisa dibaca
  }
  const galat = new Error(pesan ?? error.message ?? 'Gagal membuat akun.')
  galat.status = error.context?.status
  return galat
}

export async function ambilPegawai() {
  const { data, error } = await supabase.rpc('list_employees')
  if (error) throw error
  return data ?? []
}

// Akun dibuat oleh Edge Function (secret key hanya di server); peran selalu employee
export async function buatPegawai({ email, password, fullName }) {
  const { data, error } = await supabase.functions.invoke('create-employee', {
    body: { email, password, full_name: fullName },
  })
  if (error) throw await ubahGalatFungsi(error)
  return data
}

export async function aturIzinPegawai(idPegawai, kunciIzin) {
  const { error } = await supabase.rpc('set_employee_permissions', {
    p_employee_id: idPegawai,
    p_permission_keys: kunciIzin,
  })
  if (error) throw error
}

export async function aturStatusPegawai(idPegawai, aktif) {
  const { error } = await supabase.rpc('set_employee_active', {
    p_employee_id: idPegawai,
    p_active: aktif,
  })
  if (error) throw error
}