// Benar jika pengguna memilih mengurangi animasi di sistemnya
export function kurangiGerak() {
  return typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
    : false
}