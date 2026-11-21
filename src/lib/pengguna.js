import { DAFTAR_MENU } from './menu'
import { KHUSUS_OWNER } from './access'

// Izin yang boleh diberikan ke pegawai: sama dengan menu, tanpa izin users (khusus Owner)
export const DAFTAR_IZIN_PEGAWAI = DAFTAR_MENU.filter((menu) => menu.key && !KHUSUS_OWNER.includes(menu.key)).map(
  (menu) => ({ key: menu.key, label: menu.label }),
)

export function labelIzin(kunci) {
  return DAFTAR_IZIN_PEGAWAI.find((i) => i.key === kunci)?.label ?? kunci
}

export function ringkasIzin(kunciIzin) {
  const dipilih = DAFTAR_IZIN_PEGAWAI.filter((i) => (kunciIzin ?? []).includes(i.key))
  return dipilih.length === 0 ? 'Tanpa izin' : dipilih.map((i) => i.label).join(', ')
}

const POLA_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// Cermin aturan fungsi create-employee; server tetap yang memutuskan
export function validasiPegawaiBaru({ fullName, email, password }) {
  const galat = {}
  const nama = (fullName ?? '').trim()
  const surel = (email ?? '').trim().toLowerCase()
  const sandi = password ?? ''

  if (!nama) galat.fullName = 'Nama lengkap wajib diisi.'
  else if (nama.length > 100) galat.fullName = 'Nama lengkap maksimal 100 karakter.'

  if (!POLA_EMAIL.test(surel)) galat.email = 'Format email tidak valid.'

  if (sandi.length < 8) galat.password = 'Password minimal 8 karakter.'
  else if (sandi.length > 72) galat.password = 'Password maksimal 72 karakter.'

  return { galat, data: { fullName: nama, email: surel, password: sandi } }
}

export function izinBerubah(awal, sekarang) {
  const a = new Set(awal ?? [])
  const b = new Set(sekarang ?? [])
  return a.size !== b.size || [...a].some((kunci) => !b.has(kunci))
}