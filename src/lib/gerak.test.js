import { describe, it, expect, vi, afterEach } from 'vitest'
import { kurangiGerak } from './gerak'

describe('kurangiGerak', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('salah jika browser tidak menyediakan matchMedia', () => {
    expect(kurangiGerak()).toBe(false)
  })

  it('mengikuti pilihan pengguna untuk mengurangi gerak', () => {
    vi.stubGlobal('matchMedia', vi.fn(() => ({ matches: true })))
    expect(kurangiGerak()).toBe(true)
  })
})