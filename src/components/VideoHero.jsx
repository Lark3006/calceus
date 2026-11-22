import { useState } from 'react'
import { kurangiGerak } from '../lib/gerak'

// Poster selalu tampil sebagai dasar; video memudar masuk di atasnya setelah siap diputar
function VideoHero({ video, poster, alt = '', kelas = 'bg-navy' }) {
  const [hemat] = useState(kurangiGerak)
  const [siap, setSiap] = useState(false)
  const [posterGagal, setPosterGagal] = useState(false)

  return (
    <div className={`relative h-full w-full ${kelas}`}>
      {poster && !posterGagal && (
        <img
          src={poster}
          alt={alt}
          onError={() => setPosterGagal(true)}
          className="absolute inset-0 h-full w-full object-cover"
        />
      )}
      {video && !hemat && (
        <video
          src={video}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          aria-hidden="true"
          tabIndex={-1}
          onCanPlay={() => setSiap(true)}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${
            siap ? 'opacity-100' : 'opacity-0'
          }`}
        />
      )}
    </div>
  )
}

export default VideoHero