import { describe, it, expect, vi, afterEach } from 'vitest'
import { act, render } from '@testing-library/react'
import Muncul from './Muncul'

describe('Muncul', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('langsung tampil jika IntersectionObserver tidak tersedia', () => {
    const { container } = render(<Muncul>isi</Muncul>)
    expect(container.firstChild.className).toContain('opacity-100')
  })

  it('muncul setelah masuk layar', () => {
    let panggil
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        constructor(callback) {
          panggil = callback
        }
        observe() {}
        disconnect() {}
      },
    )
    const { container } = render(<Muncul>isi</Muncul>)
    expect(container.firstChild.className).toContain('opacity-0')
    act(() => panggil([{ isIntersecting: true }]))
    expect(container.firstChild.className).toContain('opacity-100')
  })

  it('langsung tampil jika pengguna memilih mengurangi gerak', () => {
    vi.stubGlobal('matchMedia', vi.fn(() => ({ matches: true })))
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        observe() {}
        disconnect() {}
      },
    )
    const { container } = render(<Muncul>isi</Muncul>)
    expect(container.firstChild.className).toContain('opacity-100')
  })
})