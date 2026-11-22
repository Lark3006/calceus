import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import LayoutPublik from './LayoutPublik'

function tampilkan() {
  return render(
    <MemoryRouter initialEntries={['/katalog']}>
      <Routes>
        <Route element={<LayoutPublik />}>
          <Route path="/katalog" element={<p>isi halaman</p>} />
        </Route>
      </Routes>
    </MemoryRouter>,
  )
}

describe('LayoutPublik', () => {
  it('menampilkan menu dengan penanda halaman aktif dan tautan masuk staf', () => {
    tampilkan()
    expect(screen.getByRole('link', { name: 'Katalog' }).getAttribute('aria-current')).toBe('page')
    expect(screen.getByRole('link', { name: 'Masuk staf' }).getAttribute('href')).toBe('/login')
  })

  it('menampilkan isi halaman di dalam kerangka', () => {
    tampilkan()
    expect(screen.getByText('isi halaman')).toBeTruthy()
  })

  it('menampilkan footer', () => {
    tampilkan()
    expect(screen.getByRole('contentinfo')).toBeTruthy()
    expect(screen.getByText('© 2026 CALCEUS')).toBeTruthy()
  })
})