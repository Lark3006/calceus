import { useEffect, useMemo, useState } from 'react'
import { TOKO } from '../config/toko'
import { ambilInfoToko } from '../lib/pengaturanApi'

// Data dari database dimuat sekali lalu dipakai bersama oleh navbar, footer, Kontak, dan Tentang Kami
let muatan = null

export function muatInfoToko() {
  if (!muatan) muatan = ambilInfoToko().catch(() => null)
  return muatan
}

// Dipanggil setelah Owner menyimpan Pengaturan agar website memuat data terbaru
export function lupakanInfoToko() {
  muatan = null
}

// Jika baris di database ada, kontak diambil dari sana; jika tidak, dari src/config/toko.js
export function gabungInfoToko(dasar, baris) {
  if (!baris) return dasar
  return {
    ...dasar,
    alamat: baris.address ?? '',
    telepon: baris.phone ?? '',
    email: baris.email ?? '',
    jamBuka: baris.opening_hours ?? '',
    mediaSosial: Array.isArray(baris.social_links) ? baris.social_links : [],
  }
}

export function useInfoToko() {
  const [baris, setBaris] = useState(null)

  useEffect(() => {
    let dibatalkan = false
    muatInfoToko().then((data) => {
      if (!dibatalkan) setBaris(data)
    })
    return () => {
      dibatalkan = true
    }
  }, [])

  return useMemo(() => gabungInfoToko(TOKO, baris), [baris])
}