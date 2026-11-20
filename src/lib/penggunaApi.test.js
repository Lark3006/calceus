import { describe, it, expect, vi, beforeEach } from 'vitest'
import { supabase } from './supabaseClient'
import { aturIzinPegawai, buatPegawai } from './penggunaApi'

vi.mock('./supabaseClient', () => ({
  supabase: { functions: { invoke: vi.fn() }, rpc: vi.fn() },
}))

const isian = { email: 'budi@toko.co', password: 'rahasia123', fullName: 'Budi' }

describe('penggunaApi', () => {
  beforeEach(() => {
    vi.resetAllMocks()
  })

  it('mengirim isian ke fungsi create-employee dan mengembalikan hasilnya', async () => {
    vi.mocked(supabase.functions.invoke).mockResolvedValue({ data: { id: 'e1' }, error: null })
    await expect(buatPegawai(isian)).resolves.toEqual({ id: 'e1' })
    expect(supabase.functions.invoke).toHaveBeenCalledWith('create-employee', {
      body: { email: 'budi@toko.co', password: 'rahasia123', full_name: 'Budi' },
    })
  })

  it('membaca pesan galat dari isi respons fungsi', async () => {
    vi.mocked(supabase.functions.invoke).mockResolvedValue({
      data: null,
      error: {
        message: 'non-2xx',
        context: { status: 409, json: async () => ({ error: 'Email sudah terdaftar.' }) },
      },
    })
    await expect(buatPegawai(isian)).rejects.toMatchObject({ message: 'Email sudah terdaftar.', status: 409 })
  })

  it('memakai pesan bawaan jika isi respons tidak terbaca', async () => {
    vi.mocked(supabase.functions.invoke).mockResolvedValue({
      data: null,
      error: {
        message: 'gagal',
        context: {
          status: 500,
          json: async () => {
            throw new Error('bukan json')
          },
        },
      },
    })
    await expect(buatPegawai(isian)).rejects.toMatchObject({ message: 'gagal', status: 500 })
  })

  it('mengatur izin lewat fungsi database dengan parameter yang benar', async () => {
    vi.mocked(supabase.rpc).mockResolvedValue({ error: null })
    await aturIzinPegawai('e1', ['sales'])
    expect(supabase.rpc).toHaveBeenCalledWith('set_employee_permissions', {
      p_employee_id: 'e1',
      p_permission_keys: ['sales'],
    })
  })

  it('meneruskan galat database saat mengatur izin', async () => {
    vi.mocked(supabase.rpc).mockResolvedValue({ error: { code: '42501' } })
    await expect(aturIzinPegawai('e1', ['sales'])).rejects.toMatchObject({ code: '42501' })
  })
})