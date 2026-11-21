import { describe, it, expect, vi, afterEach } from 'vitest'
import { render } from '@testing-library/react'
import VideoHero from './VideoHero'

describe('VideoHero', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('memutar video tanpa suara dan berulang dengan poster', () => {
    const { container } = render(<VideoHero video="/media/hero.mp4" poster="/media/hero-poster.jpg" />)
    const video = container.querySelector('video')
    expect(video.muted).toBe(true)
    expect(video.loop).toBe(true)
    expect(video.getAttribute('poster')).toBe('/media/hero-poster.jpg')
  })

  it('hanya menampilkan poster jika pengguna memilih mengurangi gerak', () => {
    vi.stubGlobal('matchMedia', vi.fn(() => ({ matches: true })))
    const { container } = render(<VideoHero video="/media/hero.mp4" poster="/media/hero-poster.jpg" />)
    expect(container.querySelector('video')).toBeNull()
    expect(container.querySelector('img').getAttribute('src')).toBe('/media/hero-poster.jpg')
  })
})