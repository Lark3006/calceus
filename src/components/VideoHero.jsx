import { useState } from 'react'

function kurangiGerak() {
  return typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
    : false
}

function VideoHero({ video, poster }) {
  const [hemat] = useState(kurangiGerak)

  if (!video || hemat) {
    return poster ? <img src={poster} alt="" className="h-full w-full object-cover" /> : null
  }
  return (
    <video
      className="h-full w-full object-cover"
      src={video}
      poster={poster}
      autoPlay
      muted
      loop
      playsInline
      preload="metadata"
      aria-hidden="true"
      tabIndex={-1}
    />
  )
}

export default VideoHero