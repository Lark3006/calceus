import { describe, it, expect, vi, afterEach } from 'vitest'
import { fireEvent, render } from '@testing-library/react'
import VideoHero from './VideoHero'

describe('VideoHero', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('menampilkan poster dan memutar video tanpa suara dan berulang', () => {
    const { container } = render(<VideoHero video="/media/hero.mp4" poster="/media/hero.png" />)
    const video = container.querySelector('video')
    expect(video.muted).toBe(true)
    expect(video.loop).toBe(true)
    expect(container.querySelector('img').getAttribute('src')).toBe('/media/hero.png')
  })

  it('hanya menampilkan poster jika pengguna memilih mengurangi gerak', () => {
    vi.stubGlobal('matchMedia', vi.fn(() => ({ matches: true })))
    const { container } = render(<VideoHero video="/media/hero.mp4" poster="/media/hero.png" />)
    expect(container.querySelector('video')).toBeNull()
    expect(container.querySelector('img').getAttribute('src')).toBe('/media/hero.png')
  })

  it('memunculkan video perlahan setelah siap diputar', () => {
    const { container } = render(<VideoHero video="/media/hero.mp4" poster="/media/hero.png" />)
    const video = container.querySelector('video')
    expect(video.className).toContain('opacity-0')
    fireEvent.canPlay(video)
    expect(video.className).toContain('opacity-100')
  })
})