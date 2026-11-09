import { useContext } from 'react'
import { AuthContext } from '../context/authContext'

export function useAuth() {
  const nilai = useContext(AuthContext)
  if (!nilai) {
    throw new Error('useAuth harus dipakai di dalam AuthProvider')
  }
  return nilai
}