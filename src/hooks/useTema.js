import { useEffect, useState } from 'react'

const KUNCI = 'calceus-tema'

// Pilihan terakhir pengunjung disimpan; jika belum pernah memilih, ikut pengaturan perangkat
function temaAwal() {
  try {
    const simpan = localStorage.getItem(KUNCI)
    if (simpan === 'gelap' || simpan === 'terang') return simpan
  } catch {
    // localStorage bisa diblokir browser; cukup pakai pengaturan perangkat
  }
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'gelap' : 'terang'
}

export function useTema() {
  const [tema, setTema] = useState(temaAwal)
  const gelap = tema === 'gelap'

  // Latar body ikut gelap agar tidak ada kilatan putih saat halaman di-scroll melewati batas
  useEffect(() => {
    document.body.style.backgroundColor = gelap ? '#0b1422' : ''
    return () => {
      document.body.style.backgroundColor = ''
    }
  }, [gelap])

  function gantiTema() {
    const baru = gelap ? 'terang' : 'gelap'
    setTema(baru)
    try {
      localStorage.setItem(KUNCI, baru)
    } catch {
      // abaikan jika tidak bisa disimpan
    }
  }

  return { gelap, gantiTema }
}