import { useCallback, useEffect, useMemo, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import { AuthContext } from './authContext'

// Membaca profil sendiri dan, untuk pegawai, daftar izinnya.
// Dibatasi RLS: pengguna hanya bisa membaca barisnya sendiri.
async function muatProfilDanIzin(userId) {
  const { data: profile, error: errorProfil } = await supabase
    .from('profiles')
    .select('id, full_name, role, is_active')
    .eq('id', userId)
    .maybeSingle()
  if (errorProfil) throw errorProfil

  let permissionKeys = []
  if (profile && profile.role === 'employee') {
    const { data, error } = await supabase
      .from('employee_permissions')
      .select('permissions ( permission_key )')
      .eq('employee_id', userId)
    if (error) throw error
    permissionKeys = data
      .map((baris) => baris.permissions?.permission_key)
      .filter(Boolean)
  }

  return { profile, permissionKeys }
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [sessionSiap, setSessionSiap] = useState(false)
  const [muat, setMuat] = useState({
    userId: null,
    profile: null,
    permissionKeys: [],
    gagal: false,
  })

  // Sesi: hanya set state di callback (tanpa await ke Supabase) agar tidak terjadi deadlock
  useEffect(() => {
    supabase.auth
      .getSession()
      .then(({ data }) => setSession(data.session))
      .catch(() => setSession(null))
      .finally(() => setSessionSiap(true))

    const { data: pendengar } = supabase.auth.onAuthStateChange((_event, sesiBaru) => {
      setSession(sesiBaru)
    })
    return () => pendengar.subscription.unsubscribe()
  }, [])

  const userId = session?.user?.id ?? null

  // Profil dan izin dimuat ulang setiap kali pengguna berganti
  useEffect(() => {
    if (!userId) return undefined
    let dibatalkan = false

    muatProfilDanIzin(userId)
      .then((hasil) => {
        if (!dibatalkan) setMuat({ userId, ...hasil, gagal: false })
      })
      .catch(() => {
        if (!dibatalkan) setMuat({ userId, profile: null, permissionKeys: [], gagal: true })
      })

    return () => {
      dibatalkan = true
    }
  }, [userId])

  const profilSiap = userId !== null && muat.userId === userId
  const sedangMemuat = !sessionSiap || (userId !== null && !profilSiap)

  const masuk = useCallback(async (email, password) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    return { error }
  }, [])

  const keluar = useCallback(async () => {
    await supabase.auth.signOut()
  }, [])

  const nilai = useMemo(
    () => ({
      session,
      profile: profilSiap ? muat.profile : null,
      permissionKeys: profilSiap ? muat.permissionKeys : [],
      gagalMemuat: profilSiap ? muat.gagal : false,
      sedangMemuat,
      masuk,
      keluar,
    }),
    [session, profilSiap, muat, sedangMemuat, masuk, keluar],
  )

  return <AuthContext.Provider value={nilai}>{children}</AuthContext.Provider>
}