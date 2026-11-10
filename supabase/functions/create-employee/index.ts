import { createClient } from 'npm:@supabase/supabase-js@2.118.0'
import { validasiInputPegawai } from './validasi.ts'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

function json(isi: unknown, status = 200) {
  return new Response(JSON.stringify(isi), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })
}

// Kunci rahasia hanya dibaca di sisi server. Prioritas: kunci baru, lalu kunci lama sebagai cadangan.
const supabaseUrl = Deno.env.get('SUPABASE_URL')!
const kunciRahasia =
  JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') ?? '{}')['default'] ??
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!

const admin = createClient(supabaseUrl, kunciRahasia, {
  auth: { autoRefreshToken: false, persistSession: false },
})

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  if (req.method !== 'POST') return json({ error: 'Metode tidak diizinkan.' }, 405)

  try {
    // 1. Siapa pemanggilnya? Token diperiksa oleh server Auth.
    const token = (req.headers.get('Authorization') ?? '').replace(/^Bearer\s+/i, '')
    if (!token) return json({ error: 'Tidak terautentikasi.' }, 401)

    const { data: dataPengguna, error: errorPengguna } = await admin.auth.getUser(token)
    if (errorPengguna || !dataPengguna.user) {
      return json({ error: 'Tidak terautentikasi.' }, 401)
    }

    // 2. Hanya Owner aktif yang boleh membuat akun pegawai.
    const { data: pemanggil, error: errorPemanggil } = await admin
      .from('profiles')
      .select('role, is_active')
      .eq('id', dataPengguna.user.id)
      .maybeSingle()

    if (errorPemanggil || !pemanggil || pemanggil.role !== 'owner' || !pemanggil.is_active) {
      return json({ error: 'Hanya Owner aktif yang boleh membuat akun pegawai.' }, 403)
    }

    // 3. Validasi input. Peran selalu 'employee', tidak pernah dari klien.
    let body: unknown
    try {
      body = await req.json()
    } catch {
      return json({ error: 'Data tidak valid.' }, 400)
    }
    const hasil = validasiInputPegawai(body)
    if (!hasil.ok) return json({ error: hasil.error }, 400)
    const { email, password, fullName } = hasil.data

    // 4. Buat akun login (email langsung terkonfirmasi, tanpa kirim email).
    const { data: dibuat, error: errorBuat } = await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
    })
    if (errorBuat || !dibuat.user) {
      console.error('create-employee: gagal membuat akun:', errorBuat?.message)
      if (/already|registered|exists/i.test(errorBuat?.message ?? '')) {
        return json({ error: 'Email sudah terdaftar.' }, 409)
      }
      return json({ error: 'Gagal membuat akun.' }, 500)
    }

    // 5. Buat profil. Jika gagal, akun yang baru dibuat dihapus agar tidak yatim.
    const { error: errorProfil } = await admin
      .from('profiles')
      .insert({ id: dibuat.user.id, full_name: fullName, role: 'employee' })

    if (errorProfil) {
      console.error('create-employee: gagal menyimpan profil:', errorProfil.message)
      await admin.auth.admin.deleteUser(dibuat.user.id)
      return json({ error: 'Gagal menyimpan profil pegawai.' }, 500)
    }

    return json({ id: dibuat.user.id, email, full_name: fullName, role: 'employee' }, 201)
  } catch (error) {
    console.error('create-employee: kesalahan tak terduga:', error instanceof Error ? error.message : error)
    return json({ error: 'Terjadi kesalahan pada server.' }, 500)
  }
})