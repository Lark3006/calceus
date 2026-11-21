import { useEffect, useRef, useState } from 'react'
import { kurangiGerak } from '../lib/gerak'

// Memunculkan isi dengan lembut saat masuk layar; langsung tampil jika gerak dikurangi
function Muncul({ children, tunda = 0, kelas = '' }) {
  const ref = useRef(null)
  const [terlihat, setTerlihat] = useState(() => kurangiGerak() || typeof IntersectionObserver === 'undefined')

  useEffect(() => {
    if (terlihat || !ref.current) return undefined
    const pengamat = new IntersectionObserver(
      ([entri]) => {
        if (entri.isIntersecting) {
          setTerlihat(true)
          pengamat.disconnect()
        }
      },
      { threshold: 0.15 },
    )
    pengamat.observe(ref.current)
    return () => pengamat.disconnect()
  }, [terlihat])

  return (
    <div
      ref={ref}
      style={{ transitionDelay: terlihat ? `${tunda}ms` : '0ms' }}
      className={`transition duration-700 ease-out motion-reduce:transition-none ${
        terlihat ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'
      } ${kelas}`}
    >
      {children}
    </div>
  )
}

export default Muncul